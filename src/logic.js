// Regole dell'app senza interfaccia: date, ricorrenze, spesa, notifiche.
import { PRODOTTI } from './prodotti.js'
import { MEDICINE } from './medicine.js'
import { COSTI } from './costi.js'
import { agendaOf, evTitle, evAge, myEvents, planAgenda, limitInfo, dayLabel } from './agenda.js'
export * from './agenda.js'
export * from './salute.js'
export * from './giornata.js'

// Elenchi salvati: aggiungendone uno qui, tutti gli archivi lo leggono
// `chores`: le vecchie faccende, tolte dall'app; l'elenco resta solo per non perdere i dati già scritti
export const LISTS = ['members', 'deadlines', 'meds', 'medlog', 'shopping', 'things', 'thinglog', 'cars', 'fuel', 'events', 'chores', 'cards', 'health', 'notes']
export const blank = () => ({ family: null, shopper: null, locations: [], ...Object.fromEntries(LISTS.map(k => [k, []])) })
// Distanza in metri tra due punti (per “dove sono tutti”)
export const metersBetween = (la1, lo1, la2, lo2) => { const R = 6371000, r = x => x * Math.PI / 180, dLa = r(la2 - la1), dLo = r(lo2 - lo1), h = Math.sin(dLa / 2) ** 2 + Math.cos(r(la1)) * Math.cos(r(la2)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)) }
export const fmtDist = m => m < 950 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(m < 9500 ? 1 : 0)} km`

export const ROLES = {
  completo: { label: 'Completo', text: 'Inserisce, modifica ed elimina tutto. Gestisce i familiari.' },
  lettura: { label: 'Lettura', text: 'Vede tutto e riceve gli avvisi. Conferma letture e medicine prese, spunta la spesa. Non aggiunge e non modifica.' },
  figli: { label: 'Figli', text: 'Per i ragazzi: vedono solo farmaci, spesa e schede salute. Non aggiungono e non modificano.' },
  semplice: { label: 'Anziani', text: 'Per gli anziani: poche cose e grandi — solo le sue medicine, i tasti per chiamare casa e i soccorsi.' },
}
// I profili creati col vecchio ruolo "spesa" valgono come lettura
export const roleOf = r => r === 'completo' ? 'completo' : 'lettura'
// «Semplice» ha i permessi di Lettura e in più la schermata ridotta: si salva come `simple`.
// «Figli» ha i permessi di Lettura ma vede solo tre sezioni: si salva come ruolo a sé.
export const levelOf = m => m?.simple ? 'semplice' : m?.role === 'figli' ? 'figli' : roleOf(m?.role)
export const levelData = (k, role) => k === 'semplice' ? { role: role || 'lettura', simple: true } : { role: k, simple: false }
export const can = role => ({ edit: roleOf(role) === 'completo' })

export const GROUPS = { bollette: 'Bollette', auto: 'Auto', casa: 'Casa', altro: 'Altro' }
// repeat = mesi proposti, remind = giorni di anticipo proposti
export const TYPES = {
  luce: { g: 'bollette', label: 'Luce', icon: 'bolt', repeat: 2, remind: 7 },
  gas: { g: 'bollette', label: 'Gas', icon: 'flame', repeat: 2, remind: 7 },
  acqua: { g: 'bollette', label: 'Acqua', icon: 'drop', repeat: 3, remind: 7 },
  internet: { g: 'bollette', label: 'Internet e telefono', icon: 'wifi', repeat: 1, remind: 5 },
  rifiuti: { g: 'bollette', label: 'Rifiuti (TARI)', icon: 'bin', repeat: 0, remind: 10 },
  bollo: { g: 'auto', label: 'Bollo auto', icon: 'car', repeat: 12, remind: 15 },
  revisione: { g: 'auto', label: 'Revisione auto', icon: 'car', repeat: 24, remind: 30, hint: 'La prima revisione è dopo 4 anni dall’immatricolazione, poi ogni 2.' },
  assicurazione: { g: 'auto', label: 'Assicurazione auto', icon: 'shield', repeat: 12, remind: 20 },
  tagliando: { g: 'auto', label: 'Tagliando', icon: 'car', repeat: 12, remind: 15 },
  condominio: { g: 'casa', label: 'Condominio', icon: 'home', repeat: 3, remind: 7 },
  affitto: { g: 'casa', label: 'Affitto o mutuo', icon: 'home', repeat: 1, remind: 5 },
  caldaia: { g: 'casa', label: 'Caldaia', icon: 'flame', repeat: 12, remind: 20 },
  documento: { g: 'altro', label: 'Documento da rinnovare', icon: 'doc', repeat: 0, remind: 60 },
  abbonamento: { g: 'altro', label: 'Abbonamento', icon: 'doc', repeat: 12, remind: 7 },
  promemoria: { g: 'altro', label: 'Promemoria', icon: 'bell', repeat: 0, remind: 1 },
}
export const typeOf = d => TYPES[d.type] || TYPES.promemoria
export const REPEATS = { 0: 'Non si ripete', 1: 'Ogni mese', 2: 'Ogni 2 mesi', 3: 'Ogni 3 mesi', 4: 'Ogni 4 mesi', 6: 'Ogni 6 mesi', 12: 'Ogni anno', 24: 'Ogni 2 anni', 48: 'Ogni 4 anni', 60: 'Ogni 5 anni', 120: 'Ogni 10 anni' }

const p2 = n => String(n).padStart(2, '0')
export const ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
export const toDate = (s, time = '00:00') => {
  const [y, m, d] = s.split('-').map(Number), [h, i] = time.split(':').map(Number)
  return new Date(y, m - 1, d, h, i)
}
export const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return ymd(d) }
export const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5)
// `day` è il giorno del mese originale: 31 gennaio → 28 febbraio → 31 marzo
export const addMonths = (s, n, day = +s.slice(8)) => {
  const [y, m] = s.split('-').map(Number)
  const last = new Date(y, m - 1 + n + 1, 0).getDate()
  return ymd(new Date(y, m - 1 + n, Math.min(day, last)))
}

export const fmtDate = (s, opt = { day: 'numeric', month: 'long' }) => toDate(s).toLocaleDateString('it-IT', opt)
export const euro = n => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' })
export const parseEuro = s => {
  let t = String(s ?? '').replace(/[€\s]/g, '')
  if (!t) return null
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '')
  return /^\d+(\.\d{1,2})?$/.test(t) ? Number(t) : NaN
}
export const whenLabel = (due, today) => {
  const n = daysBetween(today, due)
  if (n === 0) return 'Oggi'
  if (n === 1) return 'Domani'
  if (n === -1) return 'Scaduta ieri'
  return n < 0 ? `Scaduta da ${-n} giorni` : `Tra ${n} giorni`
}

export const needsAck = (d, uid, today) =>
  !d.done && daysBetween(today, d.due) <= (d.remind ?? 7) && !d.acks?.[uid]

// Segna come pagata e, se ricorrente, crea la prossima. L'id è fisso:
// se due persone toccano insieme non nascono doppioni.
export function completeOps(d, uid, now = Date.now()) {
  const ops = [{ op: 'patch', col: 'deadlines', id: d.id, data: { done: now, doneBy: uid } }]
  if (d.repeat > 0) {
    const { id, ...rest } = d
    const root = d.root || id, day = d.day || +d.due.slice(8)
    const due = addMonths(d.due, d.repeat, day)
    ops.push({ op: 'set', col: 'deadlines', id: `${root}-${due}`, data: {
      ...rest, root, day, due, done: null, doneBy: null, acks: {}, createdAt: now,
      amount: typeOf(d).g === 'bollette' ? null : d.amount ?? null,
    } })
  }
  return ops
}
export const undoOps = ops => ops.map(o => o.op === 'set'
  ? { op: 'del', col: o.col, id: o.id }
  : { ...o, data: { done: null, doneBy: null } })

// ---- Medicine ----
export const DAYS = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab']
export const medActive = (m, day) =>
  !m.paused && (!m.from || day >= m.from) && (!m.to || day <= m.to) && (!m.days?.length || m.days.includes(toDate(day).getDay()))
export const doseId = (m, day, time) => `${m.id}_${day}_${time.replace(':', '')}`
export const dosesFor = (meds, log, day) => {
  const taken = new Map(log.map(l => [l.id, l]))
  return meds.filter(m => medActive(m, day))
    .flatMap(m => m.times.map(time => ({ med: m, time, id: doseId(m, day, time), log: taken.get(doseId(m, day, time)) })))
    .sort((a, b) => a.time.localeCompare(b.time) || a.med.name.localeCompare(b.med.name))
}

// Versione semplice: solo le proprie dosi. Restano fuori quelle che sono per certo di un altro familiare.
const isMine = (med, members, me) => !med.who || sameWho(med.who, me.name) || !members.some(m => m.id !== me.id && sameWho(m.name, med.who))
export const myDoses = (doses, members, me) => doses.filter(x => isMine(x.med, members, me))
// Sul telefono con la versione semplice suonano tutte e solo le proprie medicine: niente scadenze, scorte o dosi degli altri
export const alertsFor = (state, uid) => {
  const me = state.members?.find(m => m.id === uid)
  return !me?.simple ? state : { ...state, deadlines: [], things: [], events: myEvents(state.events, me), meds: state.meds.filter(m => isMine(m, state.members, me)).map(({ left, ...m }) => ({ ...m, notify: [] })) }
}
// ok: presa; late: passata da un'ora; ora: da un'ora prima; dopo: più tardi
export const doseState = (x, hm) => { const min = t => t.slice(0, 2) * 60 + +t.slice(3), d = min(hm) - min(x.time); return x.log ? 'ok' : d > 60 ? 'late' : d >= -60 ? 'ora' : 'dopo' }
export const cleanPhone = t => { const n = String(t || '').replace(/[^\d+]/g, '').replace(/(?!^)\+/g, ''); return n.replace('+', '').length >= 3 ? n : '' }
export const tel = p => 'tel:' + cleanPhone(p)

// Scorta: `left` è quanto resta (assente = non si conta), `per` la quantità per dose, `low` i giorni di anticipo
const r2 = n => Math.round(n * 100) / 100
export const num = n => r2(n).toLocaleString('it-IT')
export const hasStock = m => typeof m?.left === 'number'
export const takeOps = (m, { id, day, time }, uid, now = Date.now()) => {
  const q = m.per || 1, data = { med: m.id, date: day, time, by: uid, at: now }
  return hasStock(m) ? [{ op: 'set', col: 'medlog', id, data: { ...data, q } }, { op: 'inc', col: 'meds', id: m.id, field: 'left', by: -q }] : [{ op: 'set', col: 'medlog', id, data }]
}
// Si rimette solo quello che quella conferma aveva tolto
export const untakeOps = (m, log) => [{ op: 'del', col: 'medlog', id: log.id },
  ...(log.q && hasStock(m) ? [{ op: 'inc', col: 'meds', id: m.id, field: 'left', by: log.q }] : [])]
export function stockInfo(m, log, today) {
  if (!hasStock(m)) return null
  const left = Math.max(0, r2(m.left)), per = m.per || 1, low = m.low ?? 5, off = m.paused || (m.to && m.to < today)
  let rest = left, out = null
  if (!off) for (let i = 0; i < 400 && !out; i++) {
    const day = addDays(today, i)
    for (const x of dosesFor([m], log, day)) if (!x.log) { rest = r2(rest - per); if (rest < 0) { out = day; break } }
  }
  const days = out ? daysBetween(today, out) : Infinity
  return { left, days, out, isLow: !off && days <= low,
    text: left === 0 ? 'Finita' : `${left === 1 ? 'Ne resta' : 'Ne restano'} ${num(left)}` + (off ? '' : !out ? (m.to ? ', bastano fino alla fine della cura' : '') : days === 0 ? ', non bastano per oggi' : days === 1 ? ', bastano solo per oggi' : `, bastano fino al ${fmtDate(addDays(out, -1))}`) }
}

// ---- Registro: cose che si ricomprano ogni tanto (bombola del gas, pellet…) ----
export const THINGS = [['Bombola del gas', 'flame'], ['Pellet', 'flame'], ['Legna', 'flame'], ['Filtro dell’acqua', 'drop'], ['Toner', 'doc']]
// Categorie del registro: etichetta, icona, suggerimenti
export const KINDS = {
  casa: ['Casa', 'home', ['Bombola del gas', 'Pellet', 'Legna', 'Riparazione', 'Acquisto per casa']],
  spesa: ['Supermercato', 'cart', ['Supermercato', 'Macelleria', 'Fruttivendolo', 'Panetteria']],
  salute: ['Spese mediche', 'cross', ['Visita medica', 'Dentista', 'Farmacia', 'Analisi', 'Occhiali']],
  animali: ['Animali', 'paw', ['Veterinario', 'Crocchette', 'Toelettatura', 'Antiparassitario']],
  persona: ['Cura persona', 'cut', ['Parrucchiere', 'Estetista', 'Barbiere']],
  extra: ['Extra', 'star', ['Regalo', 'Ristorante', 'Abbigliamento', 'Viaggio']],
}
const KIND_WORDS = [
  ['spesa', /supermerc|alimentari|macell|panett|panific|fruttiv|ortofrutt|pescher|discount/i],
  ['animali', /veterin|crocchett|\bcan[ei]\b|cagnol|\bgatt|toelett|antiparass|guinzagl|lettiera|mangim|cuccia|acquario/i],
  ['persona', /parrucch|estetist|barbier|unghi|manicure|pedicure|ceretta|massagg|trucco|profum|\bspa\b/i],
  ['salute', /dottor|medic|visita|dentist|farmac|ticket|analisi|occhial|lenti\b|fisioter|esam[ei]|ottic|psicolog|apparecchio|vaccin|ospedal|radiograf|ecograf|oculist|pediatr/i],
  ['extra', /regal|ristorant|pizzeria|abbigliam|vestit|scarpe|viaggi|vacanz|cinema|palestra|hotel|concert|giocattol|libr[oi]|scuola/i],
]
export const guessKind = name => KIND_WORDS.find(([, re]) => re.test(name))?.[0] || 'casa'
export const kindOfEntry = x => KINDS[x.cat] ? x.cat : guessKind(x.name || '')
const isTool = name => /ripar|aggiust|idraul|elettric|murator|tecnic|caldai|imbian|manodop|fabbro/i.test(name)
// Spese mediche: un disegno per tipo, diverso dalla croce che indica tutta la categoria
const medIcon = name => /dent|ortodon|apparecchio/i.test(name) ? 'tooth' : /occhial|lenti\b|ottic|oculist/i.test(name) ? 'glasses' : /farmac|medicin|integrator/i.test(name) ? 'pill' : /analisi|sangue|esam[ei]|vaccin|tampon/i.test(name) ? 'tube' : 'steth'
export const entryIcon = (name, cat) => { const k = KINDS[cat] ? cat : guessKind(name); return k === 'salute' ? medIcon(name) : k !== 'casa' ? KINDS[k][1] : isTool(name) ? 'tool' : /legna|pellet|bombola/i.test(name) ? 'flame' : 'box' }
export const singles = (log, q = '') => log.filter(l => !l.thing && (!q || `${l.name} ${l.note || ''}`.toLowerCase().includes(q))).sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at)
// ---- Spese mediche: per chi e riepilogo dell'anno ----
export const sameWho = (a, b) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase()
export const peopleOf = s => [...s.members.map(m => m.name), ...s.meds.map(m => m.who), ...s.thinglog.map(l => l.who), ...(s.events || []).map(e => e.who)].map(n => (n || '').trim()).filter((n, i, a) => n && a.findIndex(x => sameWho(x, n)) === i)
export function healthYear({ things = [], thinglog }, year) {
  const byId = new Map(things.map(t => [t.id, t]))
  const all = thinglog.filter(l => l.price > 0 && kindOfEntry(byId.get(l.thing) || l) === 'salute').map(l => ({ ...l, name: byId.get(l.thing)?.name || l.name }))
  const list = all.filter(l => l.date.startsWith(year)).sort((a, b) => b.date.localeCompare(a.date)), people = []
  for (const l of list) { const g = people.find(x => sameWho(x.who, l.who)); if (g) g.list.push(l); else people.push({ who: (l.who || '').trim(), list: [l] }) }
  for (const g of people) g.sum = r2(g.list.reduce((n, l) => n + l.price, 0))
  // Chi non ha nome va in fondo: è da sistemare
  people.sort((a, b) => !a.who - !b.who || b.sum - a.sum)
  return { people, total: r2(people.reduce((n, g) => n + g.sum, 0)), years: [...new Set(all.map(l => l.date.slice(0, 4)))].sort().reverse() }
}
// Parrucchiere, visite: non finiscono, si rifanno
export const isService = t => ['persona', 'salute'].includes(kindOfEntry(t)) || /veterin|toelett/i.test(t.name)
export function thingInfo(t, log, today) {
  const all = log.filter(l => l.thing === t.id).sort((a, b) => b.date.localeCompare(a.date)), last = all[0]
  const ds = all.slice(0, 7).map(l => l.date), gaps = ds.slice(1).map((d, i) => daysBetween(d, ds[i])).filter(n => n > 0)
  const avg = gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : null
  const next = avg && last ? addDays(last.date, avg) : null, left = next ? daysBetween(today, next) : null
  const ago = last ? daysBetween(last.date, today) : null, year = all.filter(l => l.date.startsWith(today.slice(0, 4)))
  return { all, last, avg, next, left, ago, soon: left != null && left <= 5, count: year.length, spent: year.reduce((n, l) => n + (l.price || 0), 0),
    when: !last ? 'Mai segnata' : ago <= 0 ? 'Ultima volta: oggi' : ago === 1 ? 'Ultima volta: ieri' : `Ultima volta: ${fmtDate(last.date)}, ${ago} giorni fa`,
    guess: !avg ? '' : isService(t) ? `Ogni ${avg} giorni circa, ${left < 0 ? 'sarebbe già ora' : `la prossima verso il ${fmtDate(next)}`}` : left < 0 ? `Dura circa ${avg} giorni: potrebbe essere finita` : `Dura circa ${avg} giorni, fino al ${fmtDate(next)}` }
}

// ---- Auto e carburante ----
export const FUELS = { benzina: ['Benzina', 'l'], diesel: ['Diesel', 'l'], gpl: ['GPL', 'l'], metano: ['Metano', 'kg'], elettrica: ['Elettrica', 'kWh'] }
export const unitOf = car => (FUELS[car?.fuel] || FUELS.benzina)[1]
export const monthsBack = (today, n) => [...Array(n)].map((_, i) => { const [y, m] = today.split('-').map(Number), d = new Date(y, m - n + i, 1); return ymd(d).slice(0, 7) })
export function carInfo(car, fuel, today) {
  const all = fuel.filter(f => f.car === car.id).sort((a, b) => b.date.localeCompare(a.date) || (b.km || 0) - (a.km || 0) || b.at - a.at), asc = [...all].reverse()
  // Consumo da pieno a pieno: i litri messi dopo il primo pieno sono quelli bruciati nel tratto.
  let from = null, litres = 0, ok = true, kmTot = 0, lTot = 0
  for (const f of asc) {
    if (from != null) { if (f.liters) litres += f.liters; else ok = false }
    if (!f.full || !f.km) continue
    if (from != null && ok && litres > 0 && f.km > from) { kmTot += f.km - from; lTot += litres }
    from = f.km; litres = 0; ok = true
  }
  const months = monthsBack(today, 6).map(m => ({ m, sum: r2(all.filter(f => f.date.startsWith(m)).reduce((t, f) => t + f.euro, 0)) }))
  const last = all[0], priced = all.find(f => f.liters), kms = all.filter(f => f.km)
  const eur = kms.length > 1 ? asc.filter(f => f.km && f.km > kms[kms.length - 1].km).reduce((t, f) => t + f.euro, 0) : 0, span = kms.length > 1 ? Math.max(...kms.map(f => f.km)) - Math.min(...kms.map(f => f.km)) : 0
  return { all, last, months, month: months[5].sum, year: r2(all.filter(f => f.date.startsWith(today.slice(0, 4))).reduce((t, f) => t + f.euro, 0)),
    kmPer: lTot ? kmTot / lTot : null, perKm: span >= 100 && kmTot ? eur / span : null, price: priced ? priced.euro / priced.liters : null, km: kms.length ? Math.max(...kms.map(f => f.km)) : null }
}
const plain = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '')
export const carDeadlines = (car, deadlines) => deadlines.filter(d => !d.done && typeOf(d).g === 'auto' && [car.plate, car.name].some(x => plain(x).length > 2 && plain(d.title + ' ' + d.ref).includes(plain(x)))).sort((a, b) => a.due.localeCompare(b.due))

// ---- Quanto si è speso in un mese: pagamenti fatti, carburante, registro ----
export const SPEND = { bollette: 'Bollette', auto: 'Bollo e auto', fuel: 'Carburante', casa: 'Casa', spesa: 'Supermercato', salute: 'Spese mediche', animali: 'Animali', persona: 'Cura persona', altro: 'Extra e altro' }
export function monthSpend({ deadlines, fuel, thinglog, things = [] }, month) {
  const t = { bollette: 0, auto: 0, fuel: 0, casa: 0, spesa: 0, salute: 0, animali: 0, persona: 0, altro: 0 }
  for (const d of deadlines) if (d.done && d.amount && ymd(new Date(d.done)).startsWith(month)) t[typeOf(d).g] += d.amount
  for (const f of fuel) if (f.date.startsWith(month)) t.fuel += f.euro
  for (const l of thinglog) if (l.price && l.date.startsWith(month)) { const k = kindOfEntry(things.find(x => x.id === l.thing) || l); t[k === 'extra' ? 'altro' : k] += l.price }
  const parts = Object.entries(t).filter(([, n]) => n > 0).map(([k, n]) => ({ k, label: SPEND[k], sum: r2(n) }))
  return { parts, total: r2(parts.reduce((a, p) => a + p.sum, 0)) }
}

// Tutte le voci di un mese, le stesse contate in monthSpend (più quelle senza cifra). `g`: filtro per gruppo
export function monthList({ deadlines, fuel, thinglog, things = [] }, month, g = 'tutte') {
  const byId = new Map(things.map(t => [t.id, t])), mine = d => g === 'tutte' || typeOf(d).g === g
  const kinds = Object.keys(KINDS).filter(k => g === 'tutte' || (g === 'casa' ? ['casa', 'spesa'].includes(k) : g === 'altro' && !['casa', 'spesa'].includes(k)))
  const log = thinglog.filter(l => l.date.startsWith(month)).map(l => ({ ...l, name: byId.get(l.thing)?.name || l.name || 'Spesa', cat: kindOfEntry(byId.get(l.thing) || l) })).sort((a, b) => b.date.localeCompare(a.date) || (b.at || 0) - (a.at || 0))
  const groups = kinds.map(k => ({ k, list: log.filter(l => l.cat === k) })).filter(x => x.list.length)
  return {
    open: deadlines.filter(d => !d.done && d.due.startsWith(month) && mine(d)).sort((a, b) => a.due.localeCompare(b.due)),
    paid: deadlines.filter(d => d.done && ymd(new Date(d.done)).startsWith(month) && mine(d)).sort((a, b) => b.done - a.done),
    fuel: g === 'tutte' || g === 'auto' ? fuel.filter(f => f.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date)) : [],
    entries: groups.flatMap(x => x.list).sort((a, b) => b.date.localeCompare(a.date)),
    health: groups.find(x => x.k === 'salute')?.list || [], reg: groups.filter(x => x.k !== 'salute'),
  }
}

// ---- Cosa dice il cagnolino ---- dal più importante; [testo, sezione da aprire]
export function dogSays({ doses, alerts, overdue, lows, things, miss, rain, snow, hour, hm, me, events = [], notes = [], limit }) {
  const out = []
  const late = doses.filter(x => !x.log && x.time < hm), mine = late.filter(x => !x.med.who || sameItem(x.med.who, me)), other = late.find(x => !mine.includes(x))
  if (mine.length) out.push([mine.length === 1 ? `Devi prendere: ${mine[0].med.name}!` : `Hai ${mine.length} medicine da prendere!`, 'medicine'])
  if (other) out.push([`${other.med.who} ha preso la medicina?`, 'medicine'])
  if (overdue.length) out.push([overdue.length === 1 ? `${overdue[0].title}: è scaduta!` : `Ci sono ${overdue.length} cose scadute!`, 'scadenze'])
  for (const { e, date } of events.slice(0, 2)) out.push([e.kind === 'compleanno' ? `Oggi è il ${evTitle(e).toLowerCase().startsWith('compleanno') ? 'c' + evTitle(e).slice(1) : evTitle(e)}${evAge(e, date) > 0 ? `: ${evAge(e, date)} anni` : ''}. Auguri!` : `Oggi${e.time ? ` alle ${e.time}` : ''}: ${evTitle(e)}${e.who && !sameItem(e.who, me) ? ` per ${e.who}` : ''}`, 'agenda'])
  if (limit?.state === 'over') out.push([`Avete superato il limite del mese di ${euro(-limit.left)}`, 'scadenze'])
  if (alerts.length) out.push([alerts.length === 1 ? 'C’è un avviso da leggere' : `Ci sono ${alerts.length} avvisi da leggere`, 'oggi'])
  if (snow) out.push(['Nevica! Copriti bene', 'meteo']); else if (rain >= 50 && hour < 20) out.push(['Oggi prendi l’ombrello!', 'meteo'])
  if (lows.length) out.push([`Sta finendo: ${lows[0].name}`, 'medicine'])
  if (things.length) out.push([isService(things[0]) ? `È quasi ora: ${things[0].name}` : `Sta per finire: ${things[0].name}?`, 'scadenze'])
  if (notes.length) out.push([notes.length === 1 ? `Da ricordare: ${noteName(notes[0].n)}` : `Hai ${notes.length} note da ricordare`, 'note'])
  if (limit?.state === 'near') out.push([`Attenzione: restano ${euro(limit.left)} per questo mese`, 'scadenze'])
  if (miss) out.push([miss === 1 ? 'Manca una cosa da comprare' : `Mancano ${miss} cose da comprare`, 'spesa'])
  return out.length ? out : [[hour >= 21 || hour < 5 ? 'Tutto a posto, buonanotte!' : 'Tutto a posto, bau!', 'oggi']]
}

// ---- Spesa ----
export const CATS = ['Frutta e verdura', 'Pane e forno', 'Latte e uova', 'Salumi e formaggi', 'Carne e pesce', 'Freschi pronti', 'Dispensa', 'Sughi e conserve', 'Colazione e dolci', 'Snack e aperitivo', 'Surgelati', 'Bevande', 'Pulizia casa', 'Casa e cucina', 'Igiene', 'Bambini', 'Animali', 'Farmacia', 'Acquisti vari', 'Altro']
// Quello che non si trova al supermercato ha una tabella sola, senza tipi. I primi tre nomi servono per le voci salvate in passato
export const ELSEWHERE = ['Ferramenta', 'Ricambi auto', 'Altri negozi', 'Acquisti vari']
export const shopFold = cat => cat === 'Farmacia' ? 'farmacia' : ELSEWHERE.includes(cat) ? 'altri' : 'negozio'
const SHOP_WORDS = [
  ['Farmacia', /acqua ossigenata|soluzione fisiologica|garz[ae] steril/i],
  ['Acquisti vari', /olio (del |per il )?motore|tergicrist|antigelo|liquido (lavavetri|(dei )?freni|radiatore)|candel[ae] (dell.)?auto|batteria (dell.)?auto|pastiglie (dei )?freni|adblue|pneumatic|gomme (auto|invernali|estive)|filtro (dell.|del )?(olio|aria|abitacolo|gasolio)|catene (da )?neve|ricambi/i],
  ['Acquisti vari', /\bvit[ei]\b|chiod[oi]\b|tassell|bullon|trapan|martell|cacciavit|brugol|silicone|vernic|pittura|pennell|carta ?vetr|nastro isolante|lucchett|prolunga|serratur|cernier|guarnizion|rubinett|stucco|fascett|interruttor|ferrament/i],
]
// Lista predefinita di partenza: ogni famiglia poi la cambia come vuole (si salva in family.usual)
export const STAPLES = PRODOTTI.map(({ name, cat }) => ({ name, cat }))
// Figurine: prima per nome del prodotto, altrimenti quella del reparto
export const CAT_EMOJI = { 'Frutta e verdura': '🥬', 'Pane e forno': '🥖', 'Latte e uova': '🥛', 'Salumi e formaggi': '🧀', 'Carne e pesce': '🥩', 'Freschi pronti': '🥟', Dispensa: '🍝', 'Sughi e conserve': '🥫', 'Colazione e dolci': '🍪', 'Snack e aperitivo': '🥜', Surgelati: '🧊', Bevande: '🥤', 'Pulizia casa': '🧽', 'Casa e cucina': '💡', Igiene: '🧴', Bambini: '🍼', Animali: '🐶', Farmacia: '💊', 'Acquisti vari': '🔩', Altro: '🛒' }
const EMOJI = [
  [/\bvit[ei]\b|tassell|chiod|bullon/, '🔩'], [/silicone/, '🧴'], [/nastro/, '🩹'],  [/olio (del |per il )?motore/, '🛢️'], [/tergicrist|liquido lavavetri/, '🚗'], [/martell/, '🔨'], [/trapan|cacciavit|brugol/, '🪛'], [/vernic|pittura|pennell/, '🖌️'], [/lucchett|serratur/, '🔒'], [/chiave/, '🔑'],
  [/surgelat/, '🧊'], [/bastoncin/, '🐟'], [/gelat/, '🍦'], [/\bmel[ae]\b/, '🍎'], [/banan/, '🍌'], [/aranc|mandarin|clementin/, '🍊'], [/limon/, '🍋'], [/insalata|lattuga|rucola|spinac/, '🥬'], [/pomodor|passata|pelati/, '🍅'], [/zucchin|cetriol/, '🥒'], [/carot/, '🥕'], [/patat/, '🥔'], [/cipoll/, '🧅'], [/\baglio/, '🧄'],
  [/\bper[ae]\b/, '🍐'], [/\buva\b/, '🍇'], [/fragol/, '🍓'], [/kiwi/, '🥝'], [/pesch[ae]|albicocc/, '🍑'], [/anguri|cocomer/, '🍉'], [/melone/, '🍈'], [/ananas/, '🍍'], [/ciliegi/, '🍒'], [/peperon/, '🫑'], [/melanzan/, '🍆'], [/broccol|cavol/, '🥦'], [/fungh/, '🍄'], [/mais/, '🌽'], [/avocado/, '🥑'], [/basilic|prezzemol/, '🌿'],
  [/fette biscott/, '🍞'], [/cracker|grissin/, '🥨'], [/cornett|brioche/, '🥐'], [/pizza|focacc/, '🍕'], [/panetton|pandoro|torta/, '🍰'], [/\bpan[ei]/, '🥖'], [/latte\b/, '🥛'], [/uov[ao]/, '🥚'], [/yogurt/, '🍶'], [/burro|margarin/, '🧈'], [/mozzarell|parmigian|formagg|ricott|grana|pecorin|stracchin|mascarpon/, '🧀'],
  [/pollo|tacchin/, '🍗'], [/macinat|hamburger/, '🍔'], [/prosciutt|salam|pancett|bresaol|mortadell/, '🥓'], [/salsicc|wurst/, '🌭'], [/tonno|pesce|salmon|merluzz|orat/, '🐟'], [/gamber/, '🦐'], [/carne|bistecc|manzo|maial/, '🥩'],
  [/pasta|spaghett|penne/, '🍝'], [/\briso/, '🍚'], [/farina|lievito/, '🌾'], [/zuccher|\bsale\b|spezi|pepe/, '🧂'], [/olio|aceto/, '🫒'], [/legum|fagiol|ceci|lenticch|pisell/, '🫘'], [/caff/, '☕'], [/\bt[eè]\b|camomill|tisan/, '🍵'], [/biscott/, '🍪'], [/cioccolat|nutella/, '🍫'], [/miele/, '🍯'], [/marmellat/, '🍓'], [/cereal/, '🥣'],
  [/acqua/, '💧'], [/succo|aranciat/, '🧃'], [/birra/, '🍺'], [/vino|prosecc|spumant/, '🍷'], [/cola|bibit/, '🥤'], [/piatti/, '🍽️'], [/lavatric|ammorbident/, '🧺'], [/sacchett|spazzatur/, '🗑️'], [/scottex|tovagliol|igienica|fazzolett/, '🧻'], [/candeggin|sgrassator|deters/, '🧴'], [/spugn/, '🧽'], [/lampadin/, '💡'], [/\bpile\b|batteri/, '🔋'],
  [/sapon|bagnoschium/, '🧼'], [/dentifric|spazzolin/, '🪥'], [/rasoi/, '🪒'], [/pannolin/, '🍼'], [/shampoo|balsam|crema|deodorant/, '🧴'], [/cerott|garze/, '🩹'], [/termometr/, '🌡️'], [/croccant|crocchett|\bcan[ei]\b/, '🐶'], [/\bgatt|lettier/, '🐱'], [/fiori/, '💐'],
]
const BY_NAME = new Map(PRODOTTI.map(x => [x.name.toLowerCase(), x]))
export const emojiOf = (name, cat) => BY_NAME.get((name || '').toLowerCase().trim())?.pic || EMOJI.find(([re]) => re.test((name || '').toLowerCase()))?.[1] || CAT_EMOJI[cat] || '🛒'
// Ricerca senza badare ad accenti e maiuscole; prima quello che comincia così
const flat = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'")
export const found = (name, q) => flat(name).includes(flat(q.trim()))
export const byStart = q => (a, b) => flat(b.name).startsWith(flat(q.trim())) - flat(a.name).startsWith(flat(q.trim()))
export const missingOf = (list, all = STAPLES) => all.filter(x => !list.some(y => sameItem(x.name, y.name)))
// La lista prodotti inseriti: solo quello che la famiglia ha memorizzato (mine), all'inizio è vuota.
// Le copie dei prodotti di partenza salvate prima di questa scelta non contano; quelli con un nome tutto loro sì
export const usualOf = family => (family?.usual || []).filter(x => x.mine || !BY_NAME.has(x.name.toLowerCase().trim())).map(x => ELSEWHERE.includes(x.cat) ? { ...x, cat: 'Acquisti vari' } : x)
// I reparti: quelli fissi più quelli creati dalla famiglia (un reparto esiste finché ha almeno un prodotto)
export const catsOf = (list, base) => [...base, ...new Set(list.map(x => x.cat).filter(k => k && !base.includes(k)))]
export const catIdx = k => { const i = CATS.indexOf(k); return i < 0 ? 99 : i }
// Reparti della lista prodotti inseriti: solo quelli creati dalla famiglia. Farmacia e Acquisti vari restano perché decidono la sezione della spesa
export const SENZA = 'Senza reparto'
export const guessReparto = n => { const g = guessCat(n); return g === 'Farmacia' ? g : ELSEWHERE.includes(g) || g === 'Acquisti vari' ? 'Acquisti vari' : SENZA }
export const repartiOf = list => [...new Set([SENZA, ...catsOf(list, []), 'Farmacia', 'Acquisti vari'])]
// Reparti dei farmaci inseriti: anche qui solo quelli creati dalla famiglia
export const repartiMedOf = list => [...new Set([SENZA, ...catsOf(list, [])])]
const WORDS = [
  ['Surgelati', 'surgelat gelato gelati bastoncini ghiaccio ghiacciol sofficini'],
  ['Animali', 'croccantini crocchette lettiera antiparassit mangime'],
  ['Bambini', 'pannolin omogeneizzat biberon ciuccio'],
  ['Pulizia casa', 'detersivo detersivi ammorbidente candeggina spugn sacchetti sgrassatore lavastoviglie brillantante anticalcare smacchiator insetticida scopa'],
  ['Casa e cucina', 'scottex pellicola alluminio lampadin pile tovagliol candele accendin fiori terriccio'],
  ['Igiene', 'shampoo bagnoschiuma dentifricio spazzolin sapone deodorante igienica assorbent pannolon rasoi cotton fazzolett crema balsamo collutorio salviett'],
  ['Farmacia', 'cerott tachipirina ibuprofene termometro disinfettante garze medicin farmaco sciroppo'],
  ['Salumi e formaggi', 'prosciutto salame salumi bresaola mortadella pancetta speck guanciale wurstel mozzarella parmigiano grana formaggi ricotta mascarpone stracchino pecorino philadelphia gorgonzola provol scamorza burrata feta asiago fontina emmental'],
  ['Latte e uova', 'latte uova uovo yogurt burro margarina panna besciamella kefir budin'],
  ['Carne e pesce', 'pollo carne macinato bistecc salsicc pesce salmone merluzzo tacchino maiale manzo vitello agnello hamburger gamber orata branzino calamar cozze vongole polpo seppie'],
  ['Freschi pronti', 'gnocchi tortellin raviol lasagn tofu hummus'],
  ['Pane e forno', 'pane pizza focaccia grissini cracker piadin panini brioche cornett lievito taralli gallette'],
  ['Bevande', 'acqua vino birra succo cola aranciata spumante prosecco bibit amaro liquor'],
  ['Colazione e dolci', 'caffè caffe tè camomilla tisan biscott marmellata cioccolat nutella cereali muesli miele merendin panettone pandoro torta caramelle cacao colomba'],
  ['Snack e aperitivo', 'patatine arachidi pistacchi mandorle noci nocciole popcorn barrett salatini datteri'],
  ['Sughi e conserve', 'passata pelati sugo ragù pesto legumi ceci fagioli lenticchie tonno acciugh olive capperi maionese ketchup senape mais'],
  ['Dispensa', 'pasta riso farina zucchero sale olio aceto spaghetti penne fusilli dado spezie pepe origano farro orzo polenta'],
  ['Frutta e verdura', 'mel pere pera banan aranc mandarin limon uva fragol kiwi insalata lattuga pomodor zucchin melanzan peperon carot patat cipoll aglio spinaci broccol cavol finocchi sedano basilico prezzemolo funghi zucca frutta verdura avocado cetriol rucola clementin ananas mango carciof radicchio asparagi'],
].map(([c, w]) => [c, w.split(' ')])
const norm = s => s.toLowerCase().trim().replace(/\s+/g, ' ')
export const guessCat = name => {
  const n = norm(name), same = BY_NAME.get(n)
  if (same) return same.cat
  if (MED_NAME.has(n)) return 'Farmacia'
  const shop = SHOP_WORDS.find(([, re]) => re.test(name))
  if (shop) return shop[0]
  // "Olio di semi bio" va con "Olio di semi": vince il prodotto più lungo con cui comincia
  const near = PRODOTTI.filter(x => n.startsWith(x.name.toLowerCase() + ' ')).sort((a, b) => b.name.length - a.name.length)[0]
  if (near) return near.cat
  const ws = norm(name).split(/[\s']+/)
  // Conta la prima parola riconosciuta: "passata di pomodoro" → Dispensa
  for (const w of ws) for (const [c, list] of WORDS)
    if (list.some(k => k.length > 4 ? w.startsWith(k) : k === w || (w.length <= k.length + 2 && k.length >= 3 && w.startsWith(k)))) return c
  return 'Altro'
}
const UNIT = '(?:kg|hg|g|gr|etti|etto|l|lt|litri|litro|ml|cl|pz|pezzi|pacchi|pacco|confezioni|confezione|bottiglie|bottiglia|scatole|scatola|vasetti|vasetto|buste|busta)'
export function parseItem(text) {
  const t = text.trim().replace(/\s+/g, ' ')
  let m = t.match(new RegExp(`^(\\d+(?:[.,]\\d+)?(?:\\s?${UNIT}\\b)?)\\s+(?:di\\s+)?(.+)$`, 'i'))
  let name = t, qty = ''
  if (m) [, qty, name] = m
  else if ((m = t.match(new RegExp(`^(.+?)\\s+(?:x\\s?(\\d+)|(\\d+(?:[.,]\\d+)?(?:\\s?${UNIT})?))$`, 'i')))) { name = m[1]; qty = m[2] || m[3] }
  return { name: name.charAt(0).toUpperCase() + name.slice(1), qty }
}
// Prodotti separati da virgola o a capo; la virgola dei decimali (1,5 kg) non divide.
// Rimette in lista prodotti scelti da un elenco: riusa la voce vecchia se c'è, così non nascono doppioni
export const shopOps = (shopping, items, uid, newId, at = Date.now()) => items.map(x => {
  const ex = shopping.find(i => sameItem(i.name, x.name))
  return ex ? { op: 'patch', col: 'shopping', id: ex.id, data: { status: 'manca', by: uid, at, qty: '' } } : { op: 'set', col: 'shopping', id: newId(), data: { name: x.name, qty: '', cat: x.cat, note: '', status: 'manca', by: uid, at } }
})
// Quante volte è stata presa ogni medicina negli ultimi 30 giorni. La stessa medicina presa da più persone conta una volta sola, con i nomi.
// `t`: posto fisso per il colore, così non cambia quando cambia la classifica
export const mostTaken = (meds, medlog, today) => { const from = addDays(today, -30), g = new Map()
  ;[...meds].sort((a, b) => String(a.id).localeCompare(String(b.id))).forEach((m, i) => { const n = medlog.filter(x => x.med === m.id && x.date > from && x.date <= today).length; if (!n) return
    const k = norm(m.name), o = g.get(k); if (o) { o.n += n; if (m.who && !o.who.includes(m.who)) o.who.push(m.who) } else g.set(k, { id: m.id, name: m.name, n, who: m.who ? [m.who] : [], t: i }) })
  return [...g.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)) }
// Quante volte è stato comprato ogni prodotto nell'ultimo anno, dal più comprato. `buys`: i giorni in cui è stato chiuso lo scontrino, dal più recente.
// Chi usava l'app prima di questo conto parte da un acquisto per ogni cosa già comprata
export const bought = (shopping, today) => { const from = addDays(today, -365)
  return shopping.map(i => ({ i, d: (i.buys || (i.status === 'dispensa' ? [ymd(new Date(i.at))] : [])).filter(x => x > from) })).filter(x => x.d.length)
    .map(({ i, d }) => ({ id: i.id, name: i.name, cat: i.cat, n: d.length, last: d[0] })).sort((a, b) => b.n - a.n || b.last.localeCompare(a.last) || a.name.localeCompare(b.name)) }
export const addBuy = (i, today) => [today, ...(i.buys || [])].slice(0, 100)
// In alto si legge "Famiglia Vacca"; se il nome comincia già con Famiglia o Casa resta com'è
export const familyTitle = name => /^(famiglia|casa)\s+\S/i.test((name || '').trim()) ? name.trim() : `Famiglia ${(name || '').trim()}`.trim()
export const splitItems = text => text.split(/\n|;|,(?!\d)/).map(s => s.trim()).filter(Boolean)
export const sameItem = (a, b) => norm(a) === norm(b)

// ---- Notifiche sul telefono ----
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return (h & 0x7fffffff) || 1 }
export const MED_DAYS = 30
// Per la sveglia Android che insiste: dosi non confermate, dalle ultime 24 ore ai prossimi 60 giorni
export function planDoses(state, uid, now = new Date()) {
  const { meds, medlog, notes } = alertsFor(state, uid)
  const today = ymd(now), out = []
  for (let i = -1; i < 60; i++) {
    const day = addDays(today, i)
    for (const x of dosesFor(meds, medlog, day)) {
      const at = toDate(day, x.time).getTime(), to = x.med.notify
      if (x.log || now - at > 864e5 || (to?.length && !to.includes(uid))) continue
      out.push({ id: x.id, med: x.med.id, day, time: x.time, at, title: `${x.med.name}${x.med.dose ? `, ${x.med.dose}` : ''}`, body: `Per ${x.med.who || 'te'}, ore ${x.time}. Suona finché non confermi.` })
    }
    for (const x of notesFor(notes, day)) { const at = toDate(day, x.time).getTime(); if (x.log || now - at > 864e5 || !noteMine(x.n, uid)) continue
      out.push({ id: x.id, med: 'nota:' + x.n.id, day, time: x.time, at, title: noteName(x.n), body: `Ore ${x.time}. Suona finché non tocchi Fatto.`, button: 'Fatto' }) }
  }
  return out.slice(0, 1500)
}
export function planNotifications(state, uid, now = new Date()) {
  const { deadlines, meds, medlog, notes, things = [], thinglog = [] } = alertsFor(state, uid)
  const today = ymd(now), out = []
  for (const t of things) {
    const { next } = thingInfo(t, thinglog, today)
    if (next) out.push({ key: `t_${t.id}_${next}`, at: toDate(addDays(next, -3), '10:00'), title: isService(t) ? `${t.name}: è quasi ora` : `${t.name}: sta per finire?`, body: isService(t) ? `Di solito verso il ${fmtDate(next)}` : `Di solito dura fino al ${fmtDate(next)}`, kind: 'stock', ref: t.id })
  }
  for (const d of deadlines) {
    if (d.done) continue
    const what = d.title + (d.amount ? `, ${euro(d.amount)}` : '')
    const remind = d.remind ?? 7
    const at = new Map()
    if (remind > 1 && !d.acks?.[uid]) at.set(addDays(d.due, -remind), `Scade il ${fmtDate(d.due)}`)
    if (remind >= 1) at.set(addDays(d.due, -1), 'Scade domani')
    at.set(d.due, 'Scade oggi')
    at.set(addDays(d.due, 1), 'Scaduta ieri, risulta ancora aperta')
    for (const [day, title] of at) out.push({ key: `d_${d.id}_${day}`, at: toDate(day, '09:00'), title, body: what, kind: 'deadline', ref: d.id })
  }
  const dl = out.filter(n => n.at > now).sort((a, b) => a.at - b.at).slice(0, 100)
  for (const m of meds) {
    const s = stockInfo(m, medlog, today), low = m.low ?? 5
    if (!s?.out || (m.notify?.length && !m.notify.includes(uid))) continue
    for (const [n, title] of [[low, 'Scorta quasi finita'], [1, 'Da domani la scorta non basta']])
      dl.push({ key: `s_${m.id}_${n}_${s.out}`, at: toDate(addDays(s.out, -n), '10:00'), title, body: `${m.name}: ${n === 1 ? 'ricordati di ricomprarla' : `bastano fino al ${fmtDate(addDays(s.out, -1))}`}`, kind: 'stock', ref: m.id })
  }
  const ml = []
  for (let i = 0; i < MED_DAYS; i++) {
    const day = addDays(today, i)
    for (const x of dosesFor(meds, medlog, day)) {
      const to = x.med.notify
      if (x.log || (to?.length && !to.includes(uid))) continue
      ml.push({ key: x.id, at: toDate(day, x.time), title: `${x.med.name}${x.med.dose ? `, ${x.med.dose}` : ''}`,
        body: `Per ${x.med.who || 'te'}, ore ${x.time}`, kind: 'med', ref: x.id, med: x.med.id, day, time: x.time })
    }
    for (const x of notesFor(notes, day)) if (!x.log && noteMine(x.n, uid)) ml.push({ key: x.id, at: toDate(day, x.time), title: noteName(x.n), body: `Ore ${x.time}`, kind: 'med', ref: x.id, med: 'nota:' + x.n.id, day, time: x.time })
  }
  // Android accetta al massimo 500 sveglie per app
  return [...dl.filter(n => n.at > now), ...planAgenda(alertsFor(state, uid), uid, now), ...ml.filter(n => n.at > now).slice(0, 280)].map(n => ({ ...n, id: hash(n.key) }))
}

// ---- Otto nelle altre pagine ---- consigli su quello che si sta guardando: [testo, scheda o pagina, dato della scheda]
export function pageSays(page, { s, uid, me, today, hm, edit }) {
  const out = [], add = (t, to, data) => out.push([t, to, data])
  const inDays = n => n === 0 ? 'oggi' : n === 1 ? 'domani' : `tra ${n} giorni`, cost = d => d.amount ? `, ${euro(d.amount)}` : ''
  const open = s.deadlines.filter(d => !d.done).sort((a, b) => a.due.localeCompare(b.due)), over = open.filter(d => d.due < today), next = open.filter(d => d.due >= today)
  const doses = dosesFor(s.meds, s.medlog, today), todo = doses.filter(x => !x.log), late = todo.filter(x => x.time < hm), coming = todo.filter(x => x.time >= hm)
  const whose = m => m.who && !sameItem(m.who, me) ? ` per ${m.who}` : ''
  const low = s.meds.map(m => [m, stockInfo(m, s.medlog, today)]).filter(([, st]) => st?.isLow).sort((a, b) => a[1].days - b[1].days)
  const miss = s.shopping.filter(i => i.status === 'manca'), cart = s.shopping.filter(i => i.status === 'carrello'), pharm = miss.filter(i => i.cat === 'Farmacia')
  const listed = m => s.shopping.some(i => i.status !== 'dispensa' && sameItem(i.name, m.name))
  if (page === 'scadenze') {
    if (over.length) add(over.length === 1 ? `Da pagare: ${over[0].title}${cost(over[0])}. È in ritardo!` : `${over.length} cose in ritardo, la prima è ${over[0].title}`, 'deadline', over[0].id)
    for (const d of next.filter(d => daysBetween(today, d.due) <= 14).slice(0, 2)) add(`${d.title} scade ${inDays(daysBetween(today, d.due))}${cost(d)}`, 'deadline', d.id)
    for (const t of s.things.filter(t => thingInfo(t, s.thinglog, today).soon).slice(0, 1)) add(isService(t) ? `È quasi ora: ${t.name}` : `Sta per finire: ${t.name}?`, 'thing', t.id)
    const sum = r2(next.filter(d => daysBetween(today, d.due) <= 30).reduce((n, d) => n + (d.amount || 0), 0)), spent = monthSpend(s, today.slice(0, 7)).total
    const lim = limitInfo(s, today.slice(0, 7))
    if (lim?.state === 'over') add(`Limite del mese superato di ${euro(-lim.left)}`, edit ? 'limit' : null)
    else if (lim) add(`${lim.state === 'near' ? 'Attenzione: restano solo' : 'Per questo mese restano'} ${euro(lim.left)} da spendere`, edit ? 'limit' : null)
    if (sum) add(`Tieni da parte ${euro(sum)} per i prossimi 30 giorni`)
    if (spent) add(`Questo mese avete speso ${euro(spent)}`)
    if (!open.length) add(edit ? 'Nessuna scadenza: aggiungi la prima bolletta!' : 'Niente da pagare, bau!', edit ? 'editDeadline' : null)
  }
  if (page === 'medicine') {
    for (const x of late.slice(0, 2)) add(`${x.med.name} delle ${x.time}${whose(x.med)}: non è segnata`)
    if (coming.length) add(`Prossima alle ${coming[0].time}: ${coming[0].med.name}${whose(coming[0].med)}`)
    for (const [m, st] of low.slice(0, 2)) add(st.left ? `${m.name}: ne restano ${num(st.left)}${listed(m) ? ', è già in lista' : ', ricordati di comprarla'}` : `${m.name}: è finita${listed(m) ? ', è già in lista' : '!'}`, edit ? 'refill' : null, m.id)
    if (doses.length && !todo.length) add('Per oggi tutte prese, bravi!')
    if (!doses.length) add(s.meds.length ? 'Oggi niente medicine, bau!' : edit ? 'Aggiungi una medicina: ci penso io a ricordarla' : 'Nessuna medicina, bau!', !s.meds.length && edit ? 'editMed' : null)
  }
  if (page === 'spesa') {
    const who = s.shopper && s.shopper.by !== uid && s.members.find(m => m.id === s.shopper.by)?.name
    if (cart.length && !miss.length) add('Preso tutto? Segna il totale dello scontrino!', 'close', shopFold(cart[0].cat))
    if (cart.length && s.cards?.length) add(s.cards.length === 1 ? `Alla cassa ricordati la carta ${s.cards[0].name}` : 'Alla cassa ricordati la carta fedeltà!', s.cards.length === 1 ? 'card' : null, s.cards[0].id)
    if (who && miss.length) add(`${who} fa la spesa: manca qualcosa?`)
    if (pharm.length) add(pharm.length === 1 ? `In farmacia: ${pharm[0].name}` : `In farmacia ci sono ${pharm.length} cose da prendere`)
    if (miss.length) add(miss.length === 1 ? `Manca solo: ${miss[0].name}` : `Mancano ${miss.length} cose da comprare`)
    for (const [m] of low.filter(([m]) => !listed(m)).slice(0, 1)) add(`Sta finendo ${m.name}${edit ? ': mettila in lista!' : ''}`, 'medicine')
    if (!miss.length && !cart.length) add('Lista vuota. E i miei croccantini?')
  }
  if (page === 'famiglia') {
    for (const x of agendaOf(s.events, today, addDays(today, 7)).filter(x => x.day > today || !x.e.time || x.e.time >= hm).slice(0, 2)) add(`${dayLabel(x.day, today)}${x.e.time ? ` alle ${x.e.time}` : ''}: ${evTitle(x.e)}${x.e.who && !sameItem(x.e.who, me) ? ` per ${x.e.who}` : ''}`, 'event', { id: x.e.id, date: x.date })
    for (const x of notesDue(s.notes, today).filter(x => !x.log && noteMine(x.n, uid)).slice(0, 2)) add(`Da ricordare: ${noteName(x.n)}`, 'note', x.n.id)
    if (edit && s.health?.length === 0) add('Compilate le schede salute: servono in emergenza', 'editSalute', 'm:' + uid)
    for (const m of s.members) {
      const n = open.filter(d => needsAck(d, m.id, today)).length
      if (n) add(m.id === uid ? `Hai ${n === 1 ? 'un avviso' : n + ' avvisi'} da leggere` : `${m.name} deve leggere ${n === 1 ? 'un avviso' : n + ' avvisi'}`, m.id === uid ? 'oggi' : null)
    }
    if (s.members.length === 1) add(edit ? 'Aggiungi chi vive con te!' : 'Siamo in due: tu e io!', edit ? 'invite' : null)
    else add(`Siete in ${s.members.length}, più io che faccio la guardia!`)
  }
  // In fondo, la cosa urgente di un'altra pagina
  if (page !== 'medicine' && late.length) add(late.length === 1 ? `Non è segnata: ${late[0].med.name} delle ${late[0].time}` : `${late.length} medicine di oggi non sono segnate`, 'medicine')
  if (page !== 'scadenze' && over.length) add(`Da pagare: ${over[0].title}, è in ritardo`, 'scadenze')
  return out
}

// ---- Blocco note ----
// Prima quelle in evidenza, poi le più recenti
export const sortNotes = (l = []) => [...l].sort((a, b) => !!b.pin - !!a.pin || b.at - a.at)
// Nell'anteprima vengono prima le voci ancora da fare
export const noteItems = n => [...n.items].sort((a, b) => !!n.done?.[a.id] - !!n.done?.[b.id])
// ---- Promemoria delle note ----
// `rem`: gli stessi campi degli orari di una medicina (from, to, days, times, notify); `once`: un giorno solo. `dopo`: nel primo giorno valgono solo gli orari successivi.
// `fatto`: le volte già confermate, da chiunque in famiglia: { '2026-12-19_0800': { by, at } }
export const noteName = n => n.title || (n.list ? n.items[0]?.text : n.text?.split('\n')[0]) || 'Nota'
export const notesFor = (notes = [], day) => notes.filter(n => n.rem && medActive(n.rem, day))
  .flatMap(n => n.rem.times.map(time => { const key = `${day}_${time.replace(':', '')}`; return { n, day, time, key, id: `${n.id}_${key}`, log: n.fatto?.[key] || null } }))
  .filter(x => !(x.n.rem.dopo && day === x.n.rem.from && x.time <= x.n.rem.dopo))
  .sort((a, b) => a.time.localeCompare(b.time) || noteName(a.n).localeCompare(noteName(b.n)))
// Quelle di oggi, più quelle di un giorno solo rimaste indietro nell'ultima settimana
export const notesDue = (notes = [], today) => [...[7, 6, 5, 4, 3, 2, 1].flatMap(i => notesFor(notes.filter(n => n.rem?.once), addDays(today, -i)).filter(x => !x.log)), ...notesFor(notes, today)]
// Le note sono personali: il promemoria riguarda solo chi l'ha scritta. Le vecchie note senza autore usano ancora l'elenco "notify".
export const noteMine = (n, uid) => n.by ? n.by === uid : (!n.rem?.notify?.length || n.rem.notify.includes(uid))
// Le conferme più vecchie di dieci giorni si buttano, così la nota non cresce per sempre
export const noteDoneOps = (n, { day, time }, uid, on = true, at = Date.now()) => {
  const key = `${day}_${time.replace(':', '')}`, old = addDays(day, -10), data = { ['fatto.' + key]: on ? { by: uid, at } : null }
  for (const k of Object.keys(n.fatto || {})) if (n.fatto[k] && k.slice(0, 10) < old) data['fatto.' + k] = null
  return [{ op: 'patch', col: 'notes', id: n.id, data }]
}
export const noteWhen = (n, today) => { const r = n.rem; if (!r) return ''
  return `${r.once ? dayLabel(r.from, today) : r.days?.length ? [1, 2, 3, 4, 5, 6, 0].filter(d => r.days.includes(d)).map(d => DAYS[d]).join(', ') : 'Ogni giorno'}, ${r.times.join(' e ')}` }
// Conferma arrivata dalla notifica: vale per una medicina o per una nota, e una volta sola
export const confirmOps = (s, x, uid, at) => {
  if (x.med?.startsWith('nota:')) { const n = s.notes?.find(n => 'nota:' + n.id === x.med); return n && !n.fatto?.[`${x.day}_${x.time.replace(':', '')}`] ? noteDoneOps(n, x, uid, true, at) : null }
  const m = s.meds.find(m => m.id === x.med); return m && !s.medlog.some(l => l.id === x.id) ? takeOps(m, x, uid, at) : null
}
export const noteText = n => [n.title, n.list ? n.items.map(i => `${n.done?.[i.id] ? '✓' : '-'} ${i.text}`).join('\n') : n.text].filter(Boolean).join('\n')
// Ogni riga è una voce; le righe rimaste uguali tengono la loro spunta
export function linesToItems(text, old = [], newId) {
  const left = [...old]
  return text.split('\n').map(x => x.replace(/^\s*[-•*]\s+/, '').trim()).filter(Boolean).map(text => { const i = left.findIndex(o => o.text === text); return i < 0 ? { id: newId(), text } : left.splice(i, 1)[0] })
}

// ---- Lista costi ----
// Ogni tabella corrisponde a una categoria del registro. Ogni famiglia la cambia (family.usualCosts)
export const COST_KIND = { 'Bollette e tasse': 'casa', Casa: 'casa', 'Mobili e tecnologia': 'casa', 'Riparazioni e lavori': 'casa', 'Aiuto in casa': 'casa', 'Giardino e balcone': 'casa', Supermercato: 'spesa', 'Spese mediche': 'salute', Animali: 'animali', 'Cura persona': 'persona', 'Auto e trasporti': 'extra', 'Figli e scuola': 'extra', Abbonamenti: 'extra', 'Svago e sport': 'extra', 'Viaggi e vacanze': 'extra', 'Abbigliamento e regali': 'extra', 'Feste e cerimonie': 'extra', 'Pratiche e professionisti': 'extra', 'Altri costi': 'extra' }
export const COST_CATS = Object.keys(COST_KIND), BILLS = 'Bollette e tasse'
export const COST_EMOJI = { 'Si ripetono': '🔁', 'Bollette e tasse': '💡', Casa: '🏠', 'Mobili e tecnologia': '🛋️', 'Riparazioni e lavori': '🔧', 'Aiuto in casa': '🤝', 'Giardino e balcone': '🌱', Supermercato: '🛒', 'Spese mediche': '🩺', Animali: '🐶', 'Cura persona': '💇', 'Auto e trasporti': '🚗', 'Figli e scuola': '🎒', Abbonamenti: '📺', 'Svago e sport': '🍿', 'Viaggi e vacanze': '✈️', 'Abbigliamento e regali': '👕', 'Feste e cerimonie': '🎂', 'Pratiche e professionisti': '📁', 'Altri costi': '💶' }
const COST_NAME = new Map(COSTI.map(x => [x.name.toLowerCase(), x])), COST_WORDS = [
  ['Bollette e tasse', /bollett|\btass[ae]\b|affitto|mutuo|condomin|\brata\b/i], ['Animali', /animal/i], ['Viaggi e vacanze', /viaggi|vacanz|hotel|aereo|traghett|crocier|campegg/i], ['Feste e cerimonie', /complean|matrimon|battesim|comunion|cresima|festa|natale/i], ['Abbonamenti', /abbonament/i],
  ['Pratiche e professionisti', /avvocat|notaio|commercialist|document|passaport|certificat|geometra/i], ['Aiuto in casa', /badante|colf|baby.?sitter|pulizie/i], ['Giardino e balcone', /giardin|piant[ae]|terricc/i], ['Mobili e tecnologia', /mobil[ei]|divan|materass|lavatric|frigo|television|televisor|telefon|computer|tablet|stampant/i],
  ['Auto e trasporti', /\bauto\b|moto\b|meccanic|gomm[ea]|carrozz|parchegg|pedagg|autostrad|multa|treno|autobus|taxi|benzina|gasolio|bici/i], ['Figli e scuola', /scuol|scolastic|asilo|mensa|universit|giocattol|quadern|zaino/i],
  ['Svago e sport', /ristorant|pizzer|\bbar\b|cinema|teatr|concert|palestr|piscin|viaggi|vacanz|hotel|museo|sport|gioc/i], ['Abbigliamento e regali', /abbigliam|vestit|scarp|regal|complean|matrimon|gioiell|bors[ae]/i], ['Riparazioni e lavori', /ripar|idraul|elettricist|murator|imbian|fabbro|tecnic|falegnam/i],
]
export const startCosts = COSTI.map(({ name, cat }) => ({ name, cat }))
export const usualCostsOf = family => family?.usualCosts || startCosts
export const guessCostCat = n => {
  const same = COST_NAME.get(norm(n)); if (same) return same.cat
  const w = COST_WORDS.find(([, re]) => re.test(n)); if (w) return w[0]
  return KIND_WORDS.some(([, re]) => re.test(n)) ? COST_CATS.find(k => COST_KIND[k] === guessKind(n)) : 'Altri costi'
}
// La categoria di una spesa la decide l'app: serve al grafico e alle spese mediche. `from`: la voce toccata nella lista costi
export const autoKind = (name, from) => from?.cat && sameItem(name, from.name || '') ? from.cat : COST_KIND[guessCostCat(name)]
export const costEmoji = (n, cat) => COST_NAME.get(norm(n))?.pic || COST_EMOJI[cat] || COST_EMOJI[guessCostCat(n)]

// ---- Lista medicine ----
// Voci da farmacia per nome comune, senza marche né dosi. Come la lista prodotti, ogni famiglia la cambia (family.usualMeds)
export const MED_CATS = ['Dolore e febbre', 'Raffreddore e tosse', 'Stomaco e intestino', 'Allergie e occhi', 'Naso e orecchie', 'Bocca e denti', 'Ferite e pelle', 'Muscoli e articolazioni', 'Gambe e circolazione', 'Sonno e relax', 'Vitamine e integratori', 'Donna e intimo', 'Bambini', 'Anziani e assistenza', 'Strumenti', 'Con ricetta', 'Altre medicine']
export const MED_EMOJI = { 'Dolore e febbre': '🤒', 'Raffreddore e tosse': '🤧', 'Stomaco e intestino': '🍵', 'Allergie e occhi': '🌼', 'Naso e orecchie': '👂', 'Bocca e denti': '🦷', 'Ferite e pelle': '🩹', 'Muscoli e articolazioni': '💪', 'Gambe e circolazione': '🦵', 'Sonno e relax': '🌙', 'Vitamine e integratori': '🍊', 'Donna e intimo': '🌸', Bambini: '👶', 'Anziani e assistenza': '🛏️', Strumenti: '🌡️', 'Con ricetta': '📋', 'Altre medicine': '💊' }
export const MED_START = MEDICINE.map(({ name, cat }) => ({ name, cat })), MED_NAME = new Map(MEDICINE.map(x => [x.name.toLowerCase(), x])), medKnown = n => MED_NAME.get(norm(n || ''))
export const startMeds = MED_START
// I farmaci inseriti: solo quelli che la famiglia ha inserito (all'inizio la lista è vuota)
export const usualMedsOf = family => (family?.usualMeds || []).filter(x => x.mine || !MED_NAME.has(x.name.toLowerCase().trim()))
const MED_WORDS = [
  ['Bambini', /bimb|bambin|neonat|ciucc|coliche/i], ['Con ricetta', /ricetta|antibiotic|insulin|colesterol|tiroid|diabet|prostata|asma\b|anticoagul|diuretic|pillola|compresse? pression/i], ['Anziani e assistenza', /pannolon|travers|incontinen/i],
  ['Bocca e denti', /dent[ei]|dentier|gengiv|afte|herpes|collutor/i], ['Naso e orecchie', /orecch|cerume/i], ['Sonno e relax', /melatonin|valerian|dormire|sonno|rilass/i], ['Muscoli e articolazioni', /ginocchier|caviglier|polsier|tutore|solette|muscol/i], ['Gambe e circolazione', /gambe|circolazion|varic|calze/i], ['Donna e intimo', /gravidanz|intim|vaginal|cistite|menopaus|preservativ/i],
  ['Strumenti', /termometr|misura|siring|mascherin|aerosol|strisce|aghi|guant|saturimetr|ghiaccio/i], ['Vitamine e integratori', /vitamin|magnesi|potassio|integrator|ferro|omega|melatonin|propoli|calcio/i],
  ['Stomaco e intestino', /acido|ferment|diarr|lassativ|nausea|digest|reidrat|gastr|supposte di glicerina|carbone/i], ['Raffreddore e tosse', /naso|nasal|tosse|gola|fisiologic|raffredd|sciropp|fazzolett|balsamic/i],
  ['Allergie e occhi', /allerg|stamin|collir|lacrim|occhi/i], ['Ferite e pelle', /cerott|disinfett|garz|scottatur|puntur|crema|pomata|bend|ossigenata|solare|pelle/i], ['Dolore e febbre', /paracetamol|ibuprofen|febbre|dolor|mal di|antidolor|aspirin|acetilsalic/i],
]
export const guessMedCat = n => medKnown(n)?.cat || (/dolor|riscaldant/i.test(n) ? 'Dolore e febbre' : MED_WORDS.find(([, re]) => re.test(n))?.[0] || 'Altre medicine')
const MED_PICS = [[/termometr|febbre/i, '🌡️'], [/riscaldant/i, '🔥'], [/pomata|crema/i, '🧴'], [/spray|soluzione|disinfett|collir|lacrim/i, '💧'], [/sciropp/i, '🥄'], [/gola|caramell/i, '🍬'], [/fazzolett/i, '🤧'], [/ferment/i, '🦠'], [/cerott|garz|bend/i, '🩹'], [/vitamina c/i, '🍊'], [/vitamina d/i, '☀️'], [/siring/i, '💉'], [/mascherin/i, '😷'], [/pressione/i, '🩺'], [/sali/i, '🧂'], [/stamin|allerg/i, '🌼'], [/acido|antidiarr|lassativ/i, '🍵']]
export const medEmoji = n => medKnown(n)?.pic || MED_PICS.find(([re]) => re.test(n))?.[1] || '💊'
