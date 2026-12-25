// Versione semplice, per chi vuole poche cose e grandi: medicine di oggi, numeri di casa e soccorso.
import { useState, useRef, useEffect } from 'preact/hooks'
import { Icon, Avatar, Confirm } from './ui.jsx'
import * as L from './logic.js'
import { callNow, useCallPermission } from './calls.js'

const at = ms => new Date(ms).toTimeString().slice(0, 5)
function Dose({ c, x, toggle }) {
  const st = L.doseState(x, c.hm)
  return <li class={'sd ' + st}>
    <div class="sd-t"><Icon n={st === 'ok' ? 'check' : 'pill'} s={34} /><b>{x.time}</b></div>
    <strong>{x.med.name}</strong>{x.med.dose && <span class="sd-d">{x.med.dose}</span>}{x.med.note && <span class="sd-n">{x.med.note}</span>}
    {st === 'ok' ? <><p class="sd-ok">Presa alle {at(x.log.at)}</p><Confirm class="s-no" text="Ho sbagliato, non l’ho presa" sure="Tocca ancora per confermare" onYes={() => toggle(x)} /></>
      : st === 'dopo' ? <p class="sd-w">È per più tardi</p>
      : <>{st === 'late' && <p class="sd-l">Era alle {x.time} e non è segnata. Se non ricordi se l’hai presa, chiama un familiare prima di prenderla.</p>}<button class="s-go" onClick={() => toggle(x)}><Icon n="check" s={34} />L’ho presa</button></>}
  </li>
}
// Si esce tenendo premuto, così non capita per sbaglio
function Exit({ onExit }) {
  const [on, set] = useState(false), t = useRef()
  const stop = () => { clearTimeout(t.current); set(false) }, start = () => { set(true); t.current = setTimeout(() => { set(false); onExit() }, 3000) }
  useEffect(() => stop, [])
  return <button class={'s-exit' + (on ? ' on' : '')} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={e => e.preventDefault()} onKeyDown={e => e.key === 'Enter' && !e.repeat && !on && start()} onKeyUp={stop}><i />Esci dalla versione per anziani: tieni premuto 3 secondi</button>
}
export function Simple({ c, toggle }) {
  const doses = L.myDoses(L.dosesFor(c.s.meds, c.s.medlog, c.today), c.s.members, c.me), left = doses.filter(x => !x.log).length
  const people = c.s.members.filter(m => m.id !== c.uid && m.phone), nums = c.s.family.numbers || [], day = L.fmtDate(c.today, { weekday: 'long', day: 'numeric', month: 'long' })
  const plans = L.agendaOf(L.myEvents(c.s.events, c.me), c.today, L.addDays(c.today, 7)).slice(0, 5)
  const h = L.healthPeople(c.s).find(p => p.m?.id === c.uid)?.h
  const pins = L.sortNotes(c.s.notes).filter(n => n.pin)
  const todo = L.notesDue(c.s.notes, c.today).filter(x => L.noteMine(x.n, c.uid))
  const permit = useCallPermission()
  const Call = ({ m }) => <a class="s-call" href={L.tel(m.phone)} onClick={callNow(m.phone)} aria-label={`Chiama ${m.name}`}><Avatar m={m} /><span>{m.name}</span><Icon n="phone" s={30} /></a>
  return <main class="simple">
    <header class="s-head"><b>{c.hm}</b><span>{day[0].toUpperCase() + day.slice(1)}</span></header>
    {c.notice?.()}
    <section><h2>Le mie medicine</h2>
      <p class="s-sum">{!doses.length ? 'Oggi niente medicine.' : !left ? 'Per oggi le hai prese tutte.' : left === 1 ? 'Oggi te ne manca 1.' : `Oggi te ne mancano ${left}.`}</p>
      {doses.length > 0 && <ul>{[...doses].sort((a, b) => !!a.log - !!b.log || a.time.localeCompare(b.time)).map(x => <Dose key={x.id} c={c} x={x} toggle={toggle} />)}</ul>}</section>
    {todo.length > 0 && <section><h2>Da ricordare</h2><ul>{[...todo].sort((a, b) => !!a.log - !!b.log).map(x => <li key={x.id} class={'sd ' + (x.log ? 'ok' : '')}><div class="sd-t"><Icon n={x.log ? 'check' : 'note'} s={34} /><b>{x.time}</b></div>
      <strong>{L.noteName(x.n)}</strong>{x.day < c.today && <span class="sd-d">Era per {L.dayLabel(x.day, c.today).toLowerCase()}</span>}{x.n.title && !x.n.list && x.n.text && <span class="sd-n s-nota">{x.n.text}</span>}
      {x.log ? <><p class="sd-ok">Fatto alle {at(x.log.at)}</p><Confirm class="s-no" text="Ho sbagliato, non è fatto" sure="Tocca ancora per confermare" onYes={() => c.write(L.noteDoneOps(x.n, x, c.uid, false), 'Conferma tolta')} /></>
        : <button class="s-go" onClick={() => c.write(L.noteDoneOps(x.n, x, c.uid), `${L.noteName(x.n)}: fatto`)}><Icon n="check" s={34} />Fatto</button>}</li>)}</ul></section>}
    {plans.length > 0 && <section><h2>In programma</h2><ul>{plans.map(x => <li key={x.e.id + x.date} class="sd"><div class="sd-t"><Icon n={L.evKind(x.e)[1]} s={34} /><b class="sd-g">{L.evWhen(x, c.today)}</b></div>
      <strong>{L.evTitle(x.e)}</strong>{x.e.time && <span class="sd-d">Alle {x.e.time}</span>}{x.e.place && <span class="sd-d">{x.e.place}</span>}{x.e.note && <span class="sd-n">{x.e.note}</span>}</li>)}</ul></section>}
    {pins.length > 0 && <section><h2>Note di casa</h2><ul>{pins.map(n => <li key={n.id} class="sd">{n.title && <strong>{n.title}</strong>}<span class="sd-n s-nota">{n.list ? n.items.filter(i => !n.done?.[i.id]).map(i => i.text).join('\n') || 'Tutto fatto' : n.text}</span></li>)}</ul></section>}
    <section><h2>Chiama</h2>{permit && people.length + nums.length > 0 && <div class="notice"><p><strong>Chiamare con un tocco</strong>Serve il permesso di Android, una volta sola.</p><button class="btn" onClick={permit}>Permetti</button></div>}{people.length + nums.length ? <div class="s-calls">{people.map(m => <Call key={m.id} m={m} />)}{nums.map(m => <Call key={m.id} m={m} />)}</div> : <p class="s-sum">Qui compaiono i numeri dei familiari. Si scrivono nella versione completa, pagina Famiglia.</p>}</section>
    {L.filled(h) && <section><h2>La mia salute</h2><ul><li class="sd"><dl class="s-sal"><dt>Allergie</dt><dd class={h.allergies ? 'si' : ''}>{L.allergyText(h)}</dd><dt>Gruppo sanguigno</dt><dd>{h.blood || 'Non indicato'}</dd>{h.conditions && <><dt>Malattie e interventi</dt><dd>{h.conditions}</dd></>}</dl></li></ul>
      {h.doctorPhone && !nums.some(n => L.cleanPhone(n.phone) === L.cleanPhone(h.doctorPhone)) && <div class="s-calls"><Call m={{ id: 'medico', name: h.doctor || 'Medico', phone: h.doctorPhone }} /></div>}</section>}
    <section class="s-sos"><h2>Soccorso</h2><a href="tel:112"><b>112</b><span>Emergenza</span><Icon n="phone" s={34} /></a><a href="tel:118"><b>118</b><span>Ambulanza</span><Icon n="phone" s={34} /></a></section>
    <Exit onExit={() => c.write([{ op: 'patch', col: 'members', id: c.uid, data: { simple: false } }], 'Sei uscito dalla versione per anziani')} />
  </main>
}
