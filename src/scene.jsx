// Casetta illustrata: il cielo segue l'ora, di sera si accendono le finestre.
import { useState } from 'preact/hooks'
export const partOf = h => h < 6 ? 'notte' : h < 11 ? 'mattina' : h < 17 ? 'giorno' : h < 21 ? 'sera' : 'notte'
export const greet = h => h < 5 ? 'Buonanotte' : h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera'
const STARS = [[5, 46], [14, 62], [37, 44], [45, 60], [53, 40], [66, 43], [84, 9], [93, 22], [90, 44], [73, 8]]

export const Clouds = ({ n }) => [[2, 84, 82, 0], [25, 106, 60, 1], [76, 124, 70, 2], [50, 136, 78, 1], [88, 92, 62, 0]].slice(0, n).map(([x, y, w, i]) =>
  <svg key={i} class={'cl c' + i} style={{ left: x + '%', bottom: y + 'px', width: w + 'px' }} viewBox="0 0 92 46" aria-hidden="true"><path d="M20 44a17 17 0 0 1 1-34A25 25 0 0 1 68 14a15 15 0 0 1 4 30z" fill="#fff" /></svg>)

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
  <svg class="d-run" viewBox="0 0 94 60"><g class="d-hop">
    <path class="d-tail" d="M15 27q-13-4-9-17" fill="none" stroke="#d98f45" stroke-width="7" stroke-linecap="round" />
    <g stroke="#c97f3a" stroke-width="7" stroke-linecap="round"><path class="lg a" d="M22 38v15" /><path class="lg b" d="M52 38v15" /></g>
    <rect x="11" y="19" width="54" height="24" rx="12" fill="#e9a55c" /><path d="M22 41a12 5 0 0 0 30 0z" fill="#fff3df" />
    <g stroke="#e9a55c" stroke-width="7" stroke-linecap="round"><path class="lg b" d="M27 38v16" /><path class="lg a" d="M58 38v16" /></g>
    {wear === 'pioggia' && <><path d="M11 34c0-10 5-16 14-16h28c8 0 13 6 12 14l-3 9H15c-3 0-4-3-4-7z" fill="#ffd62e" /><path d="M14 41h48" stroke="#e0a800" stroke-width="3" stroke-linecap="round" /><circle cx="65" cy="18" r="17.5" fill="#ffd62e" /></>}
    <circle cx="68" cy="18" r="14" fill="#e9a55c" /><ellipse cx="80" cy="22" rx="9" ry="6.5" fill="#fff3df" /><circle cx="87" cy="19" r="3.2" fill="#1c2547" /><circle cx="73" cy="14" r="2.4" fill="#1c2547" />
    <path d="M78 28q1 8 6 5 2-2 0-5z" fill="#f2788a" /><path class="d-ear" d="M62 7q-13 0-12 18 8 3 13-9z" fill="#8a4b2a" /><path d="M57 29q5 5 12 3" fill="none" stroke={wear === 'neve' ? '#d3263a' : '#2848c4'} stroke-width={wear === 'neve' ? 8 : 5} stroke-linecap="round" />
    {wear === 'neve' && <><path d="M56 32l-12 3" stroke="#d3263a" stroke-width="6" stroke-linecap="round" /><path d="M55 9c2-11 22-12 25-1z" fill="#d3263a" /><path d="M55 9l25-1" stroke="#fff" stroke-width="5" stroke-linecap="round" /><circle cx="66" cy="-2" r="4" fill="#fff" /></>}
    {wear === 'sole' && <path d="M60 11h22M69 10h10v4a5 5 0 0 1-10 0z" fill="#1c2547" stroke="#1c2547" stroke-width="2" />}
  </g></svg>
  <svg class="d-sit" viewBox="0 0 84 88">
    <path class="d-wag" d="M26 74q-20 0-18-19" fill="none" stroke="#d98f45" stroke-width="8" stroke-linecap="round" />
    <path d="M22 84c-5-28 5-42 19-42s24 14 19 42z" fill="#e9a55c" /><ellipse cx="41" cy="61" rx="10" ry="14" fill="#fff3df" />
    <ellipse cx="25" cy="82" rx="10" ry="5.5" fill="#d98f45" /><ellipse cx="57" cy="82" rx="10" ry="5.5" fill="#d98f45" /><path d="M34 62v18" stroke="#e0984d" stroke-width="9" stroke-linecap="round" /><ellipse cx="33" cy="82" rx="6.5" ry="4.5" fill="#fff3df" />
    <g class="d-paw"><path d="M52 58L68 44" stroke="#e0984d" stroke-width="9.5" stroke-linecap="round" /><circle cx="69" cy="43" r="6.5" fill="#fff3df" /></g>
    {wear === 'pioggia' && <><path d="M21 80c-3-24 6-37 20-37s23 13 20 37q-20 6-40 0z" fill="#ffd62e" /><path d="M41 46v34" stroke="#e0a800" stroke-width="2.4" /><path d="M51 59L66 46" stroke="#f0c400" stroke-width="11" stroke-linecap="round" /><circle cx="69" cy="43" r="6.5" fill="#fff3df" /></>}
    <g class="d-head">{wear === 'pioggia' && <circle cx="41" cy="23" r="25" fill="#ffd62e" />}<circle cx="41" cy="24" r="20" fill="#e9a55c" /><path d="M41 4a20 20 0 0 1 20 20c-6 4-14 1-16-5-1-5-3-10-4-15z" fill="#c97f3a" />
      <path d="M24 10C12 10 10 28 15 37c8 0 11-12 12-22z" fill="#8a4b2a" /><path d="M58 10c12 0 14 18 9 27-8 0-11-12-12-22z" fill="#8a4b2a" />
      <ellipse cx="41" cy="32" rx="11.5" ry="8.5" fill="#fff3df" /><path d="M37 36q4 10 8 0z" fill="#f2788a" /><path d="M41 30v4q-5 4-8 0M41 34q5 4 8 0" fill="none" stroke="#1c2547" stroke-width="1.8" stroke-linecap="round" /><ellipse cx="41" cy="28" rx="4.5" ry="3.2" fill="#1c2547" />
      <g class="d-eye" fill="#1c2547"><circle cx="33" cy="20" r="2.9" /><circle cx="49" cy="20" r="2.9" /></g>
      {wear === 'neve' && <><path d="M22 14C23-4 59-4 60 14z" fill="#d3263a" /><path d="M23 13h36" stroke="#fff" stroke-width="7" stroke-linecap="round" /><circle cx="41" cy="-2" r="5" fill="#fff" /></>}
      {wear === 'sole' && <g fill="#1c2547"><path d="M25 15h14v5a7 7 0 0 1-14 0zM43 15h14v5a7 7 0 0 1-14 0z" /><path d="M22 16h38" stroke="#1c2547" stroke-width="2.6" stroke-linecap="round" /><path d="M28 18l4 5M46 18l4 5" stroke="#8fa6ff" stroke-width="1.8" stroke-linecap="round" /></g>}</g>
    <path d="M28 43q13 8 26 0" fill="none" stroke={wear === 'neve' ? '#d3263a' : '#2848c4'} stroke-width={wear === 'neve' ? 9 : 5.5} stroke-linecap="round" />{wear === 'neve' && <path d="M50 46l5 19" stroke="#d3263a" stroke-width="8" stroke-linecap="round" />}<circle cx="41" cy="52" r="6.5" fill="#ffd62e" /><circle cx="41" cy="52" r="3" fill="none" stroke="#1c2547" stroke-width="1.9" />
  </svg>
  {!page && <span class="d-say">{!says ? 'Ciao, sono Otto!' : !met ? (name ? `Ciao ${name}, sono Otto!` : 'Ciao, sono Otto!') : name ? `Ciao ${name}!` : 'Ciao!'}</span>}
  {m && <span class={'d-say d-two' + (m[0].length > 38 ? ' long' : '') + (m[0].length > 90 ? ' xl' : '')}>{m[0]}</span>}
  </div>
}

// Cosa cambia davanti alla casa con il tempo che fa. Il tempo arriva dal meteo del comune di casa.
const Neve = () => <g><path d="M52 92L114 40a9 9 0 0 1 12 0l62 52" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" /><path d="M60 92v9M78 78v11M164 80v11M181 92v8" stroke="#fff" stroke-width="6" stroke-linecap="round" /><rect x="137" y="35" width="26" height="9" rx="4.5" fill="#fff" />
  <path d="M-1 84a24 24 0 0 1 46 0c1 6-6 8-9 3-3 6-9 6-12 1-3 6-10 6-13 0-4 5-13 3-12-4z" fill="#fff" />
  <g class="w-man"><circle cx="46" cy="150" r="12" fill="#fff" /><circle cx="46" cy="132" r="8.5" fill="#fff" /><path d="M39 137q7 5 14 0" fill="none" stroke="#2848c4" stroke-width="4" stroke-linecap="round" /><path d="M38 125h16M41 125v-8h10v8z" fill="#1c2547" stroke="#1c2547" stroke-width="2.4" stroke-linejoin="round" /><circle cx="43" cy="131" r="1.3" fill="#1c2547" /><circle cx="49" cy="131" r="1.3" fill="#1c2547" /><path d="M46 133l8 1.500-8 1.500z" fill="#ff8a3c" /><circle cx="46" cy="147" r="1.4" fill="#1c2547" /><circle cx="46" cy="153" r="1.4" fill="#1c2547" /></g></g>
const Pozze = () => <g fill="none" stroke="#e6f3ff" stroke-width="1.6">{[[40, 163, 19, 0], [121, 166, 24, .5], [200, 165, 17, 1]].map(([x, y, r, d]) => <g key={x}><ellipse cx={x} cy={y} rx={r} ry="3.6" fill="#9cc7ee" stroke="none" /><ellipse class="w-onda" style={{ animationDelay: -d + 's' }} cx={x - 4} cy={y} rx={r * .55} ry="2.2" /></g>)}</g>
const Fiori = () => <svg class="w-fiori" viewBox="0 0 120 40" aria-hidden="true">{[[10, 12, '#ff8fa3'], [30, 19, '#fff'], [52, 10, '#ffd62e'], [76, 18, '#ff8fa3'], [100, 13, '#fff']].map(([x, y, k], i) => <g key={x} class="tree" style={{ animationDelay: -i * .9 + 's' }}><path d={`M${x} 40V${y}`} stroke="#2c7a4d" stroke-width="2.4" stroke-linecap="round" />{[0, 72, 144, 216, 288].map(a => <circle key={a} cx={x + 4.5 * Math.sin(a / 57.3)} cy={y - 4.5 * Math.cos(a / 57.3)} r="3.6" fill={k} />)}<circle cx={x} cy={y} r="3" fill={k === '#ffd62e' ? '#e8702a' : '#ffb43d'} /></g>)}</svg>
const Foglie = ({ m }) => <div class="w-foglie">{[0, 1, 2, 3, 4].map(i => <svg key={i} viewBox="0 0 20 20" style={{ top: 34 + i * 11 + '%', animationDelay: -i * 2.3 + 's', animationDuration: 8 + i * 1.3 + 's' }}><path d="M2 18C2 7 8 2 18 2c0 10-5 16-16 16zM2 18L12 8" fill={m >= 9 && m <= 12 ? ['#e8702a', '#d9a21b', '#b5532a'][i % 3] : ['#4fae77', '#8bd45e'][i % 2]} stroke="rgb(0 0 0/.18)" /></svg>)}</div>

export function Scene({ month = new Date().getMonth() + 1, hour, children, big, wx, name, says, onTap }) {
  const p = partOf(hour), dark = p === 'sera' || p === 'notte' || ['pioggia', 'temporale', 'neve', 'nebbia'].includes(wx), day = p === 'mattina' || p === 'giorno', wet = wx === 'pioggia' || wx === 'temporale', win = dark ? '#ffdf6b' : '#bfe3ff'
  return <div class={`sky ${p}${big ? ' tall' : ''}${wx ? ' w-' + wx : ''}`}>
    {p === 'notte' && (!wx || wx === 'sole' || wx === 'poco') && <div class="stars" aria-hidden="true">{STARS.map(([x, y], i) => <i key={i} style={{ left: x + '%', top: y + '%' }} />)}</div>}
    {(!wx || wx === 'sole' || wx === 'poco') && <i class="sun" aria-hidden="true" />}
    {wx && wx !== 'sole' && <Clouds n={wx === 'poco' ? 2 : wx === 'nebbia' ? 2 : 5} />}
    {(wx === 'pioggia' || wx === 'temporale' || wx === 'neve') && <i class="fall" aria-hidden="true" />}
    {wet && <i class="fall lento" aria-hidden="true" />}
    {wx === 'temporale' && <><svg class="w-lampo" viewBox="0 0 40 80" aria-hidden="true"><path d="M24 2L6 42h12l-6 34 24-46H22L32 2z" fill="#ffe23d" stroke="#fff" stroke-width="2" stroke-linejoin="round" /></svg><i class="w-luce" aria-hidden="true" /></>}
    {wx === 'nuvole' && <Foglie m={month} />}
    {day && (!wx || wx === 'sole' || wx === 'poco') && <svg class="birds" viewBox="0 0 70 34" aria-hidden="true">{[[4, 18], [26, 7], [44, 21]].map(([x, y], i) => <path key={i} style={{ animationDelay: -i * .23 + 's' }} d={`M${x} ${y}q5-7 10 0q5-7 10 0`} />)}</svg>}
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
      <g class="car"><path d="M184 150c0-5 3-7 7-8l7-11a6 6 0 0 1 5-3h15a6 6 0 0 1 5 3l5 10c5 1 8 3 8 8v7h-52z" fill="#ffd62e" /><path d="M197 141l5-8h7v8zM213 133h5l4 8h-9z" fill={win} /><circle cx="196" cy="157" r="7" fill="#1c2547" /><circle cx="224" cy="157" r="7" fill="#1c2547" /><circle cx="196" cy="157" r="2.5" fill="#fff" /><circle cx="224" cy="157" r="2.5" fill="#fff" />{wx === 'neve' && <path d="M198 131h22" stroke="#fff" stroke-width="6" stroke-linecap="round" />}</g>
      {wx === 'neve' && <Neve />}{wet && <Pozze />}
    </svg>
    {wx === 'sole' && month >= 3 && month <= 10 && <Fiori />}
    {wx === 'nebbia' && <div class="w-nebbie" aria-hidden="true"><i /><i /><i /></div>}
    <Dog name={name} says={says} onTap={onTap} wear={wet ? 'pioggia' : wx === 'neve' ? 'neve' : wx === 'sole' && day ? 'sole' : ''} />
  </div>
}
