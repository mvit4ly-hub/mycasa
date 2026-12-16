// Primo avvio senza account: nome della famiglia e scelta di chi usa il dispositivo.
import { useState } from 'preact/hooks'
import { newId } from './app.jsx'
import { Intro } from './intro.jsx'
import { Scene } from './scene.jsx'
import { Field } from './ui.jsx'

export const ls = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch {} } }
export const Gate = ({ title, text, children }) => <div class="app gate"><Scene hour={new Date().getHours()} big /><div class="gb"><h1>{title}</h1>{text && <p>{text}</p>}{children}</div></div>
// La presentazione compare solo la prima volta
export function useIntro() {
  const [on, set] = useState(() => !ls.get('mycasa-intro'))
  return [on && <Intro onDone={() => { ls.set('mycasa-intro', '1'); set(false) }} />, () => set(true)]
}
export const Who = ({ s, choose }) => <Gate title="Chi sei?" text="Scegli chi usa questo dispositivo. Puoi cambiare da Famiglia."><div class="who">{s.members.map(m => <button class="btn wide" key={m.id} onClick={() => choose(m.id)}>{m.name}</button>)}</div></Gate>
export function Setup({ store, choose, children, text = 'Bastano due nomi per cominciare. I dati restano salvati in questa pagina.' }) {
  const [name, setN] = useState(''), [fam, setF] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const [intro, again] = useIntro()
  const save = async e => {
    e.preventDefault(); if (!name.trim() || !fam.trim()) return setErr('Scrivi il tuo nome e il nome della famiglia.')
    setBusy(true); setErr('')
    const id = newId()
    try {
      await store.write([{ op: 'set', col: 'members', id, data: { name: name.trim(), role: 'completo', at: Date.now() } }])
      await store.write([{ op: 'set', col: 'family', data: { name: fam.trim() } }]); choose(id)
    } catch { setErr('Non riesco a salvare. Controlla la connessione e riprova.') }
    setBusy(false)
  }
  if (intro) return intro
  return <Gate title="Come vi chiamate?" text={text}><form onSubmit={save} noValidate>
    <Field label="Il tuo nome">{id => <input id={id} maxLength={40} value={name} onInput={e => setN(e.target.value)} />}</Field>
    <Field label="Nome della famiglia">{id => <input id={id} maxLength={40} placeholder="Casa Rossi" value={fam} onInput={e => setF(e.target.value)} />}</Field>
    {err && <p class="err" role="alert">{err}</p>}<button class="btn prim wide" disabled={busy}>Inizia</button></form><button class="btn plain wide" onClick={again}>Rivedi la presentazione</button>{children}</Gate>
}
