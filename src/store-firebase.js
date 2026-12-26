// Archivio condiviso: Firestore in tempo reale, con copia locale per l'uso senza rete.
import { initializeApp } from 'firebase/app'
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification, signOut } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, getDoc, onSnapshot, query, where, writeBatch, setDoc, increment } from 'firebase/firestore'
import config from './firebase-config.js'
import { newCode } from './store-demo.js'
import { ymd, addDays, levelData, LISTS, blank } from './logic.js'

const app = initializeApp(config)
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] })
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })
const WEEK = 7 * 864e5
const needNet = () => { if (!navigator.onLine) throw new Error('offline') }

export const account = {
  watch: f => onAuthStateChanged(auth, f),
  login: (e, p) => signInWithEmailAndPassword(auth, e, p),
  // Alla registrazione mandiamo la mail di benvenuto/verifica (il testo si personalizza nella console Firebase)
  signup: async (e, p) => { const cred = await createUserWithEmailAndPassword(auth, e, p); try { await sendEmailVerification(cred.user) } catch { } return cred },
  reset: e => sendPasswordResetEmail(auth, e),
  logout: () => signOut(auth),

  // Famiglia collegata all'account: undefined = in attesa, null = nessuna.
  // Le scritture non ancora arrivate al server si ignorano, altrimenti le
  // letture partirebbero prima che i permessi esistano.
  watchFamily: (uid, f) => onSnapshot(doc(db, 'users', uid), { includeMetadataChanges: true }, s => {
    if (s.metadata.hasPendingWrites || (!s.exists() && s.metadata.fromCache)) return
    f(s.data()?.familyId || null)
  }, () => f(null)),

  async create(uid, name, familyName, luogo) {
    needNet()
    const fid = doc(collection(db, 'families')).id, b = writeBatch(db)
    b.set(doc(db, 'families', fid), { name: familyName, owner: uid, createdAt: Date.now(), ...luogo })
    b.set(doc(db, 'families', fid, 'members', uid), { name, role: 'completo' })
    b.set(doc(db, 'users', uid), { familyId: fid })
    await b.commit()
  },
  async join(uid, name, code) {
    needNet()
    const ref = doc(db, 'invites', code), inv = await getDoc(ref)
    if (!inv.exists() || inv.data().expires < Date.now()) throw new Error('invito')
    const { fid, role, simple = false } = inv.data(), b = writeBatch(db)
    b.set(doc(db, 'families', fid, 'members', uid), { name, role, simple, code })
    b.set(doc(db, 'users', uid), { familyId: fid })
    b.delete(ref)
    b.delete(doc(db, 'families', fid, 'invites', code))
    await b.commit()
  },
}

export function familyStore(fid, uid, { onOut, onError }) {
  const path = (c, id) => c === 'family' ? doc(db, 'families', fid)
    : c === 'shopper' ? doc(db, 'families', fid, 'state', 'shopper') : doc(db, 'families', fid, c, id)
  let s = blank()
  const subs = new Set(), stops = [], got = new Set()
  let started = false, invitesOn = false, invites = [], closed = false
  const ready = () => ['family', ...LISTS].every(x => got.has(x))
  const put = (k, v) => {
    if (closed) return
    got.add(k); s = { ...s, [k]: v }
    if (ready()) subs.forEach(f => f(s))
  }
  const fail = e => { if (!closed && e.code !== 'permission-denied') onError(e) }
  const list = (c, q = collection(db, 'families', fid, c)) =>
    stops.push(onSnapshot(q, snap => put(c, snap.docs.map(d => ({ ...d.data(), id: d.id }))), fail))

  const start = () => {
    started = true
    stops.push(onSnapshot(path('family'), d => d.exists() && put('family', { ...d.data(), invites }), fail))
    stops.push(onSnapshot(path('shopper'), d => { const v = d.data(); s = { ...s, shopper: v?.by ? v : null }; if (ready()) subs.forEach(f => f(s)) }, fail))
    stops.push(onSnapshot(collection(db, 'families', fid, 'locations'), snap => { s = { ...s, locations: snap.docs.map(d => ({ ...d.data(), id: d.id })) }; if (ready()) subs.forEach(f => f(s)) }, fail))
    for (const c of LISTS) if (c !== 'medlog') list(c)
    list('medlog', query(collection(db, 'families', fid, 'medlog'), where('date', '>=', addDays(ymd(new Date()), -30))))
  }
  const watchInvites = () => {
    invitesOn = true
    stops.push(onSnapshot(collection(db, 'families', fid, 'invites'), q => {
      invites = q.docs.map(d => ({ ...d.data(), id: d.id })).filter(i => i.expires > Date.now())
      if (s.family) put('family', { ...s.family, invites })
    }, () => { invitesOn = false }))
  }
  // Prima la propria scheda: se sparisce, si è stati rimossi dalla famiglia.
  stops.push(onSnapshot(path('members', uid), { includeMetadataChanges: true }, d => {
    if (!d.exists()) { if (!d.metadata.fromCache) onOut(); return }
    if (!started) start()
    if (!invitesOn && d.data().role === 'completo') watchInvites()
  }, e => e.code === 'permission-denied' ? onOut() : fail(e)))

  return {
    subscribe(f) { subs.add(f); return () => subs.delete(f) },
    // Non si aspetta il server: la modifica si vede subito e parte appena c'è rete.
    write(ops) {
      const b = writeBatch(db)
      for (const { op, col, id, data, field, by } of ops) {
        const r = path(col, id)
        if (op === 'del') b.delete(r)
        else if (op === 'inc') b.update(r, { [field]: increment(by) })
        else if (op === 'set' || col === 'shopper') { const { id: _, ...d } = data || {}; b.set(r, d) }
        else b.update(r, data)
      }
      return b.commit()
    },
    async invite(role) {
      needNet()
      const code = newCode(), expires = Date.now() + WEEK, b = writeBatch(db)
      b.set(doc(db, 'invites', code), { fid, ...levelData(role), expires })
      b.set(path('invites', code), { ...levelData(role), expires })
      await b.commit()
      return code
    },
    revoke(code) {
      const b = writeBatch(db)
      b.delete(doc(db, 'invites', code)); b.delete(path('invites', code))
      return b.commit()
    },
    close() { closed = true; stops.forEach(f => f()); subs.clear() },
  }
}
export const forgetFamily = uid => setDoc(doc(db, 'users', uid), { familyId: null })
