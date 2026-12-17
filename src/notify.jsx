// Promemoria sul telefono. Ogni telefono programma da solo le proprie sveglie
// a partire dai dati sincronizzati: suonano anche senza rete e ad app chiusa.
import { useState, useEffect } from 'preact/hooks'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications as LN } from '@capacitor/local-notifications'
import { App as Native } from '@capacitor/app'
import { planNotifications, takeOps } from './logic.js'

export const native = Capacitor.isNativePlatform()

export async function clear() {
  if (!native) return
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
    const list = planNotifications(state, uid)
    const sig = list.map(n => n.key + n.at.getTime() + n.title + n.body).join('|')
    if (sig === last) return
    await setup(); await clear()
    if (!on) return
    if (list.length) await LN.schedule({ notifications: list.map(n => ({
      id: n.id, title: n.title, body: n.body, channelId: n.kind === 'med' ? 'medicine' : 'scadenze',
      ...(n.kind === 'stock' ? {} : { actionTypeId: n.kind }), schedule: { at: n.at, allowWhileIdle: true }, isExactNotification: n.kind === 'med',
      extra: { kind: n.kind, ref: n.ref, med: n.med, day: n.day, time: n.time },
    })) })
    last = sig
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
  const unsub = store.subscribe(s => { state = s; later(); if (taps.length) setTimeout(flush) })
  const subs = [
    LN.addListener('localNotificationActionPerformed', ({ actionId, notification: { extra: x } }) => {
      if (!x) return
      if (actionId === 'presa') { taps.push(x); flush() }
      if (actionId === 'letto') store.write([{ op: 'patch', col: 'deadlines', id: x.ref, data: { ['acks.' + uid]: Date.now() } }]).catch(console.error)
    }),
    Native.addListener('resume', later),
    Native.addListener('backButton', () => { if (!back.current?.()) Native.exitApp() }),
  ]
  addEventListener('dicasa-notify', later)
  return () => { on = false; clearTimeout(timer); unsub(); removeEventListener('dicasa-notify', later); subs.forEach(p => p.then(h => h.remove())) }
}

export function Settings({ say }) {
  const [st, set] = useState('')
  useEffect(() => { if (native) LN.checkPermissions().then(p => set(p.display)) }, [])
  if (!native) return <p class="hint">I promemoria con suono arrivano dall’app Android. Qui nel browser vedi gli avvisi quando apri la pagina.</p>
  if (st === 'granted') return <p class="hint">Promemoria attivi su questo telefono.</p>
  return <button class="btn prim" onClick={async () => {
    const p = await LN.requestPermissions(); set(p.display)
    if (p.display === 'granted') { dispatchEvent(new Event('dicasa-notify')); say('Promemoria attivati') }
    else say('Permesso negato: attiva le notifiche di MyCasa dalle impostazioni di Android.')
  }}>Attiva i promemoria su questo telefono</button>
}
