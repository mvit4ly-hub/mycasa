// Casetta illustrata: il cielo segue l'ora, di sera si accendono le finestre.
import { useState, useRef, useEffect } from 'preact/hooks'
import { Corsa, Seduto } from './otto.jsx'
import { Lg, Rg, Albero, Tinte } from './luci.jsx'
import { ART } from './heads.jsx'
import { Pioggia } from './pioggia.jsx'
export const partOf = h => h < 6 ? 'notte' : h < 11 ? 'mattina' : h < 17 ? 'giorno' : h < 21 ? 'sera' : 'notte'
export const greet = h => h < 5 ? 'Buonanotte' : h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera'
// Scorrendo in basso la scena esce dallo schermo: si ferma, per non consumare batteria
export function Sky(props) {
  const r = useRef()
  useEffect(() => {
    if (!window.IntersectionObserver) return
    const o = new IntersectionObserver(([e]) => r.current?.toggleAttribute('data-fermo', !e.isIntersecting)); o.observe(r.current)
    return () => o.disconnect()
  }, [])
  return <div {...props} ref={r} />
}
const STARS = [[5, 46], [14, 62], [37, 44], [45, 60], [53, 40], [66, 43], [84, 9], [93, 22], [90, 44], [73, 8]]

export const Clouds = ({ n }) => [[2, 84, 92, 0], [25, 106, 68, 1], [76, 124, 78, 2], [50, 136, 86, 1], [88, 92, 70, 0]].slice(0, n).map(([x, y, w, i]) =>
  <svg key={i} class={'cl c' + i} style={{ left: x + '%', bottom: y + 'px', width: w + 'px' }} viewBox="0 0 110 54" aria-hidden="true"><defs><Lg id="s-cl" c={['#fff', [.55, '#fdfeff'], [1, '#c3d3ea']]} /><Rg id="s-puff" cx=".42" cy=".3" r=".6" c={['#fff', [1, '#fff', 0]]} /></defs>
    <path d="M18 48C6 48 1 40 4 32c2-7 9-10 15-9 1-10 10-16 19-14C43 2 53-1 62 2c9 3 13 10 13 16 8-3 17 1 19 9 8 0 13 5 12 12-1 6-6 9-13 9z" fill="url(#s-cl)" /><circle cx="36" cy="24" r="16" fill="url(#s-puff)" /><circle cx="59" cy="19" r="18" fill="url(#s-puff)" /><circle cx="84" cy="34" r="12" fill="url(#s-puff)" /><path d="M24 40c8 4 18 3 24-2M62 41c8 3 16 1 20-3" fill="none" stroke="#a9bfde" stroke-width="2" stroke-linecap="round" opacity=".45" /></svg>)

// Otto, il cagnolino: corre dentro, si siede, saluta e riparte. Due disegni che si alternano.
// A ogni giro saluta e poi dice un messaggio diverso, partendo dal più importante.
const turn = {} // a che punto è il giro dei messaggi in ogni pagina
export function Dog({ name, says, onTap, page, wear }) {
  // La prima volta su ogni telefono si presenta
  const [met, setMet] = useState(() => { try { return !!localStorage.getItem('mycasa-otto') } catch { return true } })
  const [n, setN] = useState(() => page ? turn[page] || 0 : 0), m = says?.length ? says[n % says.length] : null
  if (page) turn[page] = n + 1 // tornando qui, il consiglio dopo
  return <div class={'dog' + (m ? ' talks' : '') + (page ? ' giro' : '')} aria-hidden="true" onAnimationIteration={e => {
    if (e.animationName !== 'dog') return
    setN(n + 1)
    if (says && !met) { setMet(true); try { localStorage.setItem('mycasa-otto', '1') } catch {} }
  }} onClick={() => m && onTap?.(m[1], m[2])}>
  <Corsa wear={wear} /><Seduto wear={wear} />
  {!page && <span class="d-say">{!says ? 'Ciao, sono Otto!' : !met ? (name ? `Ciao ${name}, sono Otto!` : 'Ciao, sono Otto!') : name ? `Ciao ${name}!` : 'Ciao!'}</span>}
  {m && <span class={'d-say d-two' + (m[0].length > 38 ? ' long' : '') + (m[0].length > 90 ? ' xl' : '')}>{m[0]}</span>}
  </div>
}

// Cosa cambia davanti alla casa con il tempo che fa. Il tempo arriva dal meteo del comune di casa.
const Neve = () => <g><path d="M52 92L114 40a9 9 0 0 1 12 0l62 52" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" /><path d="M60 92v9M78 78v11M164 80v11M181 92v8" stroke="#fff" stroke-width="6" stroke-linecap="round" /><rect x="137" y="35" width="26" height="9" rx="4.5" fill="#fff" />
  <path d="M-3 84c0-9 6-14 12-14 2-7 8-10 14-10 7 0 12 4 13 10 7 1 12 7 11 14 0 6-7 7-10 2-3 6-9 5-12 0-3 6-10 6-13 0-4 5-15 5-15-2z" fill="url(#h-snow)" />
  <g class="w-man"><ellipse cx="46" cy="162" rx="14" ry="2.5" fill="#3d5a8c" opacity=".25" /><circle cx="46" cy="150" r="12" fill="url(#h-snow)" /><circle cx="46" cy="132" r="8.5" fill="url(#h-snow)" /><path d="M35 146l-9-7M57 146l9-8" stroke="#6d432c" stroke-width="2" stroke-linecap="round" /><path d="M39 137q7 5 14 0" fill="none" stroke="#2848c4" stroke-width="4" stroke-linecap="round" /><path d="M38 125h16M41 125v-8h10v8z" fill="#1c2547" stroke="#1c2547" stroke-width="2.4" stroke-linejoin="round" /><circle cx="43" cy="131" r="1.3" fill="#1c2547" /><circle cx="49" cy="131" r="1.3" fill="#1c2547" /><path d="M46 133l8 1.5-8 1.5z" fill="#ff8a3c" /><circle cx="46" cy="147" r="1.4" fill="#1c2547" /><circle cx="46" cy="153" r="1.4" fill="#1c2547" /></g></g>
const Pozze = () => <g><defs><Lg id="h-acqua" c={['#dcebfa', '#8fb3d6', '#5f86ad']} /><Rg id="h-rifl" cx=".5" cy=".5" r=".5" c={[[0, '#ffe07a', .75], [1, '#ffd24a', 0]]} /></defs>
  <g opacity=".8"><ellipse cx="85" cy="166" rx="11" ry="3.2" fill="url(#h-rifl)" /><ellipse cx="157" cy="166" rx="11" ry="3.2" fill="url(#h-rifl)" /></g>
  {[[38, 163, 20, 0], [121, 168, 27, .5], [201, 168, 20, 1]].map(([x, y, r, d]) => <g key={x}><path d={`M${x - r} ${y}c2-4 ${r * .6}-3 ${r * .9}-3.6s${r * .9}-.4 ${r * 1.1} 2.6-${r * .5} 4.4-${r} 4.4-${r * 1.1}-1-${r}-3.4z`} fill="url(#h-acqua)" /><path d={`M${x - r * .6} ${y - 1}q${r * .5}-2 ${r}-1`} fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".8" />{[0, .75].map(q => <ellipse key={q} class="w-onda" style={{ animationDelay: -d - q + 's' }} cx={x + (q ? r * .35 : -r * .3)} cy={y} rx={r * .4} ry="1.7" fill="none" stroke="#f2f8ff" stroke-width="1" />)}</g>)}</g>
const Fiori = () => <svg class="w-fiori" viewBox="0 0 120 40" aria-hidden="true">{[[10, 12, '#ff8fa3'], [30, 19, '#fff'], [52, 10, '#ffd62e'], [76, 18, '#ff8fa3'], [100, 13, '#fff']].map(([x, y, k], i) => <g key={x} class="tree" style={{ animationDelay: -i * .9 + 's' }}><path d={`M${x} 40V${y}`} stroke="#2c7a4d" stroke-width="2.4" stroke-linecap="round" />{[0, 72, 144, 216, 288].map(a => <circle key={a} cx={x + 4.5 * Math.sin(a / 57.3)} cy={y - 4.5 * Math.cos(a / 57.3)} r="3.6" fill={k} />)}<circle cx={x} cy={y} r="3" fill={k === '#ffd62e' ? '#e8702a' : '#ffb43d'} /></g>)}</svg>
const Foglie = ({ m }) => <div class="w-foglie">{[0, 1, 2, 3, 4].map(i => <svg key={i} viewBox="0 0 20 20" style={{ top: 34 + i * 11 + '%', animationDelay: -i * 2.3 + 's', animationDuration: 8 + i * 1.3 + 's' }}><path d="M2 18C2 7 8 2 18 2c0 10-5 16-16 16zM2 18L12 8" fill={m >= 9 && m <= 12 ? ['#e8702a', '#d9a21b', '#b5532a'][i % 3] : ['#4fae77', '#8bd45e'][i % 2]} stroke="rgb(0 0 0/.18)" /></svg>)}</div>

// La casa, primo posto del paese
const Casa = ({ dark, wx }) => <>
      <g class="smoke" fill="url(#h-puff)">{[0, 1, 2, 3, 4].map(i => <circle key={i} cx="151" cy="33" r="6" />)}</g>
      <ellipse cx="122" cy="163" rx="72" ry="5" fill="#000" opacity=".16" /><ellipse cx="22" cy="161" rx="18" ry="3" fill="#000" opacity=".18" />
      <Albero />
      <rect x="140" y="40" width="20" height="42" fill="url(#h-brick)" /><path d="M140 49h20M140 57h20M140 65h20M147 42v7M154 49v8M146 57v8M153 65v8" stroke="#8c3322" stroke-width="1" opacity=".55" /><rect x="137" y="37" width="26" height="6" rx="1.5" fill="#8f3a2a" /><rect x="137" y="37" width="26" height="2.5" rx="1" fill="#c8664f" />
      <path d="M62 88h84v74H62z" fill="url(#h-wall)" /><path d="M146 88h32v74h-32z" fill="url(#h-side)" /><path d="M62 154h116v8H62z" fill="#b9a58c" /><path d="M62 154h84v8H62z" fill="#cdbba2" /><path d="M72 154v8M86 154v8M100 154v8M140 154v8M156 154v8M170 154v8" stroke="#a08c72" stroke-width="1" /><path d="M62 102h116v6q-58-5-116 0z" fill="#6b4a2a" opacity=".22" />
      <path d="M114 36a9 9 0 0 1 12 0l66 56c4 4 2 10-4 10H52c-6 0-8-6-4-10z" fill="url(#h-roof)" /><path d="M120 34c2 0 4 1 6 2l66 56c4 4 2 10-4 10h-42z" fill="url(#h-roof2)" />
      <g fill="none" stroke="#8f2a18" stroke-width="1.2" opacity=".4"><path d="M100 50q4 3 8 0t8 0 8 0 8 0 8 0M88 61q4 3 8 0t8 0 8 0 8 0 8 0 8 0 8 0M75 72q4 3 8 0t8 0 8 0M133 72q4 3 8 0t8 0 8 0 8 0M62 83q4 3 8 0t8 0 8 0 8 0 8 0M134 83q4 3 8 0t8 0 8 0 8 0 8 0M52 94q4 3 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0" /></g><path d="M116 37L50 93" stroke="#ffc0ab" stroke-width="1.8" stroke-linecap="round" opacity=".75" /><path d="M49 101h142" stroke="#7d2a1b" stroke-width="2.4" stroke-linecap="round" opacity=".6" />
      {dark && <g class="h-luce"><circle cx="85" cy="126" r="30" fill="url(#h-glow)" /><circle cx="157" cy="126" r="30" fill="url(#h-glow)" /><circle cx="120" cy="76" r="20" fill="url(#h-glow)" /></g>}
      <circle cx="120" cy="76" r="11.5" fill="#f3e2c6" /><circle cx="120" cy="76" r="9" fill="url(#h-win)" /><path d="M120 67v18M111 76h18" stroke="#f3e2c6" stroke-width="1.8" />
      <path d="M102 162v-34a18 18 0 0 1 36 0v34z" fill="#efe0c8" /><path d="M105 162v-34a15 15 0 0 1 30 0v34z" fill="url(#h-door)" /><path d="M109 129a11 11 0 0 1 22 0z" fill="url(#h-win)" /><path d="M120 118v11" stroke="#2443b4" stroke-width="1.6" /><g fill="none" stroke="#162a78" stroke-width="1.2" opacity=".7"><rect x="109.5" y="133" width="8.5" height="10" rx="1" /><rect x="122" y="133" width="8.5" height="10" rx="1" /><rect x="109.5" y="146" width="8.5" height="11" rx="1" /><rect x="122" y="146" width="8.5" height="11" rx="1" /></g><circle cx="131" cy="145" r="2" fill="#ffd62e" stroke="#a97a00" stroke-width=".6" /><path d="M99 160h42v4H99z" fill="#d9cdb9" /><path d="M99 160h42v1.4H99z" fill="#fff" opacity=".7" />
      {[74, 146].map(x => <g key={x}><rect x={x - 3} y="111" width="28" height="30" rx="2" fill="#fff" /><rect x={x} y="114" width="22" height="24" fill="url(#h-win)" />{dark ? <path d={`M${x} 114h8q0 14-8 18zM${x + 22} 114h-8q0 14 8 18z`} fill="#fff1c4" opacity=".75" /> : <path d={`M${x + 2} 130l12-14M${x + 7} 134l12-14`} stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round" />}<path d={`M${x + 11} 114v24M${x} 125h22`} stroke="#fff" stroke-width="2" /><path d={`M${x - 4} 141h30v4h-30z`} fill="#9b6337" /><g>{[0, 1, 2, 3, 4].map(i => <circle key={i} cx={x - 1 + i * 6} cy={140 - i % 2} r="3" fill="#3f9b5f" />)}{wx !== 'neve' && [0, 1, 2, 3].map(i => <circle key={i} cx={x + 2 + i * 6} cy={138 - i % 2 * 1.5} r="2" fill={['#ff5f75', '#ffd24a'][i % 2]} />)}</g></g>)}
      <g><circle cx="176" cy="156" r="8" fill="url(#h-leaf2)" /><circle cx="68" cy="156" r="8" fill="url(#h-leaf2)" /><circle cx="60" cy="158" r="6" fill="url(#h-leaf)" /><circle cx="184" cy="158" r="6" fill="url(#h-leaf)" /></g>
      <g class="car"><ellipse cx="210" cy="164" rx="30" ry="3" fill="#000" opacity=".25" /><path d="M182 151c0-6 3-8 9-9l8-11c2-2 4-3 6-3h12c3 0 5 1 7 3l8 11c5 1 7 4 7 9v5c0 1-1 2-2 2h-53c-1 0-2-1-2-2z" fill="url(#h-car)" /><path d="M195 142l6-9c1-1 2-2 4-2h4v11zM212 131h5c2 0 3 1 4 2l6 9h-15z" fill="url(#h-win)" /><path d="M183 149h55" stroke="#b97f00" stroke-width="1" opacity=".7" /><path d="M190 143q20-2 42 0" stroke="#fffbd0" stroke-width="1.4" fill="none" opacity=".9" /><path d="M210.5 143v14M214 146h4" stroke="#b97f00" stroke-width="1" stroke-linecap="round" /><ellipse cx="236" cy="148" rx="2.4" ry="2.8" fill="#fffef0" stroke="#c9a53a" stroke-width=".6" /><rect x="182" y="146" width="3" height="5" rx="1.5" fill="#d93a2c" /><path d="M180 155h8M230 155h10" stroke="#6b7389" stroke-width="2.6" stroke-linecap="round" />
        {[196, 224].map(x => <g key={x}><circle cx={x} cy="157" r="7.5" fill="url(#h-tyre)" /><g class="c-ruota"><circle cx={x} cy="157" r="4.2" fill="url(#h-rim)" /><path d={`M${x} 153v8M${x - 3.5} 155l7 4M${x + 3.5} 155l-7 4`} stroke="#6d7690" stroke-width="1" /></g></g>)}{wx === 'neve' && <path d="M200 128q10-5 22 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" />}</g>
      {wx === 'neve' && <Neve />}
</>
const POSTI = { oggi: Casa, ...ART }, ORDINE = ['oggi', 'scadenze', 'medicine', 'spesa', 'famiglia']
// Profilo delle colline: si ripete uguale a ogni schermata, così passando da un posto all'altro non ha interruzioni
const colle = { lontano: u => 60 + 17 * Math.sin(6.2832 * u - .15) + 5 * Math.sin(18.85 * u + .8), vicino: u => 46 + 8 * Math.sin(6.2832 * u) + 2 * Math.sin(12.566 * u + 1) }
const profilo = (f, n, H) => { let d = `M0 ${H}`; for (let i = 0; i <= n * 40; i++) d += `L${i * 2.5} ${(H - f(i / 40)).toFixed(1)}`; return d + `L${n * 100} ${H}z` }
const LONTANO = profilo(colle.lontano, 3, 110), VICINO = profilo(colle.vicino, 1, 80)
const MONTI = 'M0 90V60L14 34 22 44 38 12 50 34 58 26 72 48 84 30 100 60 112 38 124 50 140 16 154 40 164 30 180 52 190 40 200 60V90z'
// Quel che si intravede sulle colline in fondo: la casa rossa, il campanile, il mulino e i pini
const Pino = () => <path d="M6 22v-5M6 0l5 7H8.5l4 6H9l4 5H-1l4-5H-.5l4-6H1z" fill="currentColor" stroke="currentColor" stroke-width=".8" />
const Casetta = ({ dark }) => <><path d="M4 12h18v13H4z" fill="#f3e3c6" /><path d="M13 1L1 13h24z" fill="#cf4f38" /><path d="M18 3h3v6h-3z" fill="#a8402c" /><path d="M11 18h4v7h-4z" fill="#2c4cc0" /><path d="M6 15h3v3H6zM17 15h3v3h-3z" fill={dark ? '#ffd75e' : '#8fc3ea'} /></>
const Campanile = ({ dark }) => <><path d="M12 20h22v18H12z" fill="#e9dcc6" /><path d="M10 21l13-9 13 9z" fill="#b5654a" /><path d="M3 14h10v24H3z" fill="#f4e9d6" /><path d="M2 14l6-13 6 13z" fill="#a8523a" /><path d="M6 17h4v5H6z" fill="#5a4636" /><circle cx="8" cy="27" r="2" fill={dark ? '#ffd75e' : '#fff'} stroke="#8a7458" stroke-width=".6" /><path d="M20 29h5v9h-5z" fill="#7a5238" /></>
const Mulino = () => <><path d="M11 18h12l3 24H8z" fill="#efe3cf" /><path d="M10 18q7-9 14 0z" fill="#8f5a3c" /><path d="M15 34h4v8h-4z" fill="#7a5238" /><g class="pale">{[0, 90, 180, 270].map(a => <path key={a} d="M17 17h4V1h-4z" fill="#fff8ea" stroke="#8a6a4c" stroke-width=".7" transform={`rotate(${a} 17 17)`} />)}<circle cx="17" cy="17" r="1.8" fill="#6d4a33" /></g></>
const FONDO = [[.645, 26, 26, Casetta], [1.02, 37, 39, Campanile], [1.45, 34, 43, Mulino], [1.83, 26, 26, Casetta], ...[.04, .09, .3, .74, .78, .93, 1.13, 1.17, 1.33, 1.56, 1.6, 1.71, 1.95, 2.03, 2.2, 2.26, 2.44, 2.5].map((u, i) => [u, 10 + i % 3 * 2, 18 + i % 3 * 4, Pino])]
const tuft = x => `M${x} 0q-1-5-4-7M${x} 0q0-6 1-9M${x} 0q1-4 4-6`
const Posto = ({ k, i, dark, wx, wet }) => { const P = POSTI[k]
  return <div class="posto" style={{ left: i * 100 + '%' }}><svg class="hill near" viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true"><path d={VICINO} /><path d={VICINO} fill="url(#s-hill)" /></svg>
    <svg class="erba" viewBox="0 0 400 14" aria-hidden="true">{[14, 62, 118, 133, 188, 236, 291, 305, 352, 388].map((x, n) => <path key={x} d={tuft(x)} transform={`translate(0 ${10 + (n * 5) % 4})`} />)}</svg><i class="strada" />
    <svg class={'house' + (k === 'oggi' ? '' : ' scena')} viewBox="-5 -2 245 172" aria-hidden="true"><Tinte dark={dark} />{P && <P dark={dark} wx={wx} />}{P && wet && <Pozze />}</svg></div> }
const dove = {} // l'ultimo posto visto, per ogni schermo
const tiro = {} // di quanti pixel il dito aveva già spostato il paese, quando si cambia pagina scorrendo

// Scorrere con il dito sul paese: la scena segue il dito e, lasciandola abbastanza in là, si passa alla pagina accanto.
// Lo scorrimento in verticale resta del telefono (touch-action: pan-y)
function useScorri(qui, slot, occupato, go) {
  const r = useRef({}), [accanto, setAccanto] = useState(0)
  if (!go) return [0, {}]
  const giu = e => { if (e.isPrimary && !e.button) r.current = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0, passi: [] } }
  const muovi = e => {
    const g = r.current, el = e.currentTarget
    if (g.id !== e.pointerId) return
    if (!g.on) {
      const dx = e.clientX - g.x, dy = e.clientY - g.y
      if (Math.hypot(dx, dy) < 9) return
      if (Math.abs(dx) < Math.abs(dy) * 1.2) { r.current = {}; return }
      g.on = true; g.x = e.clientX; g.segue = !occupato; try { el.setPointerCapture(e.pointerId) } catch {}
      if (g.segue) { el.removeAttribute('data-torna'); el.setAttribute('data-tira', '') }
    }
    const w = el.clientWidth, raw = e.clientX - g.x, verso = raw < 0 ? 1 : -1
    g.next = ORDINE[qui + verso]; g.d = g.next ? Math.max(-w, Math.min(w, raw)) : raw * .2
    g.passi = [...g.passi.filter(p => e.timeStamp - p[0] < 90), [e.timeStamp, e.clientX]]
    if (g.segue) { setAccanto(verso); el.style.setProperty('--tx', g.d + 'px') }
  }
  const su = e => {
    const g = r.current, el = e.currentTarget
    if (g.id !== e.pointerId) return
    r.current = {}
    if (!g.on) return
    r.current.ferma = Date.now()
    const [a] = g.passi, vel = a && e.timeStamp > a[0] ? (e.clientX - a[1]) / (e.timeStamp - a[0]) : 0, svelto = Math.abs(vel) > .35 && vel * g.d > 0 && Math.abs(g.d) > 18
    const contro = Math.abs(vel) > .35 && vel * g.d < 0
    if (e.type === 'pointerup' && g.next && !contro && (svelto || Math.abs(g.d) > el.clientWidth * .3)) { tiro[slot] = g.segue ? g.d : 0; return go(g.next) }
    el.removeAttribute('data-tira'); el.setAttribute('data-torna', ''); el.style.setProperty('--tx', '0px')
  }
  // Dopo uno scorrimento il dito non deve anche "toccare" Otto o un pulsante
  return [accanto, { onPointerDown: giu, onPointerMove: muovi, onPointerUp: su, onPointerCancel: su, onClickCapture: e => { if (Date.now() - (r.current.ferma || 0) < 350) { e.stopPropagation(); e.preventDefault() } } }]
}

export function Scene({ k = 'oggi', slot = '', month = new Date().getMonth() + 1, hour, children, big, wx, name, says, onTap, go }) {
  const p = partOf(hour), dark = p === 'sera' || p === 'notte' || ['pioggia', 'temporale', 'neve', 'nebbia'].includes(wx), day = p === 'mattina' || p === 'giorno', wet = wx === 'pioggia' || wx === 'temporale', clear = !wx || wx === 'sole' || wx === 'poco'
  // Cambiando pagina la telecamera parte dal posto di prima e scorre fino a quello nuovo
  const qui = ORDINE.indexOf(k), [da] = useState(() => { const d = big ? k : dove[slot] || k; if (!big) dove[slot] = k; return d }), [muove, fermo] = useState(da !== k), prima = ORDINE.indexOf(da), lato = Math.sign(qui - prima)
  const [parti] = useState(() => { const t = tiro[slot] || 0; if (!big) delete tiro[slot]; return t }), [accanto, dita] = useScorri(qui, slot, muove, big ? null : go)
  // Se il telefono ha le animazioni spente, la fine non arriva da sola
  useEffect(() => { if (muove) { const t = setTimeout(() => fermo(false), 1500); return () => clearTimeout(t) } }, [])
  return <Sky class={`sky ${p}${k === 'oggi' ? '' : ' pagina'}${big ? ' tall' : ''}${wx ? ' w-' + wx : ''}${muove ? ' muove' : ''}${parti ? ' dito' : ''}${go && !big ? ' scorri' : ''}`} {...dita} style={{ '--da': prima, '--a': qui, '--lato': lato, '--tiro': parti + 'px' }} onAnimationEnd={e => e.animationName === 'pan' && fermo(false)}>
    {p === 'notte' && clear && <div class="stars" aria-hidden="true">{STARS.map(([x, y], i) => <i key={i} style={{ left: x + '%', top: y + '%' }} />)}</div>}
    {muove && <i class="tinta prima" data-k={da} aria-hidden="true" />}<i class="tinta" data-k={k} aria-hidden="true" />
    {clear && <i class="sun" aria-hidden="true" />}
    <svg class="montagne" viewBox="0 0 200 90" preserveAspectRatio="none" aria-hidden="true"><path d={MONTI} /><path class="cime" d="M38 12l-6 11 4-2 3 3 3-4 4 5zM140 16l-6 10 4-1 3 3 2-4 4 4zM14 34l-4 7 4-2 3 3 2-2z" /></svg>
    {wx && wx !== 'sole' && <Clouds n={wx === 'poco' || wx === 'nebbia' ? 2 : 5} />}
    {wx === 'neve' && <i class="fall" aria-hidden="true" />}
    {wet && <i class="cupo" aria-hidden="true" />}
    {wx === 'temporale' && <><svg class="w-lampo" viewBox="0 0 40 80" aria-hidden="true"><path d="M24 2L6 42h12l-6 34 24-46H22L32 2z" fill="#ffe23d" stroke="#fff" stroke-width="2" stroke-linejoin="round" /></svg><i class="w-luce" aria-hidden="true" /></>}
    {wx === 'nuvole' && <Foglie m={month} />}
    {day && clear && <svg class="birds" viewBox="0 0 70 34" aria-hidden="true">{[[4, 18], [26, 7], [44, 21]].map(([x, y], i) => <path key={i} style={{ animationDelay: -i * .23 + 's' }} d={`M${x} ${y}q5-7 10 0q5-7 10 0`} />)}</svg>}
    {children}
    <div class="lontano" aria-hidden="true"><svg class="hill far" viewBox="0 0 300 110" preserveAspectRatio="none"><defs><Lg id="s-hill" c={[[0, '#fff', .3], [.35, '#fff', .04], [1, '#001b2e', .22]]} /></defs><path d={LONTANO} /><path d={LONTANO} fill="url(#s-hill)" /></svg>
      {FONDO.map(([u, w, h, F], i) => <svg key={i} class="fondo" viewBox={F === Pino ? '-2 0 16 22' : `0 0 ${w} ${h}`} style={{ left: u / 3 * 100 + '%', width: w + 'px', height: h + 'px', bottom: colle.lontano(u) - 4 + 'px' }}><F dark={dark} /></svg>)}</div>
    <div class="mondo">{muove && <Posto key={da} k={da} i={-lato} dark={dark} wx={wx} wet={wet} />}{accanto !== 0 && !muove && <Posto key={'v' + accanto} k={ORDINE[qui + accanto]} i={accanto} dark={dark} wx={wx} wet={wet} />}<Posto key={k} k={k} i={0} dark={dark} wx={wx} wet={wet} /></div>
    {wx === 'sole' && month >= 3 && month <= 10 && <Fiori />}
    {wx === 'nebbia' && <div class="w-nebbie" aria-hidden="true"><i /><i /><i /></div>}
    {wet && <><i class="velo" aria-hidden="true" /><Pioggia key={k} posto={k} forte={wx === 'temporale'} /></>}
    <Dog name={name} says={says} onTap={onTap} page={k === 'oggi' ? undefined : k} wear={wet ? 'pioggia' : wx === 'neve' ? 'neve' : wx === 'sole' && day ? 'sole' : ''} />
  </Sky>
}
