import { render } from 'preact'
import { useState, useEffect, useRef } from 'preact/hooks'
import { App } from './app.jsx'
import { Field } from './ui.jsx'
import config from './firebase-config.js'

// Se si apre un link d'invito (?c=CODICE), mettiamo subito da parte il codice
try { const _c = new URLSearchParams(location.search).get('c'); if (_c) sessionStorage.setItem('invito', _c) } catch {}
import { Intro } from './intro.jsx'
import { Gate, PassoComune, Setup, Who, ls, useIntro } from './setup.jsx'
import { phoneStore } from './store-demo.js'
import { watchUpdates } from './update.js'
import * as notify from './notify.jsx'

const root = document.getElementById('root')
const ERR = {
  'auth/invalid-credential': 'Email o password non corrispondono.',
  'auth/invalid-email': 'Controlla l’indirizzo email.',
  'auth/missing-email': 'Scrivi prima la tua email.',
  'auth/email-already-in-use': 'C’è già un accesso con questa email: scegli “Ho già un accesso”.',
  'auth/weak-password': 'Usa una password di almeno 6 caratteri.',
  'auth/too-many-requests': 'Troppi tentativi. Aspetta qualche minuto e riprova.',
  'auth/network-request-failed': 'Manca la connessione a Internet.',
  invito: 'Il codice non è valido, è scaduto o è già stato usato.',
  offline: 'Serve la connessione a Internet per questo passaggio.',
}
const msg = e => ERR[e.code] || ERR[e.message] || 'Qualcosa non ha funzionato. Riprova tra poco.'
const useBusy = () => {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  return [busy, err, async f => { setBusy(true); setErr(''); try { await f() } catch (e) { console.error(e); setErr(msg(e)) } setBusy(false) }]
}

function Login({ account }) {
  const [fresh, setFresh] = useState(true), [email, setE] = useState(''), [pw, setP] = useState(''), [sent, setSent] = useState(''), [busy, err, run] = useBusy(), [intro] = useIntro()
  if (intro) return intro
  return <Gate title="MyCasa" text="Scadenze, medicine e spesa, condivise con chi vive con te.">
    <form onSubmit={e => { e.preventDefault(); run(() => fresh ? account.signup(email.trim(), pw) : account.login(email.trim(), pw)) }}>
      <Field label="Email">{id => <input id={id} type="email" autocomplete="email" required value={email} onInput={e => setE(e.target.value)} />}</Field>
      <Field label="Password" hint={fresh ? 'Almeno 6 caratteri.' : ''}>{id => <input id={id} type="password" autocomplete={fresh ? 'new-password' : 'current-password'} required minLength={6} value={pw} onInput={e => setP(e.target.value)} />}</Field>
      {err && <p class="err" role="alert">{err}</p>}{sent && <p role="status">{sent}</p>}
      <button class="btn prim wide" disabled={busy}>{fresh ? 'Crea il mio accesso' : 'Entra'}</button>
    </form>
    <button class="btn plain wide" onClick={() => setFresh(!fresh)}>{fresh ? 'Ho già un accesso' : 'È la prima volta'}</button>
    {!fresh && <button class="btn plain wide" onClick={() => run(async () => { await account.reset(email.trim()); setSent('Se l’indirizzo è registrato, riceverai un’email per cambiare la password.') })}>Password dimenticata</button>}
  </Gate>
}
function Onboard({ account, uid, out }) {
  const [urlCode] = useState(() => { try { return sessionStorage.getItem('invito') || new URLSearchParams(location.search).get('c') || '' } catch { return '' } })
  const [mode, setMode] = useState(urlCode ? 'join' : 'new'), [name, setN] = useState(''), [fam, setF] = useState(''), [code, setC] = useState(''), [passo, setPasso] = useState(1), [busy, err, run] = useBusy()
  if (passo === 2) return <PassoComune busy={busy} err={err} onPick={luogo => run(() => account.create(uid, name.trim(), fam.trim(), luogo))} onBack={() => setPasso(1)} />
  return <Gate title="La tua casa" text={out ? 'Non fai più parte della famiglia di prima. Puoi crearne una o entrare con un nuovo codice.' : 'Crea la famiglia, oppure entra con il codice che ti hanno mandato.'}>
    <div class="chips" role="group" aria-label="Come vuoi iniziare"><button aria-pressed={mode === 'new'} onClick={() => setMode('new')}>Creo la famiglia</button><button aria-pressed={mode === 'join'} onClick={() => setMode('join')}>Ho un codice</button></div>
    <form onSubmit={e => { e.preventDefault(); mode === 'new' ? name.trim() && fam.trim() && setPasso(2) : run(() => account.join(uid, name.trim(), (urlCode || code).toUpperCase().replace(/[^A-Z0-9]/g, ''))) }}>
      <Field label="Il tuo nome">{id => <input id={id} required maxLength={40} value={name} onInput={e => setN(e.target.value)} />}</Field>
      {mode === 'new' ? <Field key="fam" label="Nome della famiglia">{id => <input id={id} required maxLength={40} placeholder="Rossi" value={fam} onInput={e => setF(e.target.value)} />}</Field>
        : urlCode ? <p class="hint">Entri con l’invito che ti hanno mandato: scrivi il tuo nome e premi qui sotto.</p>
        : <Field key="code" label="Codice di invito">{id => <input id={id} required minLength={10} placeholder="Es. ABCD1234" value={code} onInput={e => setC(e.target.value)} />}</Field>}
      {err && <p class="err" role="alert">{err}</p>}
      <button class="btn prim wide" disabled={busy}>{mode === 'new' ? 'Avanti' : 'Entra in famiglia'}</button>
    </form>
    <button class="btn plain wide" onClick={() => account.logout()}>Esci dall’accesso</button>
  </Gate>
}

function Live({ account, familyStore, forgetFamily }) {
  const [user, setUser] = useState(), [fid, setFid] = useState(), [store, setStore] = useState(null), [out, setOut] = useState(false), [net, setNet] = useState(navigator.onLine)
  const back = useRef()
  useEffect(() => account.watch(u => { setUser(u); setFid(undefined); setOut(false) }), [])
  useEffect(() => user ? account.watchFamily(user.uid, setFid) : undefined, [user])
  useEffect(() => { const f = () => setNet(navigator.onLine); addEventListener('online', f); addEventListener('offline', f); return () => { removeEventListener('online', f); removeEventListener('offline', f) } }, [])
  useEffect(() => {
    if (!user || !fid) { setStore(null); return }
    const st = familyStore(fid, user.uid, { onOut: () => { setOut(true); forgetFamily(user.uid); setFid(null) }, onError: e => console.error(e) })
    setStore(st)
    const stop = notify.start(st, user.uid, back)
    return () => { stop(); st.close() }
  }, [user, fid])
  if (user === undefined || (user && fid === undefined) || (fid && !store)) return <div class="app"><div class="wait" role="status">Apro MyCasa…</div></div>
  if (!user) return <Login account={account} />
  if (!fid) return <Onboard account={account} uid={user.uid} out={out} />
  return <>{!net && <div class="off-line" role="status">Senza rete: le modifiche partono appena torna.</div>}
    <App key={fid} store={store} uid={user.uid} back={back} notice={notify.Notice} extra={c => <>
      <notify.Settings say={c.say} /><button class="btn" onClick={() => notify.clear().then(account.logout)}>Esci da questo telefono</button><p class="hint">{user.email}</p></>} /></>
}

// Senza Firebase l'app funziona lo stesso, ma i dati restano su questo telefono.
function Phone() {
  const [store] = useState(phoneStore), [s, setS] = useState(store.get()), [who, setWho] = useState(() => ls.get('dicasa-chi')), back = useRef(), [show, setShow] = useState(false)
  const me = s.members.find(m => m.id === who) || (s.members.length === 1 ? s.members[0] : null)
  const choose = id => { ls.set('dicasa-chi', id); setWho(id) }
  useEffect(() => store.subscribe(setS), [])
  useEffect(() => me ? notify.start(store, me.id, back) : undefined, [me?.id])
  if (!s.family || !s.members.length) return <Setup meteo store={store} choose={choose} text="Bastano due nomi e il comune per cominciare. Per ora i dati restano su questo telefono." />
  if (!me) return <Who s={s} choose={choose} />
  if (show) { back.current = () => (setShow(false), true); return <Intro last="Torna all’app" onDone={() => setShow(false)} /> }
  return <App key={me.id} slot="casa" store={store} uid={me.id} back={back} notice={notify.Notice} extra={c => <>
    <notify.Settings say={c.say} /><button class="btn" onClick={() => setShow(true)}>Rivedi la presentazione</button>{s.members.length > 1 && <button class="btn" onClick={() => choose('')}>Cambia persona su questo telefono</button>}
    <p class="hint">Versione di prova {__VER__}. I dati restano solo su questo telefono.</p></>} />
}
if (!config.apiKey) render(<Phone />, root)
else import('./store-firebase.js').then(m => render(<Live {...m} />, root))
if ('serviceWorker' in navigator && import.meta.env.PROD && !notify.native) navigator.serviceWorker.register('./sw.js')
watchUpdates()
