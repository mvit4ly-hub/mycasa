// Regole di agenda di famiglia e limite di spesa. Usate attraverso logic.js.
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

// ---- Limite di spesa del mese ----
export function limitInfo(s, month) {
  const limit = s.family?.limit
  if (!(limit > 0)) return null
  const total = monthSpend(s, month).total, left = Math.round((limit - total) * 100) / 100
  const due = Math.round(s.deadlines.filter(d => !d.done && d.due.slice(0, 7) <= month && d.amount).reduce((n, d) => n + d.amount, 0) * 100) / 100
  return { limit, total, left, due, pct: total / limit, state: left < 0 ? 'over' : total >= limit * .8 ? 'near' : 'ok' }
}

// ---- Avvisi sul telefono ----
export function planAgenda({ events = [] }, uid, now) {
  const today = ymd(now), out = []
  for (const { e, date } of agendaOf(events, today, addDays(today, 60))) {
    if (e.notify?.length && !e.notify.includes(uid)) continue
    const at = remindAt(e, date); if (!at) continue
    const n = daysBetween(ymd(at), date), when = n === 0 ? (e.time ? `Alle ${e.time}` : 'Oggi') : `${n === 1 ? 'Domani' : cap(fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' }))}${e.time ? ` alle ${e.time}` : ''}`
    out.push({ key: `e_${e.id}_${date}`, at, title: evTitle(e), body: [when, e.who && !sameWho(e.who, e.title) && `per ${e.who}`, e.place].filter(Boolean).join(', '), kind: 'agenda', ref: e.id })
  }
  return out.filter(n => n.at > now).sort((a, b) => a.at - b.at).slice(0, 80)
}
