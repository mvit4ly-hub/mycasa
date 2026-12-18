// Carte fedeltà: una tessera colorata per negozio; toccandola il codice si vede grande, pronto per la cassa.
import { useState, useEffect } from 'preact/hooks'
import { Icon, Sheet, Field, Chips, Confirm } from './ui.jsx'
import { Fold, setFold } from './fold.jsx'
import { useKeep } from './hot.js'
import { newId } from './app.jsx'
import { warm, drawCode, readCode, guessFormat, cleanCode, showCode, isSquare, checkOk, FORMATS } from './codes.js'
import * as L from './logic.js'

const COLORS = { blu: '#2848c4', rosso: '#c3263a', verde: '#17845a', viola: '#5540b0', arancio: '#b8500c', rosa: '#b8358a', petrolio: '#0e6f78', nero: '#2a3048' }, KEYS = Object.keys(COLORS)
const sorted = l => [...l].sort((a, b) => a.name.localeCompare(b.name))

export function Carte({ c }) {
  const list = sorted(c.s.cards)
  useEffect(() => { if (list.length) warm() }, [!list.length])
  if (!list.length && !c.can.edit) return null
  return <Fold class="tint" id="carte" head={<><Icon n="card" />Carte fedeltà{list.length > 0 && <span>{list.length}</span>}</>}>
    {list.length ? <div class="cards">{list.map(x => <button key={x.id} style={{ '--k': COLORS[x.color] || COLORS.blu }} onClick={() => c.open('card', x.id)}><strong>{x.name}</strong>{x.who && <span>{x.who}</span>}<i aria-hidden="true" /></button>)}</div>
      : <p class="calm">Fotografa le tessere dei negozi: alla cassa basta il telefono, per tutta la famiglia.</p>}
    {c.can.edit && <div class="mb"><button class="btn" onClick={() => c.open('editCard')}><Icon n="plus" s={18} />Aggiungi carta</button></div>}</Fold>
}
function Code({ num, format }) {
  const [svg, set] = useState(null)
  useEffect(() => { let on = true; set(null); drawCode(num, format).then(x => on && set(x), () => on && set('')); return () => { on = false } }, [num, format])
  return <div class={'codice' + (isSquare(format) ? ' qr' : '')}>{svg ? <div class="bars" role="img" aria-label="Codice della carta" dangerouslySetInnerHTML={{ __html: svg }} /> : svg === '' && <p class="err">Con questo numero il codice non si può disegnare. Controlla il numero o il tipo di codice.</p>}<b>{showCode(num)}</b></div>
}
export function CardSheet({ c, data: id }) {
  const x = c.s.cards.find(y => y.id === id)
  useEffect(() => { if (!x) c.close() }, [!x])
  // Lo schermo resta acceso finché la carta è aperta
  useEffect(() => { let w, on = true; navigator.wakeLock?.request('screen').then(l => { if (on) w = l; else l.release() }, () => {}); return () => { on = false; w?.release() } }, [])
  if (!x) return null
  return <Sheet title={x.name} onClose={c.close}>
    <Code num={x.num} format={x.format} />
    {x.who && <p class="own">Intestata a {x.who}</p>}{x.note && <p class="own">{x.note}</p>}
    <p class="hint">Se la cassa non la legge, alza la luminosità dello schermo o detta il numero.</p>
    {c.can.edit && <button class="btn wide ed" onClick={() => c.open('editCard', x)}><Icon n="edit" s={18} />Modifica</button>}
  </Sheet>
}
export function EditCard({ c, data: old }) {
  const [v, set] = useKeep(c.slot + '.carta', () => old ? { ...old, auto: false } : { name: '', num: '', format: 'Code128', auto: true, who: '', note: '', color: KEYS[c.s.cards.length % KEYS.length] })
  const [err, setErr] = useState({}), [msg, setMsg] = useState(''), up = p => { set(o => ({ ...o, ...p })); setErr({}) }, num = cleanCode(v.num)
  const photo = async e => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return
    setMsg('Leggo il codice…')
    try { const r = await readCode(f); if (r) { up({ num: r.num, format: r.format, auto: false }); setMsg('Codice letto. Controlla che il numero sia quello della carta.') } else setMsg('Non trovo il codice nella foto. Riprova più da vicino, dritto e con buona luce, oppure scrivi il numero.') } catch (x) { console.error(x); setMsg('Non riesco a leggere la foto. Scrivi il numero qui sotto.') }
  }
  const save = e => {
    e.preventDefault(); const bad = {}, name = v.name.trim()
    if (!name) bad.name = 'Scrivi il nome del negozio.'
    if (!num) bad.num = 'Fotografa la carta o scrivi il numero.'
    else if (['EAN13', 'EAN8', 'UPCA'].includes(v.format) && !(num.length === { EAN13: 13, EAN8: 8, UPCA: 12 }[v.format] && checkOk(num))) bad.num = 'Il numero non torna: ricontrolla le cifre, o cambia il tipo di codice.'
    else if (v.format === 'ITF' && !/^(\d\d)+$/.test(num)) bad.num = 'Per questo tipo di codice servono solo cifre, in numero pari.'
    else if (v.format === 'Code128' && !/^[\x20-\x7e]+$/.test(num)) bad.num = 'Usa solo numeri e lettere.'
    setErr(bad); if (Object.keys(bad).length) return
    const d = { name, num, format: v.format, color: v.color, who: v.who.trim(), note: v.note.trim(), by: old?.by || c.uid, at: old?.at || Date.now() }, id = old?.id || newId()
    c.close(); setFold('carte', true); c.write([{ op: 'set', col: 'cards', id, data: d }], old ? 'Carta aggiornata' : `${name}: carta aggiunta`, [old ? { op: 'set', col: 'cards', id, data: old } : { op: 'del', col: 'cards', id }])
  }
  return <Sheet title={old ? 'Modifica carta' : 'Nuova carta fedeltà'} onClose={c.close}><form onSubmit={save} noValidate>
    <div class="foto"><label class="btn prim wide"><Icon n="cam" s={20} />Fotografa il codice<input type="file" accept="image/*" capture="environment" onChange={photo} /></label>
      <label class="btn wide"><Icon n="pic" s={20} />Scegli una foto<input type="file" accept="image/*" onChange={photo} /></label></div>
    {msg && <p class="hint" role="status">{msg}</p>}
    <Field label="Numero della carta" error={err.num}>{id => <input id={id} inputMode="text" autocomplete="off" placeholder="È scritto sotto le righe" value={v.num} maxLength={120} onInput={e => up({ num: e.target.value, ...(v.auto ? { format: guessFormat(cleanCode(e.target.value)) } : {}) })} />}</Field>
    {num.length > 3 && <Code num={num} format={v.format} />}
    {num.length > 3 && <Field label="Tipo di codice" hint="Le righe devono essere uguali a quelle della carta. Se no, prova un altro tipo.">{id => <select id={id} value={v.format} onChange={e => up({ format: e.target.value, auto: false })}>{Object.entries(FORMATS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>}</Field>}
    <Field label="Negozio" error={err.name}>{id => <input id={id} placeholder="Supermercato, farmacia, sport" value={v.name} maxLength={40} onInput={e => up({ name: e.target.value })} />}</Field>
    <fieldset><legend>Colore</legend><div class="tinte">{KEYS.map(k => <button type="button" key={k} aria-label={k} aria-pressed={v.color === k} style={{ background: COLORS[k] }} onClick={() => up({ color: k })}>{v.color === k && <Icon n="check" s={20} />}</button>)}</div></fieldset>
    <div class="two"><Field label="Intestata a">{id => <input id={id} placeholder="Facoltativo" value={v.who} maxLength={40} onInput={e => up({ who: e.target.value })} />}</Field><Field label="Nota">{id => <input id={id} placeholder="Facoltativo" value={v.note} maxLength={120} onInput={e => up({ note: e.target.value })} />}</Field></div>
    <button class="btn prim wide">{old ? 'Salva modifiche' : 'Aggiungi carta'}</button>
    {old && <Confirm class="btn danger wide" text="Elimina carta" sure="Tocca ancora per eliminare" onYes={() => { c.close(); c.write([{ op: 'del', col: 'cards', id: old.id }], `${old.name}: carta eliminata`, [{ op: 'set', col: 'cards', id: old.id, data: old }]) }} />}
  </form></Sheet>
}
