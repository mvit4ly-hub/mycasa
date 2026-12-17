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
