// Blocco note di famiglia: foglietti colorati, testo libero o elenco da spuntare. Quelli in evidenza stanno anche nella home.
import { useState, useEffect } from 'preact/hooks'
import { Icon, Sheet, Field, Confirm, Chips } from './ui.jsx'
import { Fold, setFold } from './fold.jsx'
import { useKeep } from './hot.js'
import { newId } from './app.jsx'
import { Vista } from './cruscotto.jsx'
import { Quaderno } from './scenette.jsx'
import * as L from './logic.js'

const CARTA = { giallo: '#ffe98a', verde: '#c5efb5', azzurro: '#bfe4ff', rosa: '#ffcfe0', arancio: '#ffd3a3', viola: '#dccfff' }, KEYS = Object.keys(CARTA)
const open = n => n.items.filter(i => !n.done?.[i.id]).length
const toggle = (c, n, i) => { const on = !!n.done?.[i.id], k = 'done.' + i.id; c.write([{ op: 'patch', col: 'notes', id: n.id, data: { [k]: on ? null : c.uid } }]) }
export const segnaNota = (c, x) => c.write(L.noteDoneOps(x.n, x, c.uid, !x.log), x.log ? 'Conferma tolta' : `${L.noteName(x.n)}: fatto`, L.noteDoneOps(x.n, x, c.uid, !!x.log))
// Campanella con il momento del promemoria; rossa se è passato e nessuno l'ha segnato
const Quando = ({ c, n }) => { if (!n.rem) return null
  const due = L.notesDue([n], c.today).filter(x => !x.log), late = due.some(x => x.day < c.today || x.time < c.hm), ok = n.rem.once && L.notesFor([n], n.rem.from).every(x => x.log)
  return <span class={'quando' + (ok ? ' ok' : late ? ' tardi' : '')}><Icon n={ok ? 'check' : 'bell'} s={15} />{ok ? 'Fatto' : L.noteWhen(n, c.today)}</span> }
// Il foglietto mostra la nota per intero; toccandolo si apre
const Foglio = ({ c, n }) => <button class="foglio" style={{ '--k': CARTA[n.color] || CARTA.giallo }} onClick={() => c.open('note', n.id)}>{n.pin ? <i class="puntina" aria-label="In evidenza" role="img" /> : <i class="scotch" />}{n.title && <strong>{n.title}</strong>}
  {n.list ? <span class="voci">{L.noteItems(n).map(i => <span key={i.id} class={n.done?.[i.id] ? 'ok' : ''}><Icon n={n.done?.[i.id] ? 'check' : 'box0'} s={15} /><span>{i.text}</span></span>)}</span> : <span class="testo">{n.text}</span>}<Quando c={c} n={n} /></button>
// Quello che Otto scrive sul quaderno
const VUOTO = ['Cose da ricordare', 'Misure e regali', 'Idee per casa', 'Numeri utili'].map((t, i) => ({ t, k: CARTA[KEYS[i]] }))
const righe = (list, today) => list.map(n => ({ t: L.noteName(n), k: CARTA[n.color] || CARTA.giallo, ok: n.list ? n.items.length > 0 && !open(n) : !!n.rem && L.notesFor([n], n.rem.once ? n.rem.from : today).some(x => x.log) }))
export function HomeNote({ c }) {
  const list = L.sortNotes(c.s.notes).filter(n => n.pin)
  return list.length > 0 && <section class="tint vi cr"><h2><Icon n="note" />Note in evidenza</h2><div class="fogli">{list.map(n => <Foglio key={n.id} c={c} n={n} />)}</div></section>
}
export function Note({ c }) {
  const list = L.sortNotes(c.s.notes)
  if (!list.length && !c.can.edit) return null
  return <Fold class="tint" id="note" head={<><Icon n="note" />Blocco note{list.length > 0 && <span>{list.length}</span>}</>}>
    <Vista alto="320/172"><Quaderno l={list.length ? righe(list, c.today) : VUOTO} /></Vista>
    {list.length ? <div class="fogli">{list.map(n => <Foglio key={n.id} c={c} n={n} />)}</div> : <p class="calm">Cose da ricordare, misure, idee regalo: le legge tutta la famiglia.</p>}
    {c.can.edit && <div class="mb"><button class="btn" onClick={() => c.open('editNote')}><Icon n="plus" s={18} />Aggiungi nota</button></div>}</Fold>
}
export function NoteSheet({ c, data: id }) {
  const n = c.s.notes.find(x => x.id === id)
  useEffect(() => { if (!n) c.close() }, [!n])
  if (!n) return null
  const copy = () => navigator.clipboard.writeText(L.noteText(n)).then(() => c.say('Nota copiata'), () => c.say('Copia non riuscita. Riprova.'))
  const pin = () => c.write([{ op: 'patch', col: 'notes', id, data: { pin: !n.pin } }], n.pin ? 'Tolta dalla home' : 'Ora è anche nella home')
  return <Sheet title={n.title || 'Nota'} onClose={c.close} foot={c.can.edit && <button class="btn prim" onClick={() => c.open('editNote', n)}><Icon n="edit" s={18} />Modifica</button>}>
    {(n.list || n.text) && <div class="foglio grande" style={{ '--k': CARTA[n.color] || CARTA.giallo }}>{n.list ? <ul>{n.items.map(i => { const on = !!n.done?.[i.id]
      return <li key={i.id}><button role="checkbox" aria-checked={on} class={on ? 'ok' : ''} onClick={() => toggle(c, n, i)}><Icon n={on ? 'check' : 'box0'} s={22} /><span>{i.text}</span></button></li> })}</ul> : <p>{n.text}</p>}</div>}
    {n.rem && <><p class="rem-q"><Icon n="bell" s={18} />{L.noteWhen(n, c.today)}{n.rem.notify?.length > 0 && `, per ${n.rem.notify.map(c.by).join(' e ')}`}</p>
      {L.notesDue([n], c.today).length > 0 && <div class="prese">{L.notesDue([n], c.today).map(x => <button key={x.id} aria-pressed={!!x.log} class={!x.log && (x.day < c.today || x.time < c.hm) ? 'tardi' : ''} onClick={() => segnaNota(c, x)}><i><Icon n="check" s={17} /></i><span>{x.log ? 'Già fatto' : 'Fatto'}<small>{x.day < c.today ? L.dayLabel(x.day, c.today) : `ore ${x.time}`}</small></span></button>)}</div>}</>}
    <p class="hint">{n.list && n.items.length > 0 ? `${open(n) ? `${open(n) === 1 ? 'Resta 1 voce' : `Restano ${open(n)} voci`}` : 'Tutto fatto'}. ` : ''}Scritta da {c.by(n.by)}, {L.dayLabel(L.ymd(new Date(n.at)), c.today).toLowerCase()}.</p>
    <div class="azioni-nota">{c.can.edit && <button class="btn" onClick={pin}><Icon n="pin" s={18} />{n.pin ? 'Togli dalla home' : 'Metti nella home'}</button>}<button class="btn" onClick={copy}>Copia il testo</button></div>
  </Sheet>
}
// I campi del promemoria nella scheda
const daRem = (r, c) => ({ suona: !!r, once: r ? r.once : true, giorno: r?.once ? r.from : c.today, times: r?.times || [''], days: r?.days || [], notify: r?.notify || [] })
export function EditNote({ c, data: old }) {
  const [v, set] = useKeep(c.slot + '.nota', () => old ? { title: old.title, text: old.list ? old.items.map(i => i.text).join('\n') : old.text, list: old.list, color: old.color, pin: old.pin, ...daRem(old.rem, c) } : { title: '', text: '', list: false, color: KEYS[c.s.notes.length % KEYS.length], pin: false, ...daRem(null, c) })
  const [err, setErr] = useState(''), [errR, setErrR] = useState(''), up = p => { set({ ...v, ...p }); setErr(''); setErrR('') }
  const save = e => {
    e.preventDefault(); const title = v.title.trim(), text = v.text.trim()
    if (!title && !text) return setErr('Scrivi qualcosa nella nota.')
    const times = [...new Set(v.times.filter(Boolean))].sort(); let rem = null
    if (v.suona) {
      if (!times.length) return setErrR('Scegli a che ora deve suonare.')
      if (v.once && !v.giorno) return setErrR('Scegli il giorno.')
      rem = { once: v.once, from: v.once ? v.giorno : c.today, to: v.once ? v.giorno : '', times, days: v.once ? [] : v.days, notify: v.notify, dopo: c.hm }
      const r = old?.rem, uguale = r && r.once === rem.once && r.times.join() === times.join() && (v.once ? r.from === rem.from : r.days.join() === v.days.join())
      if (uguale) rem = { ...rem, from: r.from, dopo: r.dopo || '' }
      if (v.once && !uguale && (v.giorno < c.today || (v.giorno === c.today && times.every(t => t <= c.hm)))) return setErrR('Questo momento è già passato: scegline uno più avanti.')
    }
    const items = v.list ? L.linesToItems(text, old?.items, newId) : [], done = Object.fromEntries(items.filter(i => old?.done?.[i.id]).map(i => [i.id, old.done[i.id]]))
    const d = { title, text: v.list ? '' : text, list: v.list, items, done, color: v.color, pin: v.pin, rem, fatto: rem ? Object.fromEntries(Object.entries(old?.fatto || {}).filter(x => x[1])) : {}, by: old?.by || c.uid, at: Date.now() }, id = old?.id || newId()
    c.close(); if (!old) setFold('note', true)
    c.write([{ op: 'set', col: 'notes', id, data: d }], old ? 'Nota aggiornata' : 'Nota aggiunta', [old ? { op: 'set', col: 'notes', id, data: old } : { op: 'del', col: 'notes', id }])
  }
  return <Sheet title={old ? 'Modifica nota' : 'Nuova nota'} onClose={c.close}><form onSubmit={save} noValidate>
    <Field label="Titolo">{id => <input id={id} placeholder="Facoltativo" value={v.title} maxLength={60} onInput={e => up({ title: e.target.value })} />}</Field>
    <Field label={v.list ? 'Voci, una per riga' : 'Testo'} error={err}>{id => <textarea id={id} class="carta" style={{ '--k': CARTA[v.color] }} rows={7} maxLength={4000} placeholder={v.list ? 'Passaporti\nCaricatore\nMedicine' : 'Scrivi qui'} value={v.text} onInput={e => up({ text: e.target.value })} />}</Field>
    <label class="chk"><input type="checkbox" checked={v.list} onChange={e => up({ list: e.target.checked })} />Elenco da spuntare</label>
    <label class="chk"><input type="checkbox" checked={v.pin} onChange={e => up({ pin: e.target.checked })} />Mostra anche nella home</label>
    <label class="chk"><input type="checkbox" checked={v.suona} onChange={e => up({ suona: e.target.checked })} />Promemoria con sveglia</label>
    {v.suona && <div class="rem">
      <fieldset><legend>Quante volte</legend><Chips label="Quante volte" value={v.once ? 'una' : 'ripete'} onChange={k => up({ once: k === 'una' })} options={[['una', 'Una volta'], ['ripete', 'Si ripete']]} /></fieldset>
      {v.once ? <Field label="Giorno">{id => <input id={id} type="date" min={c.today} value={v.giorno} onInput={e => up({ giorno: e.target.value })} />}</Field>
        : <fieldset class="wk"><legend>Giorni</legend><Chips multi label="Giorni" value={v.days} onChange={days => up({ days })} options={[1, 2, 3, 4, 5, 6, 0].map(d => [d, L.DAYS[d]])} /><p class="hint">Nessuno selezionato vuol dire ogni giorno.</p></fieldset>}
      <fieldset><legend>{v.times.length > 1 ? 'Orari' : 'Ora'}</legend><div class="times">{v.times.map((t, i) => <span key={i}><input type="time" aria-label={`Ora ${i + 1}`} value={t} onInput={e => up({ times: v.times.map((x, j) => j === i ? e.target.value : x) })} />{v.times.length > 1 && <button type="button" class="ico" aria-label={`Togli ora ${i + 1}`} onClick={() => up({ times: v.times.filter((_, j) => j !== i) })}><Icon n="x" s={18} /></button>}</span>)}
        {v.times.length < 6 && <button type="button" class="btn" onClick={() => up({ times: [...v.times, ''] })}><Icon n="plus" s={18} />Ora</button>}</div></fieldset>
      {errR && <p class="err" role="alert">{errR}</p>}
      {c.s.members.length > 1 && <fieldset><legend>Chi riceve il promemoria</legend><Chips multi label="Chi riceve il promemoria" value={v.notify} onChange={notify => up({ notify })} options={c.s.members.map(m => [m.id, m.name])} /><p class="hint">Nessuno selezionato vuol dire tutti.</p></fieldset>}
      <p class="hint">Suona come le medicine, ogni 5 minuti, finché qualcuno non tocca “Fatto”.</p></div>}
    <fieldset><legend>Colore</legend><div class="tinte sei">{KEYS.map(k => <button type="button" key={k} aria-label={k} aria-pressed={v.color === k} style={{ background: CARTA[k] }} onClick={() => up({ color: k })}>{v.color === k && <Icon n="check" s={20} />}</button>)}</div></fieldset>
    <p class="hint">Le note le legge tutta la famiglia: non scriverci password della banca o codici delle carte.</p>
    <button class="btn prim wide">{old ? 'Salva modifiche' : 'Aggiungi nota'}</button>
    {old && <Confirm class="btn danger wide" text="Elimina nota" sure="Tocca ancora per eliminare" onYes={() => { c.close(); c.write([{ op: 'del', col: 'notes', id: old.id }], 'Nota eliminata', [{ op: 'set', col: 'notes', id: old.id, data: old }]) }} />}
  </form></Sheet>
}
