// Regole della prima pagina: le cose di oggi in un elenco solo, la settimana e gli ultimi mesi. Usate attraverso logic.js.
import { addDays, daysBetween, dosesFor, euro, isService, monthSpend, needsAck, stockInfo, thingInfo, notesDue, notesFor, noteName, typeOf, whenLabel, ymd } from './logic.js'
import { agendaOf, choreWhen, choresToday, doneToday, evKind, evTitle, turnOf } from './agenda.js'

// Prima quello che è in ritardo, poi secondo l'ora, poi senza ora; in fondo il già fatto
export function dayBoard(s, uid, today, hm) {
  const out = [], name = id => id === uid ? 'te' : s.members.find(m => m.id === id)?.name || ''
  for (const d of s.deadlines) if (!d.done && (d.due <= today || needsAck(d, uid, today)))
    out.push({ k: 'scad', id: d.id, title: d.title, sub: [whenLabel(d.due, today), d.amount != null && euro(d.amount)].filter(Boolean).join(', '), icon: typeOf(d).icon, late: d.due < today, rank: d.due < today ? 0 : d.due === today || needsAck(d, uid, today) ? 1 : 4, ack: needsAck(d, uid, today), x: d })
  for (const x of dosesFor(s.meds, s.medlog, today)) { const late = !x.log && x.time < hm
    out.push({ k: 'dose', id: x.id, time: x.time, title: x.med.name, sub: [x.med.who && `per ${x.med.who}`, x.med.dose].filter(Boolean).join(', '), icon: 'pill', done: !!x.log, late, rank: late ? 1 : 2, x }) }
  for (const x of agendaOf(s.events, today, today)) { const past = !!x.e.time && x.e.time < hm
    out.push({ k: 'evento', id: x.e.id, time: x.e.time || '', title: evTitle(x.e), sub: [x.e.who && `per ${x.e.who}`, x.e.place].filter(Boolean).join(', '), icon: evKind(x.e)[1], past, rank: past ? 8 : x.e.time ? 2 : 3, x }) }
  for (const ch of choresToday(s.chores, today)) { const l = doneToday(ch, today), t = turnOf(ch, s.members), late = !l && ch.due < today
    out.push({ k: 'faccenda', id: ch.id, time: ch.time || '', title: ch.name, sub: l ? `fatta da ${name(l.by)}` : [late && choreWhen(ch, today), t && `tocca a ${name(t)}`].filter(Boolean).join(', '), icon: 'broom', done: !!l, late, rank: ch.time ? 2 : 3, x: ch }) }
  for (const x of notesDue(s.notes, today)) { const late = !x.log && (x.day < today || x.time < hm)
    out.push({ k: 'nota', id: x.id, time: x.day === today ? x.time : '', title: noteName(x.n), sub: x.log ? `fatta da ${name(x.log.by)}` : x.day < today ? `${whenLabel(x.day, today).replace('Scaduta', 'Era per')}, ${x.time}` : 'nota', icon: 'note', done: !!x.log, late, rank: late ? 1 : 2, x }) }
  for (const m of s.meds) { const st = stockInfo(m, s.medlog, today); if (st?.isLow) out.push({ k: 'scorta', id: m.id, title: m.name, sub: st.text, icon: 'box', late: st.days < 1, rank: 6, x: m }) }
  for (const t of s.things) if (thingInfo(t, s.thinglog, today).soon) out.push({ k: 'cosa', id: t.id, title: t.name, sub: isService(t) ? 'È quasi ora' : 'Sta per finire', icon: t.icon || 'box', rank: 7, x: t })
  out.sort((a, b) => !!a.done - !!b.done || a.rank - b.rank || (a.time || '99').localeCompare(b.time || '99') || a.title.localeCompare(b.title))
  const todo = out.filter(x => x.k === 'dose' || x.k === 'faccenda' || x.k === 'nota')
  return { items: out, done: todo.filter(x => x.done).length, total: todo.length }
}
// I prossimi sette giorni: impegni, scadenze e faccende di ciascuno
export const weekBoard = (s, today) => [...Array(7)].map((_, i) => {
  const day = addDays(today, i), dead = s.deadlines.filter(d => !d.done && d.due === day), ch = s.chores.filter(x => x.due === day)
  // Un impegno di più giorni vale per tutti i suoi giorni
  const ev = agendaOf(s.events, addDays(day, -60), day).filter(x => x.day === day || (!x.e.repeat && x.e.to && x.e.to >= day))
  return { day, items: [...ev.map(x => ({ k: 'evento', id: x.e.id, title: evTitle(x.e), sub: [x.e.time, x.e.who && `per ${x.e.who}`].filter(Boolean).join(', '), icon: evKind(x.e)[1], date: x.date })),
    ...dead.map(d => ({ k: 'scad', id: d.id, title: d.title, sub: d.amount != null ? euro(d.amount) : 'Scadenza', icon: typeOf(d).icon })), ...ch.map(x => ({ k: 'faccenda', id: x.id, title: x.name, sub: x.time || 'Faccenda', icon: 'broom' })), ...notesFor(s.notes, day).filter(x => !x.log).map(x => ({ k: 'nota', id: x.id, title: noteName(x.n), sub: `Nota, ${x.time}`, icon: 'note', x }))] }
})
// Quanto si è speso negli ultimi `n` mesi, dal più vecchio
export const lastMonths = (s, today, n = 6) => { const [y, m] = today.split('-').map(Number); return [...Array(n)].map((_, i) => { const key = ymd(new Date(y, m - n + i, 1)).slice(0, 7); return { key, total: monthSpend(s, key).total } }) }
// Posizione sull'arco della giornata: dalle 6 a mezzanotte, da 0 a 1
export const dayPart = hm => { const [h, m] = hm.split(':').map(Number); return Math.max(0, Math.min(1, (h + m / 60 - 6) / 18)) }
