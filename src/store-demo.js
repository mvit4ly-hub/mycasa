// Archivio di prova: stessa interfaccia di quello Firebase, dati nel browser.
import { ymd, addDays, addMonths, guessCat, levelData, blank, toDate } from './logic.js'
const KEY = 'dicasa-demo-16'

export function seed() {
  const t = ymd(new Date()), D = n => addDays(t, n), now = Date.now()
  const dl = (id, type, title, n, amount, o = {}) => ({ id, type, title, due: D(n), amount, repeat: 0, remind: 7, ref: '', note: '', acks: {}, done: null, createdAt: now, ...o })
  const sp = (name, qty, status, by, note = '') => ({ id: name.toLowerCase().replace(/\W/g, ''), name, qty, cat: guessCat(name), status, by, note, at: now })
  return {
    family: { name: 'Famiglia di prova', limit: 900, invites: [], numbers: [{ id: 'med', name: 'Medico', phone: '06 000 0001' }] },
    members: [{ id: 'marta', name: 'Marta', role: 'completo', phone: '333 000 0001' }, { id: 'luca', name: 'Luca', role: 'lettura', phone: '333 000 0002' }, { id: 'nonna', name: 'Nonna Pia', role: 'lettura', phone: '333 000 0003', simple: true }],
    deadlines: [
      dl('gas', 'gas', 'Gas', -1, 112.4, { repeat: 2, ref: 'Cliente 0042 118', acks: { luca: now - 9e6 } }),
      dl('luce', 'luce', 'Luce', 4, 84.3, { repeat: 2, acks: { marta: now - 8e6 } }),
      dl('rev', 'revisione', 'Revisione Panda', 12, 79.02, { repeat: 24, remind: 30, ref: 'Panda, AB 123 CD', note: 'Portare il libretto.' }),
      dl('bollo', 'bollo', 'Bollo Panda', 46, 168.5, { repeat: 12, remind: 15, ref: 'Panda, AB 123 CD' }),
      dl('int', 'internet', 'Fibra', 19, 29.9, { repeat: 1, remind: 5 }),
      dl('rca', 'assicurazione', 'Assicurazione Panda', 88, 412, { repeat: 12, remind: 20 }),
      dl('ci', 'documento', 'Carta d’identità Luca', 140, null, { remind: 60 }),
      { ...dl('acq', 'acqua', 'Acqua', -9, 46.15, { repeat: 3 }), done: now - 9 * 864e5, doneBy: 'marta' },
      { ...dl('int0', 'internet', 'Fibra', 0, 29.9, { repeat: 1 }), due: addMonths(D(19), -1), done: now - 12 * 864e5, doneBy: 'marta' },
    ],
    meds: [
      { id: 'm1', name: 'Pastiglia pressione', dose: '1 compressa', who: 'Nonna Pia', times: ['08:00', '20:00'], days: [], from: D(-30), to: '', notify: [], note: 'Dopo i pasti', left: 9, per: 1, low: 5 },
      { id: 'm2', name: 'Vitamina D', dose: '10 gocce', who: 'Luca', times: ['13:00'], days: [], from: D(-20), to: '', notify: [], note: '' },
    ],
    medlog: [...Array(7)].flatMap((_, i) => [['m1', '08:00'], ['m1', '20:00'], ['m2', '13:00']]
      .filter(([m, h]) => (i || h === '08:00') && !(i === 3 && m === 'm2'))
      .map(([m, h]) => ({ id: `${m}_${D(-i)}_${h.replace(':', '')}`, med: m, date: D(-i), time: h, by: m === 'm2' ? 'luca' : 'nonna', ...(m === 'm1' ? { q: 1 } : {}), at: now - i * 864e5 }))),
    shopping: [
      sp('Mele', '1 kg', 'manca', 'marta'), sp('Insalata', '', 'manca', 'luca'), sp('Pane', '', 'carrello', 'marta'),
      sp('Latte', '2', 'carrello', 'marta'), sp('Uova', '6', 'manca', 'luca'), sp('Petto di pollo', '500 g', 'manca', 'marta', 'Se c’è, quello a fette'),
      sp('Passata', '3', 'manca', 'marta'), sp('Detersivo piatti', '', 'manca', 'luca'), sp('Tergicristalli', '2', 'manca', 'luca', 'Per la Panda'), sp('Tasselli', '', 'manca', 'luca', 'Da 6 mm'), sp('Cerotti', '1 scatola', 'manca', 'marta'),
      sp('Caffè', '', 'dispensa', 'marta'), sp('Yogurt', '', 'dispensa', 'luca'), sp('Pasta', '', 'dispensa', 'marta'), sp('Acqua', '', 'dispensa', 'marta'), sp('Banane', '', 'dispensa', 'luca'),
    ].map(x => { const n = { Latte: 22, Pane: 19, Uova: 13, Mele: 12, Pasta: 10, Acqua: 9, Banane: 7, Caffè: 6, Yogurt: 4, Insalata: 3 }[x.name]; return n ? { ...x, buys: [...Array(n)].map((_, i) => D(-2 - i * 7)) } : x }),
    things: [{ id: 'gas', name: 'Bombola del gas', icon: 'flame', cat: 'casa' }, { id: 'parr', name: 'Parrucchiere', icon: 'cut', cat: 'persona' }],
    thinglog: [...[-12, -47, -80].map(n => ({ id: 'parr_' + D(n), thing: 'parr', cat: 'persona', name: 'Parrucchiere', date: D(n), price: 38, by: 'marta', at: now + n })), ...[[-8, 'Lavandino del bagno', 129.9, 'marta', ''], [-15, 'Riparazione lavatrice', 75, 'luca', 'Cambiata la pompa'], [-5, 'Dentista', 90, 'marta', 'Pulizia', 'Marta'], [-21, 'Visita oculista', 110, 'nonna', '', 'Nonna Pia'], [-34, 'Analisi', 42.5, 'marta', '', 'Nonna Pia'], [-400, 'Occhiali', 180, 'luca', '', 'Luca'], [-11, 'Veterinario', 45, 'luca', 'Vaccino di Otto'], [-2, 'Supermercato', 64.8, 'luca', ''], [-9, 'Supermercato', 82.35, 'marta', ''], [-24, 'Supermercato', 71.2, 'marta', ''], [-38, 'Supermercato', 93.1, 'luca', ''], [-70, 'Supermercato', 88.4, 'marta', ''], [-100, 'Supermercato', 76.9, 'luca', ''], [-130, 'Supermercato', 68.5, 'marta', ''], [-155, 'Supermercato', 79.6, 'marta', ''], [-3, 'Regalo', 35, 'marta', 'Compleanno di Sara']].map(([n, name, price, by, note, who]) => ({ id: 'e' + -n, thing: null, who: who || '', name, date: D(n), price, note, by, at: now + n })), ...[[-57, 'nonna'], [-118, 'marta'], [-176, 'nonna']].map(([n, by]) => ({ id: 'gas_' + D(n), thing: 'gas', date: D(n), price: 32, by, at: now }))],
    cars: [{ id: 'panda', name: 'Panda', plate: 'AB 123 CD', fuel: 'benzina' }],
    fuel: [[-6, 48, 27.4, 41230, 'luca'], [-27, 45, 25.6, 40790, 'marta'], [-49, 50, 28.1, 40365, 'luca'], [-74, 42, 23.5, 39905, 'luca'], [-102, 47, 26.2, 39520, 'marta'], [-131, 44, 24.3, 39090, 'luca']].map(([n, euro, liters, km, by]) => ({ id: 'f' + -n, car: 'panda', date: D(n), euro, liters, km, full: true, by, at: now + n })),
    events: [
      { id: 'cardio', kind: 'visita', title: 'Visita cardiologo', date: t, time: '18:00', who: 'Nonna Pia', place: 'Via Roma 12', note: 'Portare le analisi vecchie', remind: 120, repeat: '' },
      { id: 'dent', kind: 'visita', title: 'Dentista', date: D(1), time: '16:30', who: 'Luca', place: '', note: '', remind: 60, repeat: '' },
      { id: 'sara', kind: 'compleanno', title: 'Sara', date: D(3), time: '', who: '', born: +t.slice(0, 4) - 9, place: '', note: 'Regalo già preso', remind: 1440, repeat: 'y' },
      { id: 'padel', kind: 'sport', title: 'Padel', date: D(-12), time: '19:00', who: 'Luca', place: 'Centro sportivo', note: '', remind: 60, repeat: 'w' },
      { id: 'neve', kind: 'viaggio', title: 'Weekend in montagna', date: D(16), to: D(18), time: '', who: '', place: '', note: '', remind: 2880, repeat: '' },
    ].map(e => ({ notify: [], skip: [], to: '', by: 'marta', at: now, ...e })),
    notes: [
      { id: 'n1', title: 'Valigia montagna', text: '', list: true, items: [['a', 'Scarponi'], ['b', 'Guanti'], ['c', 'Crema solare'], ['d', 'Caricatori']].map(([id, text]) => ({ id, text })), done: { a: 'marta' }, color: 'azzurro', pin: true, by: 'marta', at: now - 36e5 },
      { id: 'n2', title: 'Misure tende', text: 'Soggiorno 140 x 260\nCamera 120 x 240', list: false, items: [], done: {}, color: 'giallo', pin: false, by: 'marta', at: now - 864e5 },
      { id: 'n3', title: 'Idee regalo', text: 'Nonna: sciarpa di lana\nLuca: racchetta da padel', list: false, items: [], done: {}, color: 'rosa', pin: false, by: 'marta', at: now - 3 * 864e5, rem: { once: true, from: D(1), to: D(1), times: ['18:00'], days: [], notify: [] }, fatto: {} },
    ],
    health: [
      { id: 'h1', member: 'nonna', name: 'Nonna Pia', born: '1946-05-14', blood: '0+', allergies: 'Penicillina', noAllergies: false, conditions: 'Pressione alta, protesi all’anca destra (2019)', doctor: 'Medico', doctorPhone: '06 000 0001', contact: 'Marta', contactPhone: '333 000 0001', cf: '', note: 'Porta gli occhiali e un apparecchio acustico', by: 'marta', at: now },
      { id: 'h2', member: null, name: 'Sara', born: `${+t.slice(0, 4) - 9}${D(3).slice(4)}`, blood: '', allergies: '', noAllergies: true, conditions: '', doctor: '', doctorPhone: '', contact: '', contactPhone: '', cf: '', note: '', by: 'marta', at: now },
    ],
    cards: [['sup', 'Supermercato', '8001234567897', 'EAN13', 'verde', ''], ['far', 'Farmacia', 'FA20418833', 'Code128', 'rosso', 'Marta'], ['bri', 'Fai da te', '2900417755', 'ITF', 'arancio', 'Luca']].map(([id, name, num, format, color, who]) => ({ id, name, num, format, color, who, note: '', by: 'marta', at: now })),
    chores: [
      ['spazz', 'Spazzatura', { days: [toDate(t).getDay(), toDate(D(3)).getDay()], due: t, time: '20:30' }, 'marta', [['luca', 4]]],
      ['lava', 'Lavatrice', { every: 3, due: t }, '', [['marta', 3], ['marta', 6]]],
      ['piante', 'Piante', { every: 4, due: D(-1) }, 'luca', [['marta', 5]]],
      ['bagno', 'Pulire il bagno', { every: 7, due: D(2) }, 'luca', [['marta', 5], ['luca', 12]]],
      ['vetri', 'Vetri', { every: 0, due: '' }, '', []],
    ].map(([id, name, o, turn, log]) => ({ id, name, days: [], every: 0, time: '', note: '', turns: turn ? ['marta', 'luca'] : [], turn, at: now, ...o, log: log.map(([by, n]) => ({ by, day: D(-n), at: now - n * 864e5, due: D(-n), turn: '' })) })),
    shopper: { by: 'luca', at: now },
  }
}

export function applyOp(s, { op, col, id, data, field, by }) {
  if (col === 'shopper') return { ...s, shopper: data }
  if (col === 'family') return { ...s, family: { ...s.family, ...data } }
  const list = s[col]
  if (op === 'del') return { ...s, [col]: list.filter(x => x.id !== id) }
  if (op === 'set') return { ...s, [col]: [...list.filter(x => x.id !== id), { ...data, id }] }
  return { ...s, [col]: list.map(x => {
    if (x.id !== id) return x
    if (op === 'inc') return { ...x, [field]: Math.round(((x[field] || 0) + by) * 100) / 100 }
    const n = { ...x }
    for (const [k, v] of Object.entries(data)) {
      const [a, b] = k.split('.')
      if (b) n[a] = { ...n[a], [b]: v }; else n[a] = v
    }
    return n
  }) }
}

export const demoStore = () => ({ ...browserStore(KEY, seed), sample: true })
// Dati solo su questo telefono, finché non si collega Firebase
export const phoneStore = () => ({ ...browserStore('dicasa-telefono', blank), local: true })
function browserStore(KEY, seed) {
  let s, subs = new Set()
  try { s = JSON.parse(localStorage.getItem(KEY)) } catch {}
  if (!s?.members) s = seed()
  s = { ...blank(), ...s } // dati salvati prima che esistessero registro, agenda e faccende
  const emit = () => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {} subs.forEach(f => f(s)) }
  return {
    get: () => s,
    subscribe(f) { subs.add(f); f(s); return () => subs.delete(f) },
    write(ops) { for (const o of ops) s = applyOp(s, o); emit(); return Promise.resolve() },
    invite(role) {
      const code = newCode()
      s = { ...s, family: { ...s.family, invites: [...s.family.invites, { id: code, ...levelData(role) }] } }; emit()
      return Promise.resolve(code)
    },
    revoke(code) { s = { ...s, family: { ...s.family, invites: s.family.invites.filter(i => i.id !== code) } }; emit(); return Promise.resolve() },
    reset() { s = seed(); emit() },
  }
}
export const newCode = () => {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // senza 0/O, 1/I/L
  return [...crypto.getRandomValues(new Uint8Array(10))].map(b => A[b % A.length]).join('')
}
