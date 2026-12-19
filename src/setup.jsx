// Primo avvio senza account: nome della famiglia e scelta di chi usa il dispositivo.
import { useState } from 'preact/hooks'
import { newId } from './app.jsx'
import { Intro } from './intro.jsx'
import { Scene } from './scene.jsx'
import { Field } from './ui.jsx'
import { Comune } from './comune.jsx'

export const ls = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch {} } }
export const Gate = ({ title, text, children }) => <div class="app gate"><Scene hour={new Date().getHours()} big /><div class="gb"><h1>{title}</h1>{text && <p>{text}</p>}{children}</div></div>
// La presentazione compare solo la prima volta
export function useIntro() {
  const [on, set] = useState(() => !ls.get('mycasa-intro'))
  return [on && <Intro onDone={() => { ls.set('mycasa-intro', '1'); set(false) }} />, () => set(true)]
}
export const Who = ({ s, choose }) => <Gate title="Chi sei?" text="Scegli chi usa questo dispositivo. Puoi cambiare da Famiglia."><div class="who">{s.members.map(m => <button class="btn wide" key={m.id} onClick={() => choose(m.id)}>{m.name}</button>)}</div></Gate>
// Ultimo passaggio del primo avvio. Si può andare avanti senza solo se la ricerca non riesce, così nessuno resta bloccato
export function PassoComune({ onPick, onBack, busy, err }) {
  const [fail, setFail] = useState(false)
  return <Gate title="Dove abitate?" text="Serve per il meteo: il paesaggio dell’app cambia con il tempo che fa da voi.">
    <Comune busy={busy} onFail={setFail} hint="Scrivi il nome e toccalo nell’elenco. Non serve la posizione del telefono." onPick={onPick} />
    {err && <p class="err" role="alert">{err}</p>}
    {fail && <button class="btn wide" disabled={busy} onClick={() => onPick({})}>Continua senza meteo</button>}
    <button class="btn plain wide" disabled={busy} onClick={onBack}>Indietro</button></Gate>
}
// `meteo`: dopo i nomi chiede anche il comune
export function Setup({ store, choose, children, meteo, text = 'Bastano due nomi per cominciare. I dati restano salvati in questa pagina.' }) {
  const [name, setN] = useState(''), [fam, setF] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [passo, setPasso] = useState(1)
  const [intro, again] = useIntro()
  const next = e => { e.preventDefault(); if (!name.trim() || !fam.trim()) return setErr('Scrivi il tuo nome e il nome della famiglia.'); setErr(''); meteo ? setPasso(2) : save({}) }
  const save = async luogo => {
    setBusy(true); setErr('')
    const id = newId()
    try {
      await store.write([{ op: 'set', col: 'members', id, data: { name: name.trim(), role: 'completo', at: Date.now() } }])
      await store.write([{ op: 'set', col: 'family', data: { name: fam.trim(), ...luogo } }]); choose(id)
    } catch { setErr('Non riesco a salvare. Controlla la connessione e riprova.') }
    setBusy(false)
  }
  if (intro) return intro
  if (passo === 2) return <PassoComune busy={busy} err={err} onPick={save} onBack={() => { setErr(''); setPasso(1) }} />
  return <Gate title="Come vi chiamate?" text={text}><form onSubmit={next} noValidate>
    <Field label="Il tuo nome">{id => <input id={id} maxLength={40} value={name} onInput={e => setN(e.target.value)} />}</Field>
    <Field label="Nome della famiglia">{id => <input id={id} maxLength={40} placeholder="Casa Rossi" value={fam} onInput={e => setF(e.target.value)} />}</Field>
    {err && <p class="err" role="alert">{err}</p>}<button class="btn prim wide" disabled={busy}>{meteo ? 'Avanti' : 'Inizia'}</button></form><button class="btn plain wide" onClick={again}>Rivedi la presentazione</button>{children}</Gate>
}
