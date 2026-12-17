// Chiamate con un tocco (dall'APK con "Telefono"). Altrimenti il link apre il tastierino, come sempre.
import { useState, useEffect } from 'preact/hooks'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { cleanPhone, tel } from './logic.js'

const direct = Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Telefono'), Telefono = registerPlugin('Telefono')
let busy = 0
export const callNow = phone => e => {
  if (!direct) return
  e.preventDefault()
  if (Date.now() - busy < 2500) return // due tocchi di fila fanno una chiamata sola
  busy = Date.now()
  Telefono.chiama({ numero: cleanPhone(phone) }).catch(() => { location.href = tel(phone) })
}
// null: niente da chiedere; altrimenti la funzione che chiede il permesso
export function useCallPermission() {
  const [miss, set] = useState(false), look = r => set(!r.permesso)
  useEffect(() => { if (direct) Telefono.stato().then(look, () => {}) }, [])
  return miss ? () => Telefono.permetti().then(look, () => {}) : null
}
