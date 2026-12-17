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
      id: n.id, title: n.title, body: n.body, channelId: n.kind === 'med' ? 'medicine' : 'scadenze',
      ...(n.kind === 'stock' ? {} : { actionTypeId: n.kind }), schedule: { at: n.at, allowWhileIdle: true }, isExactNotification: n.kind === 'med',
      extra: { kind: n.kind, ref: n.ref, med: n.med, day: n.day, time: n.time },
    })) })
    last = sig
  }
  // Le medicine passano subito alla sveglia Android: una conferma deve fermarla all'istante
  let lastDoses = ''
  const meds = () => {
    if (!insists || !on || !state) return
    const doses = planDoses(state, uid), sig = JSON.stringify(doses)
    if (sig === lastDoses) return
    lastDoses = sig; Sveglie.sync({ doses }).catch(e => { lastDoses = ''; console.error(e) })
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
  addEventListener('dicasa-notify', later)
  return () => { on = false; clearTimeout(timer); unsub(); removeEventListener('dicasa-notify', later); subs.forEach(p => p.then(h => h.remove())) }
}

export function Settings({ say }) {
  const [st, set] = useState('')
  useEffect(() => { if (native) LN.checkPermissions().then(p => set(p.display)) }, [])
  if (!native) return <p class="hint">I promemoria con suono arrivano dall’app Android. Qui nel browser vedi gli avvisi quando apri la pagina.</p>
  if (st === 'granted') return insists ? <p class="hint">Promemoria attivi. Le medicine suonano ogni 5 minuti finché non confermi.</p>
    : <div class="upd"><p><strong>C’è un aggiornamento da installare</strong>Serve per far suonare le medicine ogni 5 minuti finché non confermi. I dati restano.</p><a class="btn prim wide" href={APK}>Scarica il nuovo APK</a></div>
  return <button class="btn prim" onClick={async () => {
    const p = await LN.requestPermissions(); set(p.display)
    if (p.display === 'granted') { dispatchEvent(new Event('dicasa-notify')); say('Promemoria attivati') }
    else say('Permesso negato: attiva le notifiche di MyCasa dalle impostazioni di Android.')
  }}>Attiva i promemoria su questo telefono</button>
}
