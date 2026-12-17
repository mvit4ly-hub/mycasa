// Casetta illustrata: il cielo segue l'ora, di sera si accendono le finestre.
export const partOf = h => h < 6 ? 'notte' : h < 11 ? 'mattina' : h < 17 ? 'giorno' : h < 21 ? 'sera' : 'notte'
export const greet = h => h < 5 ? 'Buonanotte' : h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera'
const STARS = [[5, 46], [14, 62], [37, 44], [45, 60], [53, 40], [66, 43], [84, 9], [93, 22], [90, 44], [73, 8]]

const Clouds = ({ n }) => [[2, 84, 82, 0], [25, 106, 60, 1], [76, 124, 70, 2]].slice(0, n).map(([x, y, w, i]) =>
  <svg key={i} class={'cl c' + i} style={{ left: x + '%', bottom: y + 'px', width: w + 'px' }} viewBox="0 0 92 46" aria-hidden="true"><path d="M20 44a17 17 0 0 1 1-34A25 25 0 0 1 68 14a15 15 0 0 1 4 30z" fill="#fff" /></svg>)

export function Scene({ hour, children, big, wx }) {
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
  </div>
}
