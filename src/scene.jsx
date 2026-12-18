// Casetta illustrata: il cielo segue l'ora, di sera si accendono le finestre.
import { useState, useRef, useEffect } from 'preact/hooks'
import { Corsa, Seduto } from './otto.jsx'
import { Lg, Rg } from './luci.jsx'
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
// Colline con luce sul crinale, cespugli lontani e fili d'erba
const tuft = x => `M${x} 0q-1-5-4-7M${x} 0q0-6 1-9M${x} 0q1-4 4-6`
export const Hills = ({ plain }) => <>
  <svg class="hill far" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><defs><Lg id="s-hill" c={[[0, '#fff', .3], [.35, '#fff', .04], [1, '#001b2e', .22]]} /></defs><path d="M0 50C70 10 130 20 200 46S340 70 400 22V90H0z" /><path d="M0 50C70 10 130 20 200 46S340 70 400 22V90H0z" fill="url(#s-hill)" /></svg>
  <svg class="hill near" viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34C90 4 180 20 250 28S360 30 400 14V70H0z" /><path d="M0 34C90 4 180 20 250 28S360 30 400 14V70H0z" fill="url(#s-hill)" /></svg>
  {!plain && <svg class="erba" viewBox="0 0 400 14" aria-hidden="true">{[14, 62, 118, 133, 188, 236, 291, 305, 352, 388].map((x, i) => <path key={x} d={tuft(x)} transform={`translate(0 ${10 + (i * 5) % 4})`} />)}</svg>}</>
// Albero con tronco, rami e chioma a ciuffi
export const Albero = () => <g class="tree"><path d="M18 160c2-12 2-26 1-44h7c0 18 1 32 4 44q-6-3-12 0z" fill="url(#h-trunk)" /><path d="M22 122L11 106M23 118l10-14" stroke="#6d432c" stroke-width="3" stroke-linecap="round" /><g class="fronde"><circle cx="9" cy="100" r="14" fill="url(#h-leaf2)" /><circle cx="36" cy="100" r="14" fill="url(#h-leaf2)" /><circle cx="22" cy="104" r="14" fill="url(#h-leaf2)" /><circle cx="12" cy="85" r="15" fill="url(#h-leaf)" /><circle cx="33" cy="84" r="15" fill="url(#h-leaf)" /><circle cx="22" cy="74" r="14" fill="url(#h-leaf)" /><g fill="#b9ecae" opacity=".55"><ellipse cx="10" cy="78" rx="3" ry="1.5" transform="rotate(-30 10 78)" /><ellipse cx="19" cy="67" rx="3" ry="1.5" transform="rotate(-25 19 67)" /><ellipse cx="30" cy="77" rx="3" ry="1.5" transform="rotate(-30 30 77)" /><ellipse cx="24" cy="88" rx="3" ry="1.5" transform="rotate(20 24 88)" /></g></g></g>
export const AlberoLuci = () => <><Lg id="h-trunk" x2={1} y2={0} c={['#a06a48', '#7a4a33', '#50301f']} /><Rg id="h-leaf" c={['#7ed391', '#37a06a', '#1d7450']} /><Rg id="h-leaf2" c={['#3f9f6c', '#1f7650', '#14573b']} /></>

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

export function Scene({ month = new Date().getMonth() + 1, hour, children, big, wx, name, says, onTap }) {
  const p = partOf(hour), dark = p === 'sera' || p === 'notte' || ['pioggia', 'temporale', 'neve', 'nebbia'].includes(wx), day = p === 'mattina' || p === 'giorno', wet = wx === 'pioggia' || wx === 'temporale', win = dark ? '#ffdf6b' : '#bfe3ff'
  return <Sky class={`sky ${p}${big ? ' tall' : ''}${wx ? ' w-' + wx : ''}`}>
    {p === 'notte' && (!wx || wx === 'sole' || wx === 'poco') && <div class="stars" aria-hidden="true">{STARS.map(([x, y], i) => <i key={i} style={{ left: x + '%', top: y + '%' }} />)}</div>}
    {(!wx || wx === 'sole' || wx === 'poco') && <i class="sun" aria-hidden="true" />}
    {wx && wx !== 'sole' && <Clouds n={wx === 'poco' ? 2 : wx === 'nebbia' ? 2 : 5} />}
    {wx === 'neve' && <i class="fall" aria-hidden="true" />}
    {wet && <i class="cupo" aria-hidden="true" />}
    {wx === 'temporale' && <><svg class="w-lampo" viewBox="0 0 40 80" aria-hidden="true"><path d="M24 2L6 42h12l-6 34 24-46H22L32 2z" fill="#ffe23d" stroke="#fff" stroke-width="2" stroke-linejoin="round" /></svg><i class="w-luce" aria-hidden="true" /></>}
    {wx === 'nuvole' && <Foglie m={month} />}
    {day && (!wx || wx === 'sole' || wx === 'poco') && <svg class="birds" viewBox="0 0 70 34" aria-hidden="true">{[[4, 18], [26, 7], [44, 21]].map(([x, y], i) => <path key={i} style={{ animationDelay: -i * .23 + 's' }} d={`M${x} ${y}q5-7 10 0q5-7 10 0`} />)}</svg>}
    {children}
    <Hills />
    <svg class="house" viewBox="-5 -2 245 172" aria-hidden="true">
      <defs><AlberoLuci /><Lg id="h-wall" c={['#fffaf0', '#f8e9cf']} /><Lg id="h-side" c={['#eed9b8', '#d9bd92']} /><Lg id="h-roof" c={['#f58468', '#dc5238', '#b83c27']} /><Lg id="h-roof2" c={['#d9563d', '#a93420']} /><Lg id="h-brick" x2={1} y2={0} c={['#d5694f', '#a8402c']} /><Lg id="h-door" x2={1} y2={0} c={['#3d63e0', '#2443b4', '#1b3389']} />
        <Lg id="h-win" x2={1} c={dark ? ['#fff6c4', '#ffdc62', '#ffb83a'] : ['#e9f7ff', '#a6d3f5', '#6fabdf']} /><Rg id="h-glow" cx=".5" cy=".5" r=".5" c={[[0, '#ffdf6b', .65], [1, '#ffdf6b', 0]]} /><Lg id="h-car" c={['#fff08a', '#ffcf24', '#e09c00']} /><Rg id="h-tyre" cx=".5" cy=".5" r=".5" c={['#4b5270', '#20263f', '#0f1326']} /><Lg id="h-rim" c={['#fff', '#b9c1d3']} /><Rg id="h-puff" c={['#fff', '#dfe6f2']} /><Rg id="h-snow" c={['#fff', '#eaf2ff', '#bdcfec']} /></defs>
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
      {wx === 'neve' && <Neve />}{wet && <Pozze />}
    </svg>
    {wx === 'sole' && month >= 3 && month <= 10 && <Fiori />}
    {wx === 'nebbia' && <div class="w-nebbie" aria-hidden="true"><i /><i /><i /></div>}
    {wet && <><i class="velo" aria-hidden="true" /><Pioggia forte={wx === 'temporale'} /></>}
    <Dog name={name} says={says} onTap={onTap} wear={wet ? 'pioggia' : wx === 'neve' ? 'neve' : wx === 'sole' && day ? 'sole' : ''} />
  </Sky>
}
