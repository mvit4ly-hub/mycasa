// La voce di Otto. Sul telefono usa quella italiana di Android (dall'APK con "Voce"), nel browser quella del browser.
import { useState, useEffect } from 'preact/hooks'
import { Capacitor, registerPlugin } from '@capacitor/core'

const native = Capacitor.isNativePlatform(), Voce = registerPlugin('Voce')
export const hasVoice = native ? Capacitor.isPluginAvailable('Voce') : typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined'
const PITCH = 1.55, RATE = 1.06, KEY = 'mycasa-voce'
// Come si legge: "delle 13:00" diventa "delle 13", "8:30" diventa "8 e 30"
export const spoken = t => t.replace(/\u00a0/g, ' ').replace(/\b0?(\d{1,2}):00\b/g, '$1').replace(/\b0?(\d{1,2}):0?(\d{1,2})\b/g, '$1 e $2').replace(/…/g, '')

const hush = () => native ? Voce.zitto().catch(() => {}) : speechSynthesis.cancel()
async function talk(text, asked) {
  if (native) return Voce.parla({ testo: spoken(text), tono: PITCH, velocita: RATE, forza: asked }).catch(() => ({ ok: false, why: 'motore' }))
  const u = new SpeechSynthesisUtterance(spoken(text))
  u.lang = 'it-IT'; u.pitch = PITCH; u.rate = RATE; u.voice = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith('it')) || null
  speechSynthesis.cancel(); speechSynthesis.speak(u)
  return { ok: true }
}
// `sample`: nella prova con due telefoni la voce parte spenta, altrimenti parlerebbero insieme
export function useVoice(sample, say) {
  const [on, set] = useState(() => { if (sample) return false; try { return localStorage.getItem(KEY) !== 'no' } catch { return true } })
  useEffect(() => {
    if (!hasVoice) return
    const hide = () => document.visibilityState === 'hidden' && hush()
    document.addEventListener('visibilitychange', hide)
    return () => { document.removeEventListener('visibilitychange', hide); hush() }
  }, [])
  if (!hasVoice) return null
  const speak = async (text, asked = false) => {
    const r = await talk(text, asked)
    if (asked && !r.ok) say(r.why === 'chiamata' ? 'Otto parla quando finisce la chiamata.' : 'Su questo telefono manca la voce italiana. Si scarica da Impostazioni, cercando “Sintesi vocale”.')
  }
  return { on, speak, hush, toggle: () => {
    const v = !on; set(v)
    if (!sample) try { localStorage.setItem(KEY, v ? 'si' : 'no') } catch {}
    v ? speak('Ciao, sono Otto!', true) : hush()
  } }
}
