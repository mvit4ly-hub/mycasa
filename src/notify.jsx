// Promemoria sul telefono. Ogni telefono programma da solo le proprie sveglie
// a partire dai dati sincronizzati: suonano anche senza rete e ad app chiusa.
import { useState, useEffect } from 'preact/hooks'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { LocalNotifications as LN } from '@capacitor/local-notifications'
import { App as Native } from '@capacitor/app'
import { planNotifications, planDoses, takeOps } from './logic.js'

export const native = Capacitor.isNativePlatform()
// Sveglia che risuona ogni 5 minuti: c'è dall'APK del 17 dicembre 2026 in poi
const insists = native && Capacitor.isPluginAvailable('Sveglie')
const Sveglie = registerPlugin('Sveglie')
const APK = 'https://github.com/mvit4ly-hub/mycasa/releases/download/prova/MyCasa.apk'

export async function clear(all = true) {
  if (!native) return
  if (all && insists) await Sveglie.clear()
  const { notifications } = await LN.getPending()
  if (notifications.length) await LN.cancel({ notifications: notifications.map(({ id }) => ({ id })) })
}
let channels
const setup = () => channels ??= (async () => {
  await LN.createChannel({ id: 'medicine', name: 'Medicine', importance: 5, visibility: 0, vibration: true })
  await LN.createChannel({ id: 'scadenze', name: 'Scadenze', importance: 4, visibility: 0 })
  await LN.createChannel({ id: 'agenda', name: 'Agenda e faccende', importance: 4, visibility: 0 })
  await LN.registerActionTypes({ types: [{ id: 'med', actions: [{ id: 'presa', title: 'Presa' }] }, { id: 'deadline', actions: [{ id: 'letto', title: 'Ho letto' }] }] })
})()

export function start(store, uid, back) {
  if (!native) return () => {}
  let state, timer, last = '', busy = Promise.resolve(), on = true
  const plan = async () => {
    if (!on || !state) return
    if ((await LN.checkPermissions()).display !== 'granted') return
    const list = planNotifications(state, uid).filter(n => !insists || n.kind !== 'med')
    const sig = list.map(n => n.key + n.at.getTime() + n.title + n.body).join('|')
    if (sig === last) return
    await setup(); await clear(false)
    if (!on) return
    if (list.length) await LN.schedule({ notifications: list.map(n => ({
      id: n.id, title: n.title, body: n.body, channelId: { med: 'medicine', agenda: 'agenda' }[n.kind] || 'scadenze',
      ...(['med', 'deadline'].includes(n.kind) ? { actionTypeId: n.kind } : {}), schedule: { at: n.at, allowWhileIdle: true }, isExactNotification: n.kind === 'med' || n.kind === 'agenda',
      extra: { kind: n.kind, ref: n.ref, med: n.med, day: n.day, time: n.time },
    })) })
    last = sig
  }
  // Le medicine passano subito alla sveglia Android: una conferma deve fermarla all'istante
  let lastDoses = '', test = null, asking = false
  const meds = () => {
    if (!insists || !on || !state) return
    const doses = planDoses(state, uid)
    if (doses.length && !asking) { asking = true; LN.checkPermissions().then(p => p.display.startsWith('prompt') && ask()).catch(console.error) }
    if (test) doses.unshift(test)
    const sig = JSON.stringify(doses)
    if (sig === lastDoses) return
    lastDoses = sig; Sveglie.sync({ doses }).then(() => dispatchEvent(new Event('mycasa-check'))).catch(e => { lastDoses = ''; console.error(e) })
  }
  const fromNative = async () => {
    if (!insists || !on || !state) return
    const { items } = await Sveglie.taken()
    if (!items.length) return
    for (const x of items) {
      const m = state.meds.find(m => m.id === x.med)
      if (m && !state.medlog.some(l => l.id === x.id)) store.write(takeOps(m, x, uid, x.takenAt)).catch(console.error)
    }
    await Sveglie.saved({ ids: items.map(x => x.id) })
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(() => { busy = busy.then(plan).catch(console.error) }, 1500) }
  // "Presa" toccato dalla notifica: se l'app si sta aprendo aspetta i dati, così la scorta scala una volta sola
  const taps = []
  const flush = () => {
    if (!state) return
    for (const x of taps.splice(0)) {
      const m = state.meds.find(m => m.id === x.med)
      if (m && !state.medlog.some(l => l.id === x.ref)) store.write(takeOps(m, { id: x.ref, day: x.day, time: x.time }, uid)).catch(console.error)
    }
  }
  let asked = false
  const unsub = store.subscribe(s => { state = s; later(); if (s) { meds(); if (!asked) { asked = true; fromNative().catch(console.error) } } if (taps.length) setTimeout(flush) })
  const subs = [
    LN.addListener('localNotificationActionPerformed', ({ actionId, notification: { extra: x } }) => {
      if (!x) return
      if (actionId === 'presa') { taps.push(x); flush() }
      if (actionId === 'letto') store.write([{ op: 'patch', col: 'deadlines', id: x.ref, data: { ['acks.' + uid]: Date.now() } }]).catch(console.error)
    }),
    Native.addListener('resume', () => { later(); lastDoses = ''; meds(); fromNative().catch(console.error) }),
    Native.addListener('backButton', () => { if (!back.current?.()) Native.exitApp() }),
  ]
  // Sveglia di prova: si toglie con "Presa" o riaprendo l'app
  const tryIt = () => { const at = Date.now() + 60000; test = { id: 'prova_' + at, med: 'prova', day: '', time: '', at, title: 'Prova della sveglia', body: 'Funziona. Tocca Presa per fermarla.' }; meds() }
  const back2 = Native.addListener('resume', () => { if (test && test.at < Date.now()) { test = null; meds() } })
  addEventListener('dicasa-notify', later); addEventListener('mycasa-test', tryIt)
  return () => { on = false; clearTimeout(timer); unsub(); removeEventListener('dicasa-notify', later); removeEventListener('mycasa-test', tryIt); back2.then(h => h.remove()); subs.forEach(p => p.then(h => h.remove())) }
}

// ---- Controllo: cosa può impedire alle sveglie di suonare ----
async function check() {
  const granted = (await LN.checkPermissions()).display === 'granted'
  let st = null
  if (insists) try { st = await Sveglie.status() } catch {} // APK precedente: manca il controllo
  return { granted, old: !st?.ringtone, ...st }
}
const ask = async say => {
  const p = await LN.requestPermissions()
  if (p.display === 'granted') { dispatchEvent(new Event('dicasa-notify')); say?.('Promemoria attivati') }
  else if (insists) await Sveglie.fix({ what: 'notifications' }).catch(() => {})
  else say?.('Permesso negato: attiva le notifiche di MyCasa dalle impostazioni di Android.')
  dispatchEvent(new Event('mycasa-check'))
}
function useCheck() {
  const [st, set] = useState(null)
  useEffect(() => {
    if (!native) return
    let on = true
    const f = () => check().then(x => on && set(x)).catch(console.error), l = Native.addListener('resume', f)
    f(); addEventListener('mycasa-check', f)
    return () => { on = false; removeEventListener('mycasa-check', f); l.then(h => h.remove()) }
  }, [])
  return st
}
const problem = st => !st ? null
  : !st.granted || (!st.old && !st.notifications) ? ['off', 'I promemoria sono spenti', 'Senza il permesso di Android le medicine e le scadenze non suonano.', 'Attiva']
  : st.old ? ['old', 'Aggiorna l’app', 'Con il nuovo APK le medicine hanno una vera suoneria, ogni 5 minuti finché non confermi. I dati restano.', 'Scarica']
  : !st.exact ? ['exact', 'Sveglie non puntuali', 'Permetti a MyCasa di usare le sveglie.', 'Permetti']
  : !st.battery ? ['battery', 'Il telefono può bloccare le sveglie', 'Togli MyCasa dal risparmio batteria, così suona anche ad app chiusa.', 'Permetti'] : null

export function Notice({ say }) {
  const p = problem(useCheck())
  if (!p) return null
  const [k, title, text, go] = p
  return <div class="notice" role="alert"><p><strong>{title}</strong>{text}</p>{k === 'old' ? <a class="btn" href={APK}>{go}</a>
    : <button class="btn" onClick={() => k === 'off' ? ask(say) : Sveglie.fix({ what: k }).catch(console.error)}>{go}</button>}</div>
}
export function Settings({ say }) {
  const st = useCheck()
  if (!native) return <p class="hint">I promemoria con suono arrivano dall’app Android. Qui nel browser vedi gli avvisi quando apri la pagina.</p>
  if (!st) return null
  const p = problem(st), next = st.next ? new Date(st.next).toLocaleString('it-IT', { weekday: 'long', hour: '2-digit', minute: '2-digit' }) : 'nessuna'
  return <>{p && <Notice say={say} />}
    {st.granted && !st.old && <div class="upd"><p><strong>Sveglie delle medicine</strong>Prossima: {next}.</p>
      <button class="btn" onClick={() => { dispatchEvent(new Event('mycasa-test')); say('Chiudi l’app: tra un minuto deve suonare') }}>Prova: suona tra 1 minuto</button>
      <button class="btn" onClick={() => Sveglie.fix({ what: 'sound' }).catch(console.error)}>Cambia suoneria</button><p class="hint">Usa il volume della sveglia: si sente anche con il telefono in silenzioso.</p></div>}</>
}
