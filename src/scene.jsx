// Casetta illustrata: il cielo segue l'ora, di sera si accendono le finestre.
import { useState, useEffect, useRef } from 'preact/hooks'
import { Icon } from './ui.jsx'
export const partOf = h => h < 6 ? 'notte' : h < 11 ? 'mattina' : h < 17 ? 'giorno' : h < 21 ? 'sera' : 'notte'
export const greet = h => h < 5 ? 'Buonanotte' : h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera'
const STARS = [[5, 46], [14, 62], [37, 44], [45, 60], [53, 40], [66, 43], [84, 9], [93, 22], [90, 44], [73, 8]]

export const Clouds = ({ n }) => [[2, 84, 82, 0], [25, 106, 60, 1], [76, 124, 70, 2]].slice(0, n).map(([x, y, w, i]) =>
  <svg key={i} class={'cl c' + i} style={{ left: x + '%', bottom: y + 'px', width: w + 'px' }} viewBox="0 0 92 46" aria-hidden="true"><path d="M20 44a17 17 0 0 1 1-34A25 25 0 0 1 68 14a15 15 0 0 1 4 30z" fill="#fff" /></svg>)

// Otto, il cagnolino: corre dentro, si siede, saluta e riparte. Due disegni che si alternano.
// A ogni giro saluta e poi dice un messaggio diverso, partendo dal più importante.
// Pulsante per zittire Otto
export const Mute = ({ voice }) => voice && <button class={'mute' + (voice.on ? '' : ' off')} aria-label={voice.on ? 'Zittisci Otto' : 'Fai parlare Otto'} onClick={voice.toggle}><Icon n={voice.on ? 'voice' : 'mute'} s={21} /></button>
const told = new Map(), AGAIN = 30 * 6e4 // la stessa frase non la ripete prima di mezz'ora
// Parla quando compare la vignetta: segue l'animazione, che si ferma con una scheda aperta
function useTalk(ref, text, voice, from) {
  const now = useRef(); now.current = { text, voice }
  useEffect(() => {
    let last = -1
    const t = setInterval(() => {
      const { text, voice } = now.current, el = ref.current
      if (!voice?.on || !text || !el || document.visibilityState === 'hidden' || el.closest('[inert]')) return
      const a = el.getAnimations?.().find(x => x.animationName === 'dog'), at = a ? (a.currentTime - 1500) / 38000 : from
      const i = Math.floor(at), part = at - i
      if (at < 0 || i === last || part < from || part > .3) return
      last = i
      if (Date.now() - (told.get(text) || 0) < AGAIN) return
      told.set(text, Date.now()); voice.speak(text)
    }, 300)
    return () => { clearInterval(t); now.current.voice?.hush() }
  }, [])
}
const turn = {} // a che punto è il giro dei messaggi in ogni pagina
export function Dog({ name, says, onTap, page, voice }) {
  const ref = useRef()
  // La prima volta su ogni telefono si presenta
  const [met, setMet] = useState(() => { try { return !!localStorage.getItem('mycasa-otto') } catch { return true } })
  const [n, setN] = useState(() => page ? turn[page] || 0 : 0), m = says?.length ? says[n % says.length] : null
  useTalk(ref, m && (page || n || !name ? m[0] : `Ciao ${name}! ${m[0]}`), voice, page ? .084 : .16)
  if (page) turn[page] = n + 1 // tornando qui, il consiglio dopo
  return <div class={'dog' + (m ? ' talks' : '') + (page ? ' giro' : '')} ref={ref} aria-hidden="true" onAnimationIteration={e => {
    if (e.animationName !== 'dog') return
    setN(n + 1)
    if (says && !met) { setMet(true); try { localStorage.setItem('mycasa-otto', '1') } catch {} }
  }} onClick={e => m && (voice?.on && !e.target.closest('.d-say') ? voice.speak(m[0], true) : onTap?.(m[1], m[2]))}>
  <svg class="d-run" viewBox="0 0 94 60"><g class="d-hop">
    <path class="d-tail" d="M15 27q-13-4-9-17" fill="none" stroke="#d98f45" stroke-width="7" stroke-linecap="round" />
    <g stroke="#c97f3a" stroke-width="7" stroke-linecap="round"><path class="lg a" d="M22 38v15" /><path class="lg b" d="M52 38v15" /></g>
    <rect x="11" y="19" width="54" height="24" rx="12" fill="#e9a55c" /><path d="M22 41a12 5 0 0 0 30 0z" fill="#fff3df" />
    <g stroke="#e9a55c" stroke-width="7" stroke-linecap="round"><path class="lg b" d="M27 38v16" /><path class="lg a" d="M58 38v16" /></g>
    <circle cx="68" cy="18" r="14" fill="#e9a55c" /><ellipse cx="80" cy="22" rx="9" ry="6.5" fill="#fff3df" /><circle cx="87" cy="19" r="3.2" fill="#1c2547" /><circle cx="73" cy="14" r="2.4" fill="#1c2547" />
    <path d="M78 28q1 8 6 5 2-2 0-5z" fill="#f2788a" /><path class="d-ear" d="M62 7q-13 0-12 18 8 3 13-9z" fill="#8a4b2a" /><path d="M57 29q5 5 12 3" fill="none" stroke="#2848c4" stroke-width="5" stroke-linecap="round" />
  </g></svg>
  <svg class="d-sit" viewBox="0 0 84 88">
    <path class="d-wag" d="M26 74q-20 0-18-19" fill="none" stroke="#d98f45" stroke-width="8" stroke-linecap="round" />
    <path d="M22 84c-5-28 5-42 19-42s24 14 19 42z" fill="#e9a55c" /><ellipse cx="41" cy="61" rx="10" ry="14" fill="#fff3df" />
    <ellipse cx="25" cy="82" rx="10" ry="5.5" fill="#d98f45" /><ellipse cx="57" cy="82" rx="10" ry="5.5" fill="#d98f45" /><path d="M34 62v18" stroke="#e0984d" stroke-width="9" stroke-linecap="round" /><ellipse cx="33" cy="82" rx="6.5" ry="4.5" fill="#fff3df" />
    <g class="d-paw"><path d="M52 58L68 44" stroke="#e0984d" stroke-width="9.5" stroke-linecap="round" /><circle cx="69" cy="43" r="6.5" fill="#fff3df" /></g>
    <g class="d-head"><circle cx="41" cy="24" r="20" fill="#e9a55c" /><path d="M41 4a20 20 0 0 1 20 20c-6 4-14 1-16-5-1-5-3-10-4-15z" fill="#c97f3a" />
      <path d="M24 10C12 10 10 28 15 37c8 0 11-12 12-22z" fill="#8a4b2a" /><path d="M58 10c12 0 14 18 9 27-8 0-11-12-12-22z" fill="#8a4b2a" />
      <ellipse cx="41" cy="32" rx="11.5" ry="8.5" fill="#fff3df" /><path d="M37 36q4 10 8 0z" fill="#f2788a" /><path d="M41 30v4q-5 4-8 0M41 34q5 4 8 0" fill="none" stroke="#1c2547" stroke-width="1.8" stroke-linecap="round" /><ellipse cx="41" cy="28" rx="4.5" ry="3.2" fill="#1c2547" />
      <g class="d-eye" fill="#1c2547"><circle cx="33" cy="20" r="2.9" /><circle cx="49" cy="20" r="2.9" /></g></g>
    <path d="M28 43q13 8 26 0" fill="none" stroke="#2848c4" stroke-width="5.5" stroke-linecap="round" /><circle cx="41" cy="52" r="6.5" fill="#ffd62e" /><circle cx="41" cy="52" r="3" fill="none" stroke="#1c2547" stroke-width="1.9" />
  </svg>
  {!page && <span class="d-say">{!says ? 'Ciao, sono Otto!' : !met ? (name ? `Ciao ${name}, sono Otto!` : 'Ciao, sono Otto!') : name ? `Ciao ${name}!` : 'Ciao!'}</span>}
  {m && <span class={'d-say d-two' + (m[0].length > 38 ? ' long' : '') + (m[0].length > 90 ? ' xl' : '')}>{m[0]}</span>}
  </div>
}

export function Scene({ hour, children, big, wx, name, says, onTap, voice }) {
  const p = partOf(hour), dark = p === 'sera' || p === 'notte', win = dark ? '#ffdf6b' : '#bfe3ff'
  return <div class={`sky ${p}${big ? ' tall' : ''}${wx ? ' w-' + wx : ''}`}>
    {p === 'notte' && (!wx || wx === 'sole' || wx === 'poco') && <div class="stars" aria-hidden="true">{STARS.map(([x, y], i) => <i key={i} style={{ left: x + '%', top: y + '%' }} />)}</div>}
    {(!wx || wx === 'sole' || wx === 'poco') && <i class="sun" aria-hidden="true" />}
    {wx && wx !== 'sole' && <Clouds n={wx === 'poco' ? 1 : 3} />}
    {(wx === 'pioggia' || wx === 'temporale' || wx === 'neve') && <i class="fall" aria-hidden="true" />}
    {(p === 'mattina' || p === 'giorno') && (!wx || wx === 'sole' || wx === 'poco') && <svg class="birds" viewBox="0 0 70 34" aria-hidden="true">{[[4, 18], [26, 7], [44, 21]].map(([x, y], i) => <path key={i} style={{ animationDelay: -i * .23 + 's' }} d={`M${x} ${y}q5-7 10 0q5-7 10 0`} />)}</svg>}
    {children}
    <svg class="hill far" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50C70 10 130 20 200 46S340 70 400 22V90H0z" /></svg>
    <svg class="hill near" viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34C90 4 180 20 250 28S360 30 400 14V70H0z" /></svg>
    <svg class="house" viewBox="-5 -2 245 172" aria-hidden="true">
      <g class="smoke" fill="#fff">{[0, 1, 2, 3, 4].map(i => <circle key={i} cx="151" cy="33" r="6" />)}</g>
      <g class="tree"><path d="M22 160V112" stroke="#7a4a33" stroke-width="7" stroke-linecap="round" /><circle cx="22" cy="92" r="24" fill="#2f9a6a" /><path d="M22 68a24 24 0 0 1 0 48 30 30 0 0 0 0-48z" fill="#23805a" /></g>
      <rect x="140" y="40" width="20" height="42" rx="3" fill="#c9503c" />
      <path d="M62 88h116v66a8 8 0 0 1-8 8H70a8 8 0 0 1-8-8z" fill="#fff6e6" /><path d="M146 88h32v66a8 8 0 0 1-8 8h-24z" fill="#f3dfc2" />
      <path d="M114 36a9 9 0 0 1 12 0l66 56a6 6 0 0 1-4 10H52a6 6 0 0 1-4-10z" fill="#ef6a4f" /><path d="M120 34a9 9 0 0 1 6 2l66 56a6 6 0 0 1-4 10h-42z" fill="#d9543b" />
      <circle cx="120" cy="76" r="10" fill={win} stroke="#fff6e6" stroke-width="4" />
      <path d="M106 162v-34a14 14 0 0 1 28 0v34z" fill="#2848c4" /><circle cx="127" cy="141" r="2.5" fill="#ffd62e" />
      <g fill={win} stroke="#fff" stroke-width="4"><rect x="74" y="114" width="22" height="24" rx="5" /><rect x="146" y="114" width="22" height="24" rx="5" /></g>
      <g class="car"><path d="M184 150c0-5 3-7 7-8l7-11a6 6 0 0 1 5-3h15a6 6 0 0 1 5 3l5 10c5 1 8 3 8 8v7h-52z" fill="#ffd62e" /><path d="M197 141l5-8h7v8zM213 133h5l4 8h-9z" fill={win} /><circle cx="196" cy="157" r="7" fill="#1c2547" /><circle cx="224" cy="157" r="7" fill="#1c2547" /><circle cx="196" cy="157" r="2.5" fill="#fff" /><circle cx="224" cy="157" r="2.5" fill="#fff" /></g>
    </svg>
    <Dog name={name} says={says} onTap={onTap} voice={voice} /><Mute voice={voice} />
  </div>
}
