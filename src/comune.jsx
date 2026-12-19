// Scelta del comune per il meteo: si scrive il nome e i risultati compaiono da soli. Usata al primo avvio e per cambiarlo dopo.
import { useState, useEffect } from 'preact/hooks'
import { Field, Icon } from './ui.jsx'
import { findPlaces } from './weather.jsx'

// `onFail(true)` quando non si riesce a cercare o non si trova niente, per poter offrire un'altra strada
export function Comune({ onPick, onFail, hint, busy }) {
  const [q, setQ] = useState(''), [list, setList] = useState([]), [msg, setMsg] = useState(''), [giro, setGiro] = useState(0), n = q.trim()
  useEffect(() => {
    setList([]); if (n.length < 2) { setMsg(''); return }
    let on = true; setMsg('Cerco…')
    const t = setTimeout(async () => {
      try { const r = await findPlaces(n); if (!on) return; setList(r); setMsg(r.length ? '' : 'Nessun comune trovato. Controlla come è scritto.'); onFail?.(!r.length) } catch { if (on) { setMsg('Non riesco a cercare. Controlla la connessione e riprova.'); onFail?.(true) } }
    }, 400)
    return () => { on = false; clearTimeout(t) }
  }, [n, giro])
  return <><form onSubmit={e => { e.preventDefault(); setGiro(x => x + 1) }}>
    <Field label="In che comune abiti?" hint={hint}>{id => <input id={id} data-focus value={q} maxLength={60} placeholder="Roma" autocomplete="off" enterkeyhint="search" onInput={e => setQ(e.target.value)} />}</Field></form>
    {msg && <p class="hint" role="status">{msg}</p>}
    {list.length > 0 && <ul class="places">{list.map(p => <li key={p.id}><button class="main" disabled={busy} onClick={() => onPick({ place: p.name, lat: p.lat, lon: p.lon })}><span class="tx"><strong>{p.name}</strong><span>{p.area}</span></span><Icon n="next" s={18} /></button></li>)}</ul>}</>
}
