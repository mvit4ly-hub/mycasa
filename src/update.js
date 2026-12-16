// App di prova: le schermate arrivano da Internet. Se c'è una versione nuova
// si ricarica da sola, ma mai mentre si sta scrivendo.
import { Capacitor } from '@capacitor/core'
export function watchUpdates() {
  if (!Capacitor.isNativePlatform() || location.hostname === 'localhost') return
  let fresh = false
  const check = async () => {
    if (document.hidden) return
    try { fresh ||= (await (await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' })).json()).v !== __VER__ } catch { return }
    const busy = document.querySelector('.sheet') || (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) && document.activeElement.value)
    if (fresh && !busy) location.replace(`./?v=${Date.now()}`)
  }
  setInterval(check, 20000); document.addEventListener('visibilitychange', check); check()
}
