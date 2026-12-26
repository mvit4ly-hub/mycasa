// Agenda di famiglia e limite di spesa del mese.
import { useState, useEffect } from 'preact/hooks'
import { Icon, Ti, Avatar, Sheet, Field, Chips, Confirm } from './ui.jsx'
import { Fold, setFold } from './fold.jsx'
import { useKeep } from './hot.js'
import { newId, Who } from './app.jsx'
import * as L from './logic.js'

// ---------- Agenda ----------
const EventRow = ({ c, x }) => { const age = L.evAge(x.e, x.date)
  return <li><button class="main" onClick={() => c.open('event', { id: x.e.id, date: x.date })}><Ti n={L.evKind(x.e)[1]} /><span class="tx"><strong>{L.evTitle(x.e)}</strong>
    <span>{[L.evWhen(x, c.today), age > 0 && `compie ${age} ${age === 1 ? 'anno' : 'anni'}`, x.e.who && `per ${x.e.who}`, ['w', 'w2'].includes(x.e.repeat) && L.EV_REPEAT[x.e.repeat].toLowerCase()].filter(Boolean).join(', ')}</span>{x.e.place && <span>{x.e.place}</span>}</span>{x.e.time && <b>{x.e.time}</b>}</button></li> }
const Rows = ({ c, list }) => <ul class="rows">{list.map(x => <EventRow key={x.e.id + x.date} c={c} x={x} />)}</ul>

const Soon = ({ c }) => { const on = k => L.agendaOf(c.s.events, L.addDays(c.today, k), L.addDays(c.today, k)).length, n = on(0), t = n ? 0 : on(1); return n + t > 0 ? <span>{n ? `${n} oggi` : `${t} domani`}</span> : null }

// Il mese con i pallini colorati; toccando un giorno si vedono i suoi impegni
export function Agenda({ c }) {
  const { today } = c, [n, setN] = useState(0), [day, setDay] = useState(''), [y, m] = today.split('-').map(Number)
  const first = L.ymd(new Date(y, m - 1 + n, 1)), last = L.ymd(new Date(y, m + n, 0)), all = L.agendaOf(c.s.events, first, last), lead = (L.toDate(first).getDay() + 6) % 7
  const on = d => all.filter(x => x.day <= d && (x.day === d || (!x.e.repeat && x.e.to >= d)))
  const list = day ? on(day) : n === 0 ? L.agendaOf(c.s.events, today, L.addDays(today, 30)).filter((x, i, l) => l.findIndex(y => y.e.id === x.e.id) === i) : all, name = L.fmtDate(first, { month: 'long', year: 'numeric' })
  const move = k => { setN(n + k); setDay('') }
  return <Fold class="tint" id="agenda" stay head={<><Icon n="cal" />Agenda Familiare<Soon c={c} /></>}>
    <div class="sph cal-h"><button class="ico" aria-label="Mese precedente" disabled={n <= -12} onClick={() => move(-1)}><Icon n="prev" /></button><h3 aria-live="polite">{name[0].toUpperCase() + name.slice(1)}</h3><button class="ico" aria-label="Mese successivo" disabled={n >= 24} onClick={() => move(1)}><Icon n="next" /></button></div>
    <div class="cal">{['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((d, i) => <span key={i} aria-hidden="true">{d}</span>)}
      {[...Array(+last.slice(8))].map((_, i) => { const d = L.addDays(first, i), l = on(d)
        return <button key={d} style={i ? null : { gridColumnStart: lead + 1 }} class={d === today ? 'dt' : d < today ? 'old' : ''} aria-pressed={day === d} aria-label={`${L.fmtDate(d)}${l.length ? `, ${l.length === 1 ? '1 impegno' : l.length + ' impegni'}` : ''}`} onClick={() => setDay(day === d ? '' : d)}>{i + 1}<i>{l.slice(0, 3).map((x, j) => <b key={j} class={'i-' + L.evKind(x.e)[1]} />)}</i></button> })}</div>
    <h3 class="sub">{day ? L.dayLabel(day, today) : n === 0 ? 'Prossimi 30 giorni' : 'In questo mese'}</h3>
    {list.length ? <Rows c={c} list={list} /> : <p class="calm">Niente in programma.</p>}
    {c.can.edit && <div class="mb"><button class="btn" onClick={() => c.open('editEvent', day ? { date: day } : undefined)}><Icon n="plus" s={18} />{day ? `Aggiungi il ${L.fmtDate(day)}` : 'Aggiungi impegno'}</button></div>}
  </Fold>
}
export function EventSheet({ c, data }) {
  const e = c.s.events.find(x => x.id === data.id)
  useEffect(() => { if (!e) c.close() }, [!e])
  if (!e) return null
  const age = L.evAge(e, data.date), timed = L.remindOptions(!!e.time), back = [{ op: 'set', col: 'events', id: e.id, data: e }]
  return <Sheet title={L.evTitle(e)} onClose={c.close} foot={c.can.edit && <button class="btn prim" onClick={() => c.open('editEvent', e)}><Icon n="edit" s={18} />Modifica</button>}>
    <div class="fig">{e.time && <strong>{e.time}</strong>}<span>{L.evWhen({ e, date: data.date }, c.today)}{age > 0 ? `, compie ${age} ${age === 1 ? 'anno' : 'anni'}` : ''}</span></div>
    <dl><dt>Per chi</dt><dd>{e.who || 'Tutta la famiglia'}</dd>{e.place && <><dt>Dove</dt><dd>{e.place}</dd></>}
      {e.repeat && <><dt>Ripetizione</dt><dd>{L.EV_REPEAT[e.repeat]}{e.to ? `, fino al ${L.fmtDate(e.to, { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}</dd></>}<dt>Avviso</dt><dd>{timed[e.remind ?? 60]}</dd>{e.note && <><dt>Nota</dt><dd>{e.note}</dd></>}</dl>
    {c.can.edit && <>{e.repeat && e.kind !== 'compleanno' && <button class="btn wide sk" onClick={() => { c.close(); c.write([{ op: 'patch', col: 'events', id: e.id, data: { skip: [...(e.skip || []).filter(d => d >= L.addDays(c.today, -60)), data.date] } }], `Tolto solo ${L.dayLabel(data.date, c.today).toLowerCase()}`, back) }}>Salta solo questa volta</button>}
      <Confirm class="btn danger wide" text={e.repeat ? 'Elimina tutte le volte' : 'Elimina'} sure="Tocca ancora per eliminare" onYes={() => { c.close(); c.write([{ op: 'del', col: 'events', id: e.id }], `${L.evTitle(e)}: eliminato`, back) }} /></>}
  </Sheet>
}
export function EditEvent({ c, data }) {
  const old = data?.id ? data : null
  const [v, set] = useKeep(c.slot + '.impegno', () => old ? { ...old, to: old.to || '', born: old.born ? String(old.born) : '', remind: String(old.remind ?? 60) } : { kind: 'impegno', title: '', date: data?.date || '', to: '', time: '', who: '', place: '', note: '', born: '', repeat: '', remind: '60', notify: [] })
  const [err, setErr] = useState({}), up = p => { set({ ...v, ...p }); setErr({}) }
  // Un compleanno già salvato resta un compleanno; per gli altri decide il titolo
  const kind = old && (old.kind === 'compleanno' || old.title === v.title.trim()) ? old.kind : L.guessEvent(v.title), bd = kind === 'compleanno', opts = L.remindOptions(!!v.time && !bd), name = bd && !/complean/i.test(v.title) && old
  const avviso = opts[v.remind] ? v.remind : bd && !old ? '1440' : '0'
  const save = ev => {
    ev.preventDefault(); const bad = {}, born = v.born.trim()
    if (!v.title.trim()) bad.title = name ? 'Scrivi di chi è.' : 'Scrivi che impegno è.'
    if (!v.date) bad.date = 'Scegli il giorno.'
    if (v.to && v.date && v.to < v.date) bad.to = 'Viene prima dell’inizio.'
    if (bd && born && !(/^\d{4}$/.test(born) && +born > 1900 && +born <= +c.today.slice(0, 4))) bad.born = 'Scrivi l’anno così: 2015'
    setErr(bad); if (Object.keys(bad).length) return
    const time = bd ? '' : v.time, remind = +avviso
    const d = { kind, title: v.title.trim(), date: v.date, to: bd ? '' : v.to, time, who: bd ? '' : v.who.trim(), place: v.place.trim(), note: v.note.trim(), born: bd && born ? +born : null, repeat: bd ? 'y' : v.repeat, remind, notify: v.notify || [], skip: old && old.date === v.date && old.repeat === v.repeat && old.kind === kind ? old.skip || [] : [], by: old?.by || c.uid, at: old?.at || Date.now() }
    const id = old?.id || newId(); c.close()
    c.write([{ op: 'set', col: 'events', id, data: d }], old ? 'Impegno aggiornato' : `${L.evTitle(d)}: in agenda`, [old ? { op: 'set', col: 'events', id, data: old } : { op: 'del', col: 'events', id }])
  }
  return <Sheet title={old ? 'Modifica impegno' : 'Nuovo impegno'} onClose={c.close}><form onSubmit={save} noValidate>
    <Field label={name ? 'Di chi è' : 'Cosa'} error={err.title}>{id => <input id={id} placeholder="Dentista, compleanno di Sara" value={v.title} maxLength={60} onInput={e => up({ title: e.target.value })} />}</Field>
    <div class="two"><Field label="Giorno" error={err.date}>{id => <input id={id} type="date" value={v.date} onInput={e => up({ date: e.target.value })} />}</Field>
      {bd ? <Field label="Anno di nascita" error={err.born}>{id => <input id={id} inputMode="numeric" placeholder="Facoltativo" maxLength={4} value={v.born} onInput={e => up({ born: e.target.value })} />}</Field>
        : <Field label="Ora">{id => <input id={id} type="time" value={v.time} onInput={e => up({ time: e.target.value })} />}</Field>}</div>
    {bd && <p class="hint nx-h">Torna da solo ogni anno.</p>}
    {!bd && <><p class="hint nx-h">Senza ora vale per tutto il giorno.</p>
      <div class="two"><Field label="Si ripete">{id => <select id={id} value={v.repeat} onChange={e => up({ repeat: e.target.value })}>{Object.entries(L.EV_REPEAT).map(([k, x]) => <option key={k} value={k}>{x}</option>)}</select>}</Field>
        <Field label={v.repeat ? 'Smette il' : 'Ultimo giorno'} hint="Facoltativo" error={err.to}>{id => <input id={id} type="date" min={v.date} value={v.to} onInput={e => up({ to: e.target.value })} />}</Field></div>
      <Who c={c} value={v.who} onChange={who => up({ who })} /><p class="hint nx-h">Vuoto vuol dire tutta la famiglia.</p>
      <Field label="Dove">{id => <input id={id} placeholder="Facoltativo" value={v.place} maxLength={80} onInput={e => up({ place: e.target.value })} />}</Field></>}
    <Field label="Avviso sul telefono">{id => <select id={id} value={avviso} onChange={e => up({ remind: e.target.value })}>{Object.entries(opts).sort((a, b) => a[0] - b[0]).map(([k, x]) => <option key={k} value={k}>{x}</option>)}</select>}</Field>
    {c.s.members.length > 1 && v.remind !== '-1' && <fieldset><legend>Chi riceve l’avviso</legend><Chips multi label="Chi riceve l’avviso" value={v.notify || []} onChange={notify => up({ notify })} options={c.s.members.map(m => [m.id, m.name])} /><p class="hint">Nessuno selezionato vuol dire tutti.</p></fieldset>}
    <Field label="Nota">{id => <input id={id} placeholder="Facoltativo" value={v.note} maxLength={200} onInput={e => up({ note: e.target.value })} />}</Field>
    <button class="btn prim wide">{old ? 'Salva modifiche' : 'Aggiungi in agenda'}</button>
    {old?.repeat && <p class="hint">Le modifiche valgono per tutte le volte.</p>}
  </form></Sheet>
}

// ---------- Limite di spesa ----------
export function Limite({ c, month, now, ask }) {
  const x = L.limitInfo(c.s, month)
  if (!x) return ask && c.can.edit ? <div class="lim0"><button class="btn" onClick={() => c.open('limit')}><Icon n="target" s={18} />Imposta un limite di spesa</button></div> : null
  const text = x.left < 0 ? <><b>{L.euro(-x.left)}</b> oltre il limite</> : <>{now ? 'Restano' : 'Avanzati'} <b>{L.euro(x.left)}</b></>, In = c.can.edit ? 'button' : 'div'
  return <In class={'lim ' + x.state} onClick={c.can.edit ? () => c.open('limit') : undefined} aria-label={c.can.edit ? `Limite di spesa ${L.euro(x.limit)}: cambia` : undefined}><span class="lt"><span>{text}</span><span>Limite {L.euro(x.limit).replace(/,00/, '')}</span></span>
    <i><b style={{ width: Math.min(100, x.pct * 100) + '%' }} /></i>{now && x.due > 0 && <small>Ancora da pagare entro fine mese: {L.euro(x.due)}</small>}</In>
}
export function LimitSheet({ c }) {
  const was = c.s.family.limit || null, [v, set] = useKeep(c.slot + '.limite', was ? String(was).replace('.', ',') : ''), [err, setErr] = useState('')
  const [y, m] = c.today.split('-').map(Number), past = [1, 2, 3].map(n => L.monthSpend(c.s, L.ymd(new Date(y, m - 1 - n, 1)).slice(0, 7)).total).filter(n => n > 0), avg = past.length ? Math.round(past.reduce((a, b) => a + b, 0) / past.length) : 0
  const put = (limit, msg) => { c.close(); c.write([{ op: 'patch', col: 'family', data: { limit } }], msg, [{ op: 'patch', col: 'family', data: { limit: was } }]) }
  const save = e => { e.preventDefault(); const n = L.parseEuro(v); if (!(n > 0)) return setErr('Scrivi una cifra, per esempio 1500.'); put(n, `Limite del mese: ${L.euro(n)}`) }
  return <Sheet title="Limite di spesa del mese" onClose={c.close}><form onSubmit={save} noValidate>
    <p>Contano tutti i costi segnati nel mese: scadenze pagate, spese, carburante e spese mediche.</p>
    <Field label="Quanto volete spendere al massimo, in euro" error={err} hint={avg ? `Nei mesi scorsi avete speso in media ${L.euro(avg).replace(/,00/, '')}.` : ''}>{id => <input id={id} data-focus inputMode="decimal" placeholder="1500" maxLength={10} value={v} onInput={e => { set(e.target.value); setErr('') }} />}</Field>
    <p class="hint">Otto avvisa quando siete all’80% e quando lo superate.</p>
    <button class="btn prim wide">Salva</button>
    {was && <button type="button" class="btn danger wide" onClick={() => put(null, 'Limite tolto')}>Togli il limite</button>}</form></Sheet>
}
