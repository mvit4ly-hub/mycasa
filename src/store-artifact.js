// Archivio della versione dentro Claude: stessi dati e stessa interfaccia di quello Firebase.
// Qui i familiari sono profili scelti sul dispositivo, senza un accesso personale.
import { applyOp } from './store-demo.js'
import { ymd, addDays, LISTS, blank } from './logic.js'

export function artifactStore(db, { onStatus }) {
  const path = (c, id) => c === 'family' ? 'family/main' : c === 'shopper' ? 'state/shopper' : `${c}/${id}`
  let s = blank()
  const subs = new Set(), got = new Set(), queue = new Map(), stops = []
  let sure = new Set(), timer = setTimeout(() => onStatus('slow'), 10000)
  const put = (k, v, cached) => {
    s = { ...s, [k]: v }; got.add(k)
    if (!cached) { sure.add(k); if (sure.size === LISTS.length + 2) { clearTimeout(timer); onStatus('ok') } }
    // Senza conferma dall'archivio non si conclude che la casa è vuota
    if (got.size === LISTS.length + 2 && (s.family || sure.has('family'))) subs.forEach(f => f(s))
  }
  const dead = () => { clearTimeout(timer); onStatus('lost') }
  stops.push(db.doc('family/main').onSnapshot(d => put('family', d.exists ? { ...d.data(), invites: [] } : null, d.metadata.fromCache), dead))
  stops.push(db.doc('state/shopper').onSnapshot(d => put('shopper', d.exists && d.data().by ? d.data() : null, d.metadata.fromCache), dead))
  // Posizione dei familiari: fuori dalla lista di collezioni, non entra nel conteggio di caricamento
  stops.push(db.collection('locations').onSnapshot(r => { s = { ...s, locations: r.docs.map(d => ({ ...d.data(), id: d.id })) }; if (got.size === LISTS.length + 2 && s.family) subs.forEach(f => f(s)) }, () => {}))
  for (const c of LISTS) {
    const q = c === 'medlog' ? db.collection(c).where('date', '>=', addDays(ymd(new Date()), -30)) : db.collection(c)
    stops.push(q.onSnapshot(r => put(c, r.docs.map(d => ({ ...d.data(), id: d.id })), r.metadata.fromCache), dead))
  }
  const send = async ({ op, col, id, data, field }, cur) => {
    const ref = db.doc(path(col, id))
    if (op === 'del') return ref.delete()
    if (op === 'inc') { if (!cur) throw new Error('assente'); return ref.update({ [field]: cur[field] }) }
    if (op === 'set' || col === 'shopper') { const { id: _, ...d } = data || {}; return ref.set(d) }
    // update() unisce gli oggetti annidati: per svuotarne uno serve riscrivere il documento
    if (Object.values(data).some(v => v && typeof v === 'object' && !Array.isArray(v))) {
      if (!cur) throw new Error('assente')
      const { id: _, invites: __, ...d } = cur; return ref.set(d)
    }
    const out = {}
    for (const [k, v] of Object.entries(data)) { const [a, b] = k.split('.'); if (b) out[a] = { ...out[a], [b]: v }; else out[a] = v }
    return ref.update(out)
  }
  const retry = async f => { try { return await f() } catch (e) { if (e?.code !== 'unavailable') throw e; await new Promise(r => setTimeout(r, 600 + Math.random() * 800)); return f() } }
  return {
    local: true,
    subscribe(f) { subs.add(f); if (got.size === LISTS.length + 2) f(s); return () => subs.delete(f) },
    get: () => got.size === LISTS.length + 2 && s.family ? s : null,
    write(ops) {
      return Promise.all(ops.map(o => {
        const next = applyOp(s, o), cur = Array.isArray(next[o.col]) ? next[o.col].find(x => x.id === o.id) : null
        const p = path(o.col, o.id), run = (queue.get(p) || Promise.resolve()).catch(() => {}).then(() => retry(() => send(o, cur)))
        queue.set(p, run); run.catch(() => {}).then(() => queue.get(p) === run && queue.delete(p))
        return run
      }))
    },
    close() { clearTimeout(timer); stops.forEach(f => f()); subs.clear() },
  }
}
