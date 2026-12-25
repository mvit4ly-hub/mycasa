// Collaudo dei permessi con l'emulatore Firebase: npm run test:rules
import test, { before, after, beforeEach } from 'node:test'
import { readFileSync } from 'node:fs'
import { initializeTestEnvironment, assertFails as no, assertSucceeds as ok } from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc, updateDoc, deleteDoc, writeBatch, collection, getDocs, increment } from 'firebase/firestore'

let env
const db = u => env.authenticatedContext(u).firestore()
const F = (u, ...p) => doc(db(u), 'families', 'f', ...p)
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-dicasa', firestore: { rules: readFileSync('firestore.rules', 'utf8') } }) })
after(() => env.cleanup())
beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async c => {
    const d = c.firestore()
    await setDoc(doc(d, 'families/f'), { name: 'F', owner: 'marta' })
    for (const [u, role] of [['marta', 'completo'], ['luca', 'lettura'], ['pia', 'lettura']]) await setDoc(doc(d, 'families/f/members', u), { name: u, role })
    await setDoc(doc(d, 'families/f/deadlines/a'), { title: 'Luce', acks: {}, done: null })
    await setDoc(doc(d, 'families/f/shopping/s'), { name: 'Pane', status: 'manca' })
    await setDoc(doc(d, 'families/f/meds/m'), { name: 'Pillola', left: 10, per: 1 })
    await setDoc(doc(d, 'families/f/invites/COD'), { role: 'lettura' })
    await setDoc(doc(d, 'invites/COD'), { fid: 'f', role: 'lettura', expires: Date.now() + 1e6 })
  })
})
const join = (u, role, del = true) => {
  const d = db(u), b = writeBatch(d)
  b.set(doc(d, 'families/f/members', u), { name: u, role, simple: false, code: 'COD' })
  b.set(doc(d, 'users', u), { familyId: 'f' })
  if (del) { b.delete(doc(d, 'invites/COD')); b.delete(doc(d, 'families/f/invites/COD')) }
  return b.commit()
}
test('estranei fuori', async () => {
  await no(getDoc(F('x', 'deadlines', 'a'))); await no(getDoc(F('x')))
  await no(setDoc(F('x', 'members', 'x'), { name: 'x', role: 'completo' }))
})
test('creare una famiglia', async () => {
  const d = db('x'), b = writeBatch(d)
  b.set(doc(d, 'families/g'), { name: 'G', owner: 'x' }); b.set(doc(d, 'families/g/members/x'), { name: 'x', role: 'completo' })
  await ok(b.commit())
})
test('il vecchio ruolo spesa non esiste più', async () => {
  await no(updateDoc(F('marta', 'members', 'luca'), { role: 'spesa' }))
})
test('invito: ruolo fissato e uso singolo', async () => {
  await no(join('x', 'completo')); await no(join('x', 'lettura', false))
  await ok(join('x', 'lettura')); await no(join('y', 'lettura'))
})
test('inviti solo da chi ha accesso completo', async () => {
  const inv = u => setDoc(doc(db(u), 'invites/N' + u), { fid: 'f', role: 'lettura', expires: Date.now() + 1e6 })
  await ok(inv('marta')); await no(inv('luca'))
  await ok(getDocs(collection(db('marta'), 'families/f/invites')))
  await no(getDocs(collection(db('pia'), 'families/f/invites')))
  await no(getDocs(collection(db('pia'), 'invites')))
})
test('scadenze', async () => {
  await ok(updateDoc(F('marta', 'deadlines', 'a'), { done: 1 }))
  await no(updateDoc(F('luca', 'deadlines', 'a'), { done: 2 }))
  await no(updateDoc(F('luca', 'deadlines', 'a'), { amount: 5 }))
  await no(updateDoc(F('pia', 'deadlines', 'a'), { title: 'x', 'acks.pia': 1 }))
  await ok(updateDoc(F('pia', 'deadlines', 'a'), { 'acks.pia': 1 }))
  await no(updateDoc(F('pia', 'deadlines', 'a'), { 'acks.luca': 1 }))
  await no(deleteDoc(F('luca', 'deadlines', 'a')))
})
test('spesa e medicine', async () => {
  await ok(updateDoc(F('luca', 'shopping', 's'), { status: 'carrello' }))
  await ok(updateDoc(F('pia', 'shopping', 's'), { status: 'manca', took: 'pia', at: 2 }))
  await no(updateDoc(F('pia', 'shopping', 's'), { qty: '5' }))
  await no(updateDoc(F('pia', 'shopping', 's'), { status: 'carrello', name: 'x' }))
  await no(setDoc(F('pia', 'shopping', 'nuovo'), { name: 'Vino', status: 'manca' }))
  await no(deleteDoc(F('pia', 'shopping', 's')))
  await no(updateDoc(F('pia', 'shopping', 's'), { status: 'dispensa', buys: 'x' })); await ok(updateDoc(F('pia', 'shopping', 's'), { status: 'dispensa', buys: ['2026-12-19'] }))
  await no(updateDoc(F('pia', 'shopping', 's'), { status: 'manca' }))
  await ok(setDoc(F('marta', 'shopping', 'nuovo'), { name: 'Vino', status: 'manca' }))
  await no(setDoc(F('luca', 'meds', 'm'), { name: 'x' }))
  await ok(setDoc(F('pia', 'medlog', 'l'), { by: 'pia' }))
  await no(setDoc(F('pia', 'medlog', 'k'), { by: 'luca' }))
})
test('nessuno si promuove da solo', async () => {
  await no(updateDoc(F('luca', 'members', 'luca'), { role: 'completo' }))
  await ok(updateDoc(F('marta', 'members', 'pia'), { phone: '333', simple: true })); await ok(updateDoc(F('pia', 'members', 'pia'), { simple: false })); await no(updateDoc(F('luca', 'members', 'pia'), { simple: true }))
  await ok(updateDoc(F('marta'), { numbers: [{ id: 'a', name: 'Medico', phone: '06' }] })); await no(updateDoc(F('luca'), { numbers: [] })); await ok(updateDoc(F('marta'), { usual: [{ name: 'Pane', cat: 'Pane e forno' }] })); await no(updateDoc(F('luca'), { usual: [] }))
  await ok(updateDoc(F('marta', 'members', 'luca'), { role: 'completo' }))
})
test('ruolo figli: lo assegna chi ha accesso completo, come lettura per i permessi', async () => {
  await ok(updateDoc(F('marta', 'members', 'pia'), { role: 'figli' }))
  await no(updateDoc(F('luca', 'members', 'pia'), { role: 'figli' }))
  // un «figli» può confermare la propria lettura di un avviso, non modificare il resto
  await ok(updateDoc(F('pia', 'deadlines', 'a'), { acks: { pia: true } }))
  await no(updateDoc(F('pia', 'deadlines', 'a'), { title: 'cambiato' }))
})
test('rimuovere un familiare gli toglie subito l’accesso', async () => {
  await no(deleteDoc(F('luca', 'members', 'pia')))
  await ok(deleteDoc(F('marta', 'members', 'pia')))
  await no(getDoc(F('pia', 'deadlines', 'a')))
  await no(setDoc(F('pia', 'members', 'pia'), { name: 'pia', role: 'lettura' }))
})
test('chiunque in famiglia può dire che va a fare la spesa', async () => {
  await ok(setDoc(F('luca', 'state', 'shopper'), { by: 'luca', at: 1 }))
  await ok(setDoc(F('pia', 'state', 'shopper'), { by: 'pia', at: 1 }))
  await no(setDoc(F('x', 'state', 'shopper'), { by: 'x', at: 1 }))
})
test('scorta: chi legge scala una dose, e nient’altro', async () => {
  await ok(updateDoc(F('pia', 'meds', 'm'), { left: increment(-1) }))
  await ok(updateDoc(F('pia', 'meds', 'm'), { left: increment(1) }))
  await no(updateDoc(F('pia', 'meds', 'm'), { left: increment(50) }))
  await no(updateDoc(F('pia', 'meds', 'm'), { left: 9, name: 'x' }))
  await no(updateDoc(F('pia', 'meds', 'm'), { per: 2 }))
  await no(updateDoc(F('x', 'meds', 'm'), { left: 9 }))
  await ok(updateDoc(F('marta', 'meds', 'm'), { left: 38 }))
})
test('registro: tutti segnano la bombola, solo completo crea le voci', async () => {
  await no(setDoc(F('pia', 'things', 'gas'), { name: 'Bombola' }))
  await ok(setDoc(F('marta', 'things', 'gas'), { name: 'Bombola' }))
  await ok(setDoc(F('pia', 'thinglog', 'gas_1'), { thing: 'gas', by: 'pia' }))
  await no(setDoc(F('pia', 'thinglog', 'gas_2'), { thing: 'gas', by: 'luca' }))
  await no(deleteDoc(F('luca', 'thinglog', 'gas_1')))
  await ok(deleteDoc(F('pia', 'thinglog', 'gas_1')))
  await no(getDoc(F('x', 'thinglog', 'gas_1')))
})
test('comune del meteo: lo sceglie solo chi ha accesso completo', async () => {
  await ok(updateDoc(F('marta'), { place: 'Roma', lat: 41.89, lon: 12.51 }))
  await no(updateDoc(F('pia'), { place: 'Milano' }))
  await no(updateDoc(F('marta'), { owner: 'x' }))
})
test('carburante: ognuno segna il suo, le auto solo completo', async () => {
  await no(setDoc(F('pia', 'cars', 'p'), { name: 'Panda' })); await ok(setDoc(F('marta', 'cars', 'p'), { name: 'Panda' }))
  await ok(setDoc(F('luca', 'fuel', '1'), { car: 'p', euro: 40, by: 'luca' })); await no(setDoc(F('luca', 'fuel', '2'), { car: 'p', euro: 40, by: 'pia' }))
  await no(updateDoc(F('pia', 'fuel', '1'), { euro: 1 })); await no(deleteDoc(F('pia', 'fuel', '1')))
  await ok(deleteDoc(F('luca', 'fuel', '1'))); await no(getDoc(F('x', 'cars', 'p')))
})

test('agenda, faccende e limite', async () => {
  await ok(setDoc(F('marta', 'events', 'e'), { title: 'Dentista' })); await ok(getDoc(F('luca', 'events', 'e'))); await no(setDoc(F('luca', 'events', 'z'), { title: 'X' })); await no(deleteDoc(F('luca', 'events', 'e'))); await no(getDoc(F('x', 'events', 'e')))
  await ok(setDoc(F('marta', 'chores', 'c'), { name: 'Piatti', due: '2026-12-18', turn: '', log: [] })); await no(setDoc(F('luca', 'chores', 'z'), { name: 'X' }))
  await ok(updateDoc(F('luca', 'chores', 'c'), { due: '2026-12-19', turn: 'marta', log: [{ by: 'luca', day: '2026-12-18' }] })); await no(updateDoc(F('luca', 'chores', 'c'), { name: 'Altro' })); await no(updateDoc(F('x', 'chores', 'c'), { turn: '' }))
  await ok(setDoc(F('marta', 'cards', 'k'), { name: 'Coop', num: '1' })); await ok(getDoc(F('luca', 'cards', 'k'))); await no(setDoc(F('luca', 'cards', 'k'), { name: 'X' })); await no(getDoc(F('x', 'cards', 'k')))
  await ok(updateDoc(F('marta'), { limit: 900 })); await ok(updateDoc(F('marta'), { usualMeds: [{ name: 'Garze', cat: 'Ferite e pelle' }] })); await ok(updateDoc(F('marta'), { usualCosts: [{ name: 'Treno', cat: 'Auto e trasporti' }] })); await no(updateDoc(F('luca'), { usualMeds: null })); await no(updateDoc(F('luca'), { limit: 1 }))
})

test('schede salute', async () => {
  await ok(setDoc(F('marta', 'health', 'h'), { name: 'Pia', allergies: 'Penicillina' })); await ok(getDoc(F('luca', 'health', 'h'))); await no(updateDoc(F('luca', 'health', 'h'), { allergies: '' })); await no(deleteDoc(F('luca', 'health', 'h'))); await no(getDoc(F('x', 'health', 'h')))
})

test('blocco note', async () => {
  await ok(setDoc(F('marta', 'notes', 'n'), { title: 'Valigia', items: [{ id: 'a', text: 'Guanti' }], done: {} })); await ok(getDoc(F('luca', 'notes', 'n'))); await ok(updateDoc(F('luca', 'notes', 'n'), { 'done.a': 'luca' })); await ok(updateDoc(F('luca', 'notes', 'n'), { 'fatto.2026-12-19_0800': { by: 'luca', at: 1 } })); await no(updateDoc(F('luca', 'notes', 'n'), { rem: null, 'fatto.x': null })); await no(updateDoc(F('luca', 'notes', 'n'), { title: 'X' })); await no(setDoc(F('luca', 'notes', 'z'), { title: 'X' })); await no(getDoc(F('x', 'notes', 'n')))
  // Note personali: ognuno (anche chi non è completo) crea, modifica ed elimina le PROPRIE
  await ok(setDoc(F('luca', 'notes', 'mia'), { title: 'Mia', by: 'luca', done: {} }))
  await ok(updateDoc(F('luca', 'notes', 'mia'), { title: 'Mia nota', by: 'luca' }))
  await no(updateDoc(F('pia', 'notes', 'mia'), { title: 'Scippata', by: 'pia' }))
  await no(deleteDoc(F('pia', 'notes', 'mia'))); await ok(deleteDoc(F('luca', 'notes', 'mia')))
})

test('posizione: ognuno scrive la propria, completo anche quella altrui', async () => {
  // luca ha accesso "lettura": deve poter condividere la SUA posizione
  await ok(setDoc(F('luca', 'locations', 'luca'), { on: true, by: 'luca' }))
  await ok(setDoc(F('luca', 'locations', 'luca'), { on: true, lat: 45, lng: 9, at: Date.now(), by: 'luca' }))
  // ma NON quella di un altro
  await no(setDoc(F('luca', 'locations', 'pia'), { on: true, by: 'luca' }))
  // marta (completo) può attivarla anche per un figlio
  await ok(setDoc(F('marta', 'locations', 'pia'), { on: true, by: 'marta' }))
  // tutti la leggono
  await ok(getDoc(F('pia', 'locations', 'luca')))
  // un estraneo no
  await no(setDoc(F('x', 'locations', 'x'), { on: true, by: 'x' }))
})
