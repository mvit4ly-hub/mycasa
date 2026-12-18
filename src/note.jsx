// Blocco note di famiglia: foglietti colorati, testo libero o elenco da spuntare. Quelli in evidenza stanno anche nella home.
import { useState, useEffect } from 'preact/hooks'
import { Icon, Sheet, Field, Confirm } from './ui.jsx'
import { Fold, setFold } from './fold.jsx'
import { useKeep } from './hot.js'
import { newId } from './app.jsx'
import * as L from './logic.js'

const CARTA = { giallo: '#ffe98a', verde: '#c5efb5', azzurro: '#bfe4ff', rosa: '#ffcfe0', arancio: '#ffd3a3', viola: '#dccfff' }, KEYS = Object.keys(CARTA)
const open = n => n.items.filter(i => !n.done?.[i.id]).length
const toggle = (c, n, i) => { const on = !!n.done?.[i.id], k = 'done.' + i.id; c.write([{ op: 'patch', col: 'notes', id: n.id, data: { [k]: on ? null : c.uid } }]) }
// Anteprima: il foglietto si apre toccandolo
const Foglio = ({ c, n }) => <button class="foglio" style={{ '--k': CARTA[n.color] || CARTA.giallo }} onClick={() => c.open('note', n.id)}>{n.pin && <i class="puntina" aria-label="In evidenza" role="img" />}{n.title && <strong>{n.title}</strong>}
  {n.list ? <span class="voci">{L.noteItems(n).slice(0, 5).map(i => <span key={i.id} class={n.done?.[i.id] ? 'ok' : ''}><Icon n={n.done?.[i.id] ? 'check' : 'box0'} s={15} /><span>{i.text}</span></span>)}{n.items.length > 5 && <small>e {n.items.length === 6 ? 'un’altra' : `altre ${n.items.length - 5}`}</small>}</span> : <span class="testo">{n.text}</span>}</button>
export function HomeNote({ c }) {
  const list = L.sortNotes(c.s.notes).filter(n => n.pin)
  return list.length > 0 && <Fold class="tint vi" id="note-oggi" head={<><Icon n="note" />Note in evidenza<span>{list.length}</span></>}><div class="fogli">{list.map(n => <Foglio key={n.id} c={c} n={n} />)}</div></Fold>
}
export function Note({ c }) {
  const list = L.sortNotes(c.s.notes)
  if (!list.length && !c.can.edit) return null
  return <Fold class="tint" id="note" head={<><Icon n="note" />Blocco note{list.length > 0 && <span>{list.length}</span>}</>}>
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
    <div class="foglio grande" style={{ '--k': CARTA[n.color] || CARTA.giallo }}>{n.list ? <ul>{n.items.map(i => { const on = !!n.done?.[i.id]
      return <li key={i.id}><button role="checkbox" aria-checked={on} class={on ? 'ok' : ''} onClick={() => toggle(c, n, i)}><Icon n={on ? 'check' : 'box0'} s={22} /><span>{i.text}</span></button></li> })}</ul> : <p>{n.text}</p>}</div>
    <p class="hint">{n.list && n.items.length > 0 ? `${open(n) ? `${open(n) === 1 ? 'Resta 1 voce' : `Restano ${open(n)} voci`}` : 'Tutto fatto'}. ` : ''}Scritta da {c.by(n.by)}, {L.dayLabel(L.ymd(new Date(n.at)), c.today).toLowerCase()}.</p>
    <div class="azioni-nota">{c.can.edit && <button class="btn" onClick={pin}><Icon n="pin" s={18} />{n.pin ? 'Togli dalla home' : 'Metti nella home'}</button>}<button class="btn" onClick={copy}>Copia il testo</button></div>
  </Sheet>
}
export function EditNote({ c, data: old }) {
  const [v, set] = useKeep(c.slot + '.nota', () => old ? { title: old.title, text: old.list ? old.items.map(i => i.text).join('\n') : old.text, list: old.list, color: old.color, pin: old.pin } : { title: '', text: '', list: false, color: KEYS[c.s.notes.length % KEYS.length], pin: false })
  const [err, setErr] = useState(''), up = p => { set({ ...v, ...p }); setErr('') }
  const save = e => {
    e.preventDefault(); const title = v.title.trim(), text = v.text.trim()
    if (!title && !text) return setErr('Scrivi qualcosa nella nota.')
    const items = v.list ? L.linesToItems(text, old?.items, newId) : [], done = Object.fromEntries(items.filter(i => old?.done?.[i.id]).map(i => [i.id, old.done[i.id]]))
    const d = { title, text: v.list ? '' : text, list: v.list, items, done, color: v.color, pin: v.pin, by: old?.by || c.uid, at: Date.now() }, id = old?.id || newId()
    c.close(); if (!old) setFold('note', true)
    c.write([{ op: 'set', col: 'notes', id, data: d }], old ? 'Nota aggiornata' : 'Nota aggiunta', [old ? { op: 'set', col: 'notes', id, data: old } : { op: 'del', col: 'notes', id }])
  }
  return <Sheet title={old ? 'Modifica nota' : 'Nuova nota'} onClose={c.close}><form onSubmit={save} noValidate>
    <Field label="Titolo">{id => <input id={id} placeholder="Facoltativo" value={v.title} maxLength={60} onInput={e => up({ title: e.target.value })} />}</Field>
    <Field label={v.list ? 'Voci, una per riga' : 'Testo'} error={err}>{id => <textarea id={id} class="carta" style={{ '--k': CARTA[v.color] }} rows={7} maxLength={4000} placeholder={v.list ? 'Passaporti\nCaricatore\nMedicine' : 'Scrivi qui'} value={v.text} onInput={e => up({ text: e.target.value })} />}</Field>
    <label class="chk"><input type="checkbox" checked={v.list} onChange={e => up({ list: e.target.checked })} />Elenco da spuntare</label>
    <label class="chk"><input type="checkbox" checked={v.pin} onChange={e => up({ pin: e.target.checked })} />Mostra anche nella home</label>
    <fieldset><legend>Colore</legend><div class="tinte sei">{KEYS.map(k => <button type="button" key={k} aria-label={k} aria-pressed={v.color === k} style={{ background: CARTA[k] }} onClick={() => up({ color: k })}>{v.color === k && <Icon n="check" s={20} />}</button>)}</div></fieldset>
    <p class="hint">Le note le legge tutta la famiglia: non scriverci password della banca o codici delle carte.</p>
    <button class="btn prim wide">{old ? 'Salva modifiche' : 'Aggiungi nota'}</button>
    {old && <Confirm class="btn danger wide" text="Elimina nota" sure="Tocca ancora per eliminare" onYes={() => { c.close(); c.write([{ op: 'del', col: 'notes', id: old.id }], 'Nota eliminata', [{ op: 'set', col: 'notes', id: old.id, data: old }]) }} />}
  </form></Sheet>
}
