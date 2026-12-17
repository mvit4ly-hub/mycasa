// Disegni dei riquadri della home
const Hills = () => <svg class="t-hill" viewBox="0 0 320 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30C60 4 120 20 180 30S280 34 320 8V60H0z" fill="#fff" opacity=".1" /><path d="M0 44C70 26 130 48 200 42S290 30 320 34V60H0z" fill="#000" opacity=".1" /></svg>
// Bolletta con le monete
export const PayArt = () => <><Hills /><svg class="t-art pay" viewBox="20 0 76 84" aria-hidden="true">
  <g class="t-bob"><g transform="rotate(8 66 40)"><path d="M42 8h46v62l-7.7-5-7.7 5-7.6-5-7.7 5-7.6-5-7.7 5z" fill="#fff" /><path d="M50 19h20M50 28h30M50 37h30" stroke="#cfd7ee" stroke-width="4" stroke-linecap="round" /><circle cx="76" cy="50" r="9" fill="#ef6a4f" /><path d="M79 46.5a4.5 4.5 0 1 0 0 7M70.5 49h6M70.5 51.8h5" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" /></g></g>
  {[[37, 74], [37, 67], [37, 60]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y + 3} rx="15" ry="6" fill="#e0a800" /><ellipse cx={x} cy={y} rx="15" ry="6" fill="#ffd62e" /></g>)}
  <g class="t-coin"><ellipse cx="37" cy="53" rx="15" ry="6" fill="#ffe37a" /><ellipse cx="37" cy="53" rx="8" ry="3" fill="none" stroke="#e0a800" stroke-width="1.6" /></g>
</svg></>
// Busta della spesa
export const ShopArt = () => <><Hills /><svg class="t-art" viewBox="0 0 76 80" aria-hidden="true">
  <g class="t-pop"><g transform="rotate(14 54 26)"><rect x="48" y="2" width="12" height="44" rx="6" fill="#e8a04c" /><path d="M51 12l6 3M51 21l6 3" stroke="#c57c2b" stroke-width="2.6" stroke-linecap="round" /></g></g><g class="t-pop b"><path d="M18 40C16 26 22 19 27 16c5 5 8 13 6 24z" fill="#8bd45e" /></g><g class="t-pop c"><circle cx="43" cy="34" r="10" fill="#ef4d36" /><path d="M43 24q1-5 5-6" stroke="#2f7d3b" stroke-width="2.6" fill="none" stroke-linecap="round" /></g>
  <path d="M9 37h58l-5 34a8 8 0 0 1-8 7H22a8 8 0 0 1-8-7z" fill="#f6cf9b" /><path d="M52 37h15l-5 34a8 8 0 0 1-8 7H47z" fill="#e3b079" /><path d="M28 47c0 15 20 15 20 0" stroke="#a8703a" stroke-width="3.4" fill="none" stroke-linecap="round" />
</svg></>
// Flacone e pastiglia
export const MedArt = () => <><Hills /><svg class="t-art" viewBox="0 0 76 80" aria-hidden="true">
  <g class="t-bob"><path d="M14 26h36v40a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10z" fill="#ffb43d" /><path d="M41 26h9v40a10 10 0 0 1-10 10h-4c3-2 5-6 5-10z" fill="#ef9820" /><rect x="10" y="10" width="44" height="17" rx="6" fill="#fff" /><path d="M19 14v9M28 14v9M37 14v9M46 14v9" stroke="#dfe3f0" stroke-width="3" stroke-linecap="round" /><rect x="14" y="38" width="36" height="23" fill="#fff" /><path d="M32 42v15M24.5 49.5h15" stroke="#d3263a" stroke-width="5" stroke-linecap="round" /></g>
  <g class="t-pop b"><g transform="rotate(-34 58 62)"><rect x="42" y="55" width="32" height="15" rx="7.5" fill="#fff" /><path d="M58 55h8.5a7.5 7.5 0 0 1 0 15H58z" fill="#2848c4" /></g></g>
</svg></>
// Gli ultimi sei mesi come montagne: più si è speso, più la cima è alta. Il mese in corso ha la bandierina.
export function Mesi({ months, top }) {
  const B = 146, w = 36
  const peaks = months.map((m, i) => ({ ...m, i, x: 41 + i * 47.6, h: m.sum ? Math.max(9, m.sum / top * 100) : 0 })), last = months.length - 1
  return <svg class="monti mesi" viewBox="0 0 320 180" aria-hidden="true">
    <circle class="m-sun" cx="30" cy="26" r="15" /><g class="m-cloud"><path d="M118 34a9 9 0 0 1 1-18 14 14 0 0 1 26 2 8 8 0 0 1 2 16z" /></g>
    {[...peaks].sort((a, b) => b.h - a.h).filter(p => p.h).map(({ m, i, x, h }) => {
      const y = B - h, k = w / h, c = Math.min(22, h * .3), q = Math.min(4, h * .12), r = k * c
      return <g key={m} class={'peak' + (i === last ? ' cur' : '')} style={{ animationDelay: i * 80 + 'ms' }}>
        <path class="m-a" d={`M${x - w} ${B + 4}L${x - k * q} ${y + q}Q${x} ${y - q * .6} ${x + k * q} ${y + q}L${x + w} ${B + 4}z`} />
        <path class="m-b" d={`M${x} ${y + q * .2}L${x + k * q} ${y + q}L${x + w} ${B + 4}H${x + w * .12}L${x - w * .1} ${y + h * .62}L${x + w * .08} ${y + h * .4}z`} />
        {h > 26 && <path class="m-c" d={`M${x - k * q} ${y + q}Q${x} ${y - q * .6} ${x + k * q} ${y + q}L${x + r} ${y + c}L${x + r * .45} ${y + c * .72}L${x + r * .05} ${y + c * 1.15}L${x - r * .45} ${y + c * .75}L${x - r} ${y + c}z`} />}
        {i === last && <g class="m-flag"><path d={`M${x} ${y + 1}V${y - 15}`} /><path d={`M${x} ${y - 15}l-11 4 11 4z`} /></g>}
      </g>
    })}
    <path class="m-land" d="M0 146C50 136 92 150 150 144S262 136 320 145V170a10 10 0 0 1-10 10H10a10 10 0 0 1-10-10z" />
    {peaks.map(p => <g key={p.m} class={p.i === last ? 'now' : ''}><text x={p.x} y="168" class="m-mon">{p.label}</text>{p.sum > 0 && <text x={p.x} y={B - p.h - (p.i === last ? 20 : 7)} class="m-num">{Math.round(p.sum).toLocaleString('it-IT')} €</text>}</g>)}
  </svg>
}
