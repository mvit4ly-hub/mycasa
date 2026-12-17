// MyCasa dentro Claude: dati veri (claude db) e prova con dati di esempio (#prova).
import { render } from 'preact'
import { useState, useEffect, useMemo } from 'preact/hooks'
import { App } from './app.jsx'
import { Intro } from './intro.jsx'
import { Gate, Setup, Who, ls } from './setup.jsx'
import { demoStore } from './store-demo.js'
import { artifactStore } from './store-artifact.js'
import { boot } from './hot.js'
import { ROLES, roleOf } from './logic.js'

const go = h => { location.hash = h }
function Phones({ store, s, text, action }) {
  const [who, setWho] = useState([]), [on, setOn] = useState(0)
  const ids = s.members.map(m => m.id), pick = [0, 1].map(i => ids.includes(who[i]) ? who[i] : ids[i] || ids[0])
  return <div class="demo">
    <div class="dh"><h1>MyCasa</h1><p>{text}</p><div class="da">{action}</div></div>
    <div class="pick">{pick.map((w, i) => <label key={i} class={on === i ? 'on' : ''}><span>Telefono {i + 1}</span>
      <select id={`who${i}`} value={w} onFocus={() => setOn(i)} onPointerDown={() => setOn(i)} onChange={e => setWho(pick.map((x, j) => j === i ? e.target.value : x))}>{s.members.map(m => <option value={m.id} key={m.id}>{m.name}, {ROLES[roleOf(m.role)].label.toLowerCase()}</option>)}</select></label>)}</div>
    <div class="phones">{pick.map((w, i) => <div key={i} class={'phone' + (on === i ? ' on' : '')}><App key={w} slot={'t' + i} store={store} uid={w} start={i ? 'spesa' : 'oggi'} /></div>)}</div>
  </div>
}
function Prova() {
  const store = useMemo(demoStore, []), [s, setS] = useState(store.get())
  useEffect(() => store.subscribe(setS), [])
  return <Phones store={store} s={s} text="Prova con dati di esempio: quello che tocchi su un telefono arriva sull’altro. Non tocca i dati veri."
    action={<><button onClick={() => store.reset()}>Ricomincia la prova</button>{window.claude && <button onClick={() => go('casa')}>Vai ai dati veri</button>}</>} />
}

function Casa({ view }) {
  const [db, setDb] = useState(), [store, setStore] = useState(null), [s, setS] = useState(null), [st, setSt] = useState(''), [who, setWho] = useState(() => ls.get('dicasa-chi')), [ro, setRo] = useState(false)
  useEffect(() => {
    if (!window.claude?.use) return setDb(null)
    let on = true; const t = setTimeout(() => on && setSt('slow'), 10000)
    window.claude.use('db').then(d => { clearTimeout(t); if (on) { setSt(''); setDb(d) } }, () => on && setDb(null))
    window.claude.use('user').then(async u => { const w = u && await u.can('data.write'); if (on && w === false) setRo(true) }, () => {})
    return () => { on = false; clearTimeout(t) }
  }, [])
  useEffect(() => { if (!db) return; const x = artifactStore(db, { onStatus: setSt }); const off = x.subscribe(setS); setStore(x); return () => { off(); x.close() } }, [db])
  const choose = id => { ls.set('dicasa-chi', id); setWho(id) }
  const prova = <button class="btn wide" onClick={() => go('prova')}>Prova con dati di esempio</button>

  if (db === null || (st === 'lost' && !s)) return <Gate title="Dati non disponibili" text="Per usare i dati di casa apri questa pagina da claude.ai con il tuo account.">{prova}</Gate>
  if (!store || !s) return st === 'slow' ? <Gate title="Sto ancora aspettando" text="I dati di casa non rispondono. Controlla la connessione: appena arrivano, la pagina si apre da sola.">{prova}</Gate>
    : <div class="app"><div class="wait" role="status">Apro MyCasa…</div></div>
  if (!s.family || !s.members.length) return ro ? <Gate title="Casa ancora vuota" text="Chi ha creato questa pagina deve prima impostare la famiglia.">{prova}</Gate> : <Setup store={store} choose={choose}>{prova}</Setup>
  const me = s.members.find(m => m.id === who) || (s.members.length === 1 ? s.members[0] : null)
  if (view === 'presentazione') return <Intro last="Torna all’app" onDone={() => go('casa')} />
  if (view === 'telefoni') return <Phones store={store} s={s} text="Due telefoni sui tuoi dati veri: le modifiche restano." action={<button onClick={() => go('casa')}>Torna all’app</button>} />
  if (!me) return <Who s={s} choose={choose} />
  const note = ro ? 'Puoi solo guardare: chi ha creato la pagina non ti ha dato il permesso di modificare.' : st === 'slow' || st === 'lost' ? 'Collegamento interrotto: i dati potrebbero non essere aggiornati.' : ''
  return <>{note && <div class="off-line" role="status">{note}</div>}
    <App key={me.id} slot="casa" store={store} uid={me.id} extra={() => <>
      {s.members.length > 1 && <button class="btn" onClick={() => choose('')}>Cambia persona su questo dispositivo</button>}
      <button class="btn" onClick={() => go('presentazione')}>Rivedi la presentazione</button>
      <button class="btn" onClick={() => go('telefoni')}>Vedi due telefoni affiancati</button>
      <button class="btn" onClick={() => go('prova')}>Prova con dati di esempio</button></>} /></>
}
function Root() {
  const read = () => location.hash.slice(1) || (window.claude ? 'casa' : 'prova'), [v, setV] = useState(read)
  useEffect(() => { const f = () => setV(read()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return v === 'prova' ? <Prova /> : <Casa view={v} />
}
boot(() => render(<Root />, document.getElementById('root')))
