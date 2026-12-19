// Regole di agenda di famiglia, faccende di casa e limite di spesa. Usate attraverso logic.js.
import { ymd, toDate, addDays, addMonths, daysBetween, fmtDate, sameWho, monthSpend, typeOf } from './logic.js'

// ---- Agenda ----
// Tipo: etichetta, icona, esempio per il campo "Cosa"
export const EVENTS = {
  impegno: ['Impegno', 'cal', 'Cena dai nonni'],
  compleanno: ['Compleanno', 'cake', 'Sara'],
  visita: ['Visita medica', 'steth', 'Dentista'],
  scuola: ['Scuola', 'school', 'Recita, colloqui'],
  sport: ['Sport', 'ball', 'Allenamento'],
  viaggio: ['Viaggio', 'plane', 'Weekend al mare'],
}
// Il tipo non si sceglie: lo capisce l'app da quello che c'è scritto. Serve per il disegno, per gli anni dei compleanni e per le schede salute
const EV_WORDS = [
  ['compleanno', /^(il )?complean/i], ['visita', /visit[ae]\b(?! (a|ai|al|alla|dai|guidata))|dottor|medic[oi]\b|dentist|oculist|pediatr|cardiolog|dermatolog|ginecolog|ortoped|fisioterap|psicolog|analisi|esami? del sangue|prelievo|ecograf|radiograf|risonanza|vaccin|ospedal|controllo medico|terapia/i],
  ['scuola', /scuol|colloqui|recita|gita|lezion|compit|verific|interrogaz|\basilo|maestr|professor|universit|\besame\b/i], ['sport', /allenament|partita|palestr|calci|calcett|piscin|nuoto|tennis|padel|danza|basket|pallavol|volley|judo|karate|corsa|\bgara\b|torneo|yoga|ginnastic/i],
  ['viaggio', /viaggi|vacanz|weekend|week-end|\bvolo\b|aereo|partenza|\btreno\b|hotel|\bmare\b|montagna|crocier|campegg/i],
]
export const guessEvent = title => EV_WORDS.find(([, re]) => re.test(title.trim()))?.[0] || 'impegno'
export const evKind = e => EVENTS[e.kind] || EVENTS.impegno
export const EV_REPEAT = { '': 'Non si ripete', w: 'Ogni settimana', w2: 'Ogni 2 settimane', m: 'Ogni mese', y: 'Ogni anno' }
// Minuti di anticipo. Senza orario l'impegno conta dalle 9 del mattino
export const EV_REMIND = { '-1': 'Nessun avviso', 0: 'All’ora dell’impegno', 30: '30 minuti prima', 60: '1 ora prima', 120: '2 ore prima', 1440: 'Il giorno prima', 2880: '2 giorni prima', 10080: 'Una settimana prima' }
export const remindOptions = timed => timed ? EV_REMIND : { '-1': 'Nessun avviso', 0: 'La mattina stessa, alle 9', 1440: 'Il giorno prima, alle 9', 2880: '2 giorni prima, alle 9', 10080: 'Una settimana prima, alle 9' }
export const evTitle = e => e.kind === 'compleanno' && !/complean/i.test(e.title) ? `Compleanno di ${e.title}` : e.title
export const evAge = (e, date) => e.kind === 'compleanno' && e.born ? +date.slice(0, 4) - e.born : 0

// Giorni d'inizio che cadono tra `from` e `to`. Se non si ripete, `e.to` è l'ultimo giorno; se si ripete, è quando smette
export function occurrences(e, from, to) {
  if (!e.repeat) return e.date <= to && (e.to || e.date) >= from ? [e.date] : []
  const out = [], end = e.to && e.to < to ? e.to : to, days = { w: 7, w2: 14 }[e.repeat], months = { m: 1, y: 12 }[e.repeat]
  let n = 0
  if (from > e.date) n = days ? Math.ceil(daysBetween(e.date, from) / days) : Math.max(0, Math.floor(((+from.slice(0, 4) - +e.date.slice(0, 4)) * 12 + +from.slice(5, 7) - +e.date.slice(5, 7)) / months) - 1)
  for (let i = 0; i < 400; i++, n++) {
    const d = days ? addDays(e.date, n * days) : addMonths(e.date, n * months)
    if (d > end) break
    if (d >= from && !e.skip?.includes(d)) out.push(d)
  }
  return out
}
// Impegni in ordine. `day`: il giorno sotto cui si mostra (per un viaggio già iniziato, il primo del periodo)
export const agendaOf = (events = [], from, to) => events.flatMap(e => occurrences(e, from, to).map(date => ({ e, date, day: date < from ? from : date })))
  .sort((a, b) => a.day.localeCompare(b.day) || (a.e.time || '').localeCompare(b.e.time || '') || evTitle(a.e).localeCompare(evTitle(b.e)))
const cap = s => s[0].toUpperCase() + s.slice(1)
export const dayLabel = (d, today) => { const n = daysBetween(today, d); return n === 0 ? 'Oggi' : n === 1 ? 'Domani' : n === -1 ? 'Ieri' : cap(fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long', ...(Math.abs(n) > 300 ? { year: 'numeric' } : {}) })) }
export const evWhen = ({ e, date }, today) => !e.repeat && e.to > e.date ? (e.date <= today && e.to >= today ? `In corso, fino ${e.to === today ? 'a oggi' : `al ${fmtDate(e.to)}`}` : `Dal ${fmtDate(e.date)} al ${fmtDate(e.to)}`) : dayLabel(date, today)
// Chi usa la versione semplice vede i propri impegni e quelli di tutti
export const myEvents = (events = [], me) => events.filter(e => !e.who || sameWho(e.who, me.name))
export const remindAt = (e, date) => { const m = e.remind ?? 60, t = e.time || '09:00'; return m < 0 ? null : m >= 1440 ? toDate(addDays(date, -m / 1440), t) : new Date(toDate(date, t).getTime() - m * 6e4) }

// ---- Faccende ----
export const CHORES = [['Spazzatura', { mode: 'days', days: [1, 4] }], ['Lavatrice', { mode: '3' }], ['Piatti', { mode: '1' }], ['Piante', { mode: '3' }], ['Pulire il bagno', { mode: '7' }], ['Passare l’aspirapolvere', { mode: '4' }], ['Portare fuori il cane', { mode: '1' }], ['Cambiare le lenzuola', { mode: '14' }]]
// `every`: ogni quanti giorni da quando si è fatta; 0 = quando serve; con `days` valgono i giorni della settimana
export const CHORE_EVERY = { days: 'In giorni fissi', 1: 'Ogni giorno', 2: 'Ogni 2 giorni', 3: 'Ogni 3 giorni', 4: 'Ogni 4 giorni', 7: 'Ogni settimana', 14: 'Ogni 2 settimane', 30: 'Ogni mese', 90: 'Ogni 3 mesi', 0: 'Quando serve' }
export const choreIcon = n => /spazzat|immondiz|pattum|differenz|rifiut|plastica|umido|vetro/i.test(n) ? 'bin' : /lavatric|bucato|panni|stir|lenzuol|stend|vestit/i.test(n) ? 'shirt' : /piant|giardin|prato|innaff|annaff|fiori|orto/i.test(n) ? 'leaf' : /piatt|lavastov|cucin|tavol/i.test(n) ? 'dish' : /\bcan[ei]\b|\bgatt|lettier|croccant/i.test(n) ? 'paw' : /bagno|docci|vetri|finestr|pavim/i.test(n) ? 'drop' : /spesa/i.test(n) ? 'cart' : /letto|camer/i.test(n) ? 'home' : 'broom'
const weekday = (days, from) => { for (let i = 0; i < 7; i++) { const d = addDays(from, i); if (days.includes(toDate(d).getDay())) return d } return from }
export const firstDue = (ch, today) => ch.days?.length ? weekday(ch.days, today) : ch.every ? today : ''
// Nei giorni fissi si salta al prossimo giorno utile, altrimenti si conta da quando è stata fatta davvero
export const nextDue = (ch, day) => ch.days?.length ? weekday(ch.days, addDays(ch.due > day ? ch.due : day, 1)) : ch.every ? addDays(day, ch.every) : ''
// I turni seguono l'ordine dei familiari; chi non c'è più viene saltato
const inTurn = (ch, members) => members.filter(m => ch.turns?.includes(m.id)).map(m => m.id)
export const turnOf = (ch, members) => { const t = inTurn(ch, members); return t.includes(ch.turn) ? ch.turn : t[0] || '' }
export const nextTurn = (ch, members) => { const t = inTurn(ch, members); return t.length ? t[(t.indexOf(turnOf(ch, members)) + 1) % t.length] : '' }
export const doneToday = (ch, today) => ch.log?.[0]?.day === today && !(ch.due && ch.due <= today) ? ch.log[0] : null
const keep = ch => ({ due: ch.due || '', turn: ch.turn || '', log: ch.log || [] })
const put = (ch, data) => [{ op: 'patch', col: 'chores', id: ch.id, data }]
export const doChore = (ch, members, uid, today, now = Date.now()) => put(ch, { due: nextDue(ch, today), turn: nextTurn(ch, members), log: [{ by: uid, at: now, day: today, due: ch.due || '', turn: ch.turn || '' }, ...(ch.log || [])].slice(0, 40) })
export const undoChore = ch => put(ch, { due: ch.log[0].due, turn: ch.log[0].turn, log: ch.log.slice(1) })
export const backChore = ch => put(ch, keep(ch))
// Da fare oggi (o in ritardo) e già fatte oggi
export const choresToday = (chores = [], today) => chores.filter(x => (x.due && x.due <= today) || doneToday(x, today)).sort((a, b) => !!doneToday(a, today) - !!doneToday(b, today) || (a.due || '').localeCompare(b.due || '') || a.name.localeCompare(b.name))
export const choresFor = (chores = [], members, uid, today) => chores.filter(x => x.due && x.due <= today && [uid, ''].includes(turnOf(x, members)))
export const choreWhen = (ch, today) => { const n = ch.due ? daysBetween(today, ch.due) : null; return n == null ? 'Quando serve' : n === 0 ? 'Oggi' : n === 1 ? 'Domani' : n === -1 ? 'Da ieri' : n < 0 ? `In ritardo di ${-n} giorni` : n < 7 ? cap(fmtDate(ch.due, { weekday: 'long' })) : fmtDate(ch.due) }
export function choreWeek(chores = [], today) {
  const t = new Map(), from = addDays(today, -6)
  for (const ch of chores) for (const l of ch.log || []) if (l.day >= from && l.day <= today) t.set(l.by, (t.get(l.by) || 0) + 1)
  return [...t].sort((a, b) => b[1] - a[1])
}

// ---- Limite di spesa del mese ----
export function limitInfo(s, month) {
  const limit = s.family?.limit
  if (!(limit > 0)) return null
  const total = monthSpend(s, month).total, left = Math.round((limit - total) * 100) / 100
  const due = Math.round(s.deadlines.filter(d => !d.done && d.due.slice(0, 7) <= month && d.amount).reduce((n, d) => n + d.amount, 0) * 100) / 100
  return { limit, total, left, due, pct: total / limit, state: left < 0 ? 'over' : total >= limit * .8 ? 'near' : 'ok' }
}

// ---- Avvisi sul telefono ----
export function planAgenda({ events = [], chores = [], members = [] }, uid, now) {
  const today = ymd(now), out = []
  for (const { e, date } of agendaOf(events, today, addDays(today, 60))) {
    if (e.notify?.length && !e.notify.includes(uid)) continue
    const at = remindAt(e, date); if (!at) continue
    const n = daysBetween(ymd(at), date), when = n === 0 ? (e.time ? `Alle ${e.time}` : 'Oggi') : `${n === 1 ? 'Domani' : cap(fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' }))}${e.time ? ` alle ${e.time}` : ''}`
    out.push({ key: `e_${e.id}_${date}`, at, title: evTitle(e), body: [when, e.who && !sameWho(e.who, e.title) && `per ${e.who}`, e.place].filter(Boolean).join(', '), kind: 'agenda', ref: e.id })
  }
  for (const ch of chores) {
    const turn = turnOf(ch, members)
    if (!ch.due || !ch.time || (turn && turn !== uid)) continue
    out.push({ key: `c_${ch.id}_${ch.due}`, at: toDate(ch.due, ch.time), title: ch.name, body: turn ? 'Oggi tocca a te' : 'Da fare oggi', kind: 'agenda', ref: ch.id })
  }
  return out.filter(n => n.at > now).sort((a, b) => a.at - b.at).slice(0, 80)
}
