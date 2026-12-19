// Otto disegnato: di profilo mentre corre, di fronte quando si siede. Le zampe hanno spalla e ginocchio.
import { Lg, Rg } from './luci.jsx'

export const Pelo = () => <defs>
  <Lg id="o-body" c={['#f5c07c', '#e2a055', '#b87434']} /><Rg id="o-head" c={['#fbd093', '#e6a559', '#bd7836']} /><Lg id="o-far" c={['#bd7c3c', '#955a26']} /><Lg id="o-leg" c={['#e2a055', '#eab679', '#fff1da']} />
  <Lg id="o-ear" x2={.5} c={['#a3622f', '#7c431d', '#572b11']} /><Lg id="o-cream" c={['#fffaf0', '#f3dfbf']} /><Rg id="o-muz" c={['#fffdf8', '#f9ead1', '#e3c79c']} /><Rg id="o-nose" cx=".4" cy=".2" c={['#6b5a5a', '#2b2023', '#150e10']} />
  <Rg id="o-eye" cx=".5" cy=".65" r=".6" c={['#8a4d1e', '#3f200d', '#170b05']} /><Lg id="o-tong" c={['#e0607a', '#f58fa0']} /><Lg id="o-col" c={['#4f73f0', '#1f3bab']} /><Lg id="o-scarf" c={['#ee4a5c', '#ab1a2c']} /><Rg id="o-tag" c={['#fff3b0', '#ffd02e', '#c98c00']} />
  <Lg id="o-rain" c={['#ffe770', '#ffcf1f', '#dd9f00']} /><Lg id="o-lens" x2={1} c={['#3a4b86', '#10162e']} />
</defs>
// Una zampa: coscia e stinco girano uno sull'altro
const Leg = ({ x, y, rear, far, d }) => { const f = far ? 'url(#o-far)' : null, k = d + 's'
  return <g class={'lg' + (rear ? ' r' : '')} style={{ transformOrigin: `${x}px ${y}px`, animationDelay: k }}>
    <path d={rear ? `M${x - 11} ${y - 3}c0-11 21-12 22-1 1 8-3 12-4 18-1 5-6 6-10 3-5-4-8-11-8-20z` : `M${x - 8} ${y - 3}c0-9 15-10 15-1 0 7-2 13-3 20-1 4-7 4-8 0-1-7-4-12-4-19z`} fill={f || 'url(#o-body)'} />
    <g class={'lk' + (rear ? ' r' : '')} style={{ transformOrigin: `${x}px ${y + 16}px`, animationDelay: k }}>{rear
      ? <path d={`M${x - 4} ${y + 12}c-2 6-5 9-4 13 1 3 3 7 3 10 0 3 11 4 12 0 0-3-4-4-5-6-1-5 3-9 3-14 0-6-8-7-9-3z`} fill={f || 'url(#o-leg)'} />
      : <path d={`M${x - 4} ${y + 13}c-1 8 0 14 0 21 0 4 11 5 11 1 0-3-3-4-4-6 0-5 1-10 1-16 0-5-8-5-8 0z`} fill={f || 'url(#o-leg)'} />}</g></g> }
// La testa di profilo, anche da sola (per esempio alla guida)
export const Testa = ({ wear }) => <g class="d-nod"><path d="M76 33C81 22 87 13 99 12l10 21c-4 10-11 14-19 14-8-1-14-7-14-14z" fill="url(#o-body)" />
    <path d={wear === 'neve' ? 'M78 27q9 14 24 14' : 'M82 29q7 10 18 11'} fill="none" stroke={wear === 'neve' ? 'url(#o-scarf)' : 'url(#o-col)'} stroke-width={wear === 'neve' ? 9 : 5} stroke-linecap="round" />{wear === 'neve' ? <path class="d-flap" d="M80 29C70 24 62 27 54 23l-3 8c9 5 18 4 27 6z" fill="url(#o-scarf)" /> : <circle cx="96" cy="43" r="4" fill="url(#o-tag)" />}
    {wear === 'pioggia' && <path d="M78 36C75 18 84 3 101 4c8 1 12 5 12 8-9 2-14 8-14 18 0 6-3 10-8 12z" fill="url(#o-rain)" />}
    <path class="d-tong" d="M108 30c0 6 1 11 5 12 4 0 5-5 3-12z" fill="url(#o-tong)" />
    <path d="M89 20C90 11 98 6 106 8c5 1 8 5 10 8 5 1 10 2 12 5 2 4-1 8-6 9-6 2-14 3-20 2-8-1-14-5-13-12z" fill="url(#o-head)" /><path d="M110 19c5-2 14-1 17 2 3 4 0 8-5 9-6 2-12 2-17 1-1-5 1-10 5-12z" fill="url(#o-muz)" />
    <path d="M124 26c-4 3-10 4-16 3" fill="none" stroke="#5a3820" stroke-width="1.4" stroke-linecap="round" /><path d="M122 18c4-2 8 0 7 3-1 3-5 3-7 1-1-1-1-3 0-4z" fill="url(#o-nose)" />
    <circle cx="108" cy="16" r="2.9" fill="url(#o-eye)" /><circle cx="109" cy="15" r=".9" fill="#fff" /><path d="M104 12q4-2 7 0" fill="none" stroke="#a5642b" stroke-width="1.3" stroke-linecap="round" />
    {wear === 'sole' && <g><path d="M102 12h14v4c0 4-3 6-7 6s-7-3-7-6z" fill="url(#o-lens)" /><path d="M90 14l13-1" stroke="#10162e" stroke-width="2" /><path d="M105 14l3 4" stroke="#b9c8ff" stroke-width="1.3" stroke-linecap="round" /></g>}
    <path class="d-ear" d="M97 9c-9 0-14 9-13 21 1 6 6 6 10 1 5-6 8-13 7-19 0-2-2-3-4-3z" fill="url(#o-ear)" />
    {wear === 'neve' && <><path d="M90 13C90 2 99-3 107 1c5 2 7 6 7 10z" fill="url(#o-scarf)" /><path d="M89 14L115 11" stroke="#fff" stroke-width="5.5" stroke-linecap="round" /><circle cx="99" cy="-2" r="4.5" fill="url(#o-cream)" /></>}</g>
export const Corsa = ({ wear }) => <svg class="d-run" viewBox="0 0 130 92"><Pelo /><ellipse class="d-shade" cx="62" cy="89" rx="42" ry="4" fill="#000" opacity=".2" /><g class="d-hop">
  <Leg x={38} y={50} rear far d={-.3} /><Leg x={88} y={50} far d={-.07} />
  <path class="d-tail" d="M30 42C18 41 7 31 5 15c-1-4 3-5 5-2 5 8 14 15 24 18z" fill="url(#o-body)" /><path class="d-tail" d="M6 14c1-4 3-3 4-1 3 5 7 9 12 12-8 0-14-4-16-11z" fill="#fff3dd" />
  <path d="M24 46C24 33 37 29 52 31c14 2 25 0 34-6l14 14c3 12-4 23-16 23-9 0-15-4-24-5-8-1-13 3-21 3-11 0-15-6-15-14z" fill="url(#o-body)" />
  <path d="M100 38c3 13-4 24-16 24-9 0-15-4-24-5 12-1 20-1 27-6 6-4 9-8 13-13z" fill="url(#o-cream)" opacity=".92" />
  <path d="M40 35q8-2 15-.5M62 35q9 0 16-3M33 41q6-3 11-3" fill="none" stroke="#fbd9a6" stroke-width="1.6" stroke-linecap="round" opacity=".8" /><path d="M46 52q5-2 9 0M34 52q4 2 8 1M66 49q5 1 9-1" fill="none" stroke="#a5642b" stroke-width="1.3" stroke-linecap="round" opacity=".55" />
  <Leg x={34} y={50} rear d={-.25} /><Leg x={84} y={50} d={0} />
  {wear === 'pioggia' && <><path d="M27 47c-2-13 8-20 25-18 14 2 25 0 33-6l16 15c3 10-1 17-6 20-12-5-22-7-34-6-14 0-25 2-32 6-1-4-2-7-2-11z" fill="url(#o-rain)" /><path d="M29 57c8-3 18-5 32-5 12 0 22 2 33 6" fill="none" stroke="#c98c00" stroke-width="1.6" /><path d="M44 31q-3 9-1 20M68 31q1 10 3 20" fill="none" stroke="#e3aa10" stroke-width="1.3" opacity=".7" /></>}
  <Testa wear={wear} />
</g></svg>
// Camice aperto con lo stetoscopio: le zampe davanti sono libere, le disegna la scena
const Camice = () => <><path d="M28 104C22 84 26 66 35 57h30c9 9 13 27 7 47-14 5-30 5-44 0z" fill="#fff" /><path d="M43 59l7 20 7-20c-4 3-10 3-14 0z" fill="url(#o-cream)" /><path d="M36 58l14 23 14-23M50 81v26" fill="none" stroke="#c3cfe2" stroke-width="1.600" stroke-linejoin="round" /><circle cx="53.500" cy="90" r="1.400" fill="#8f9ab8" /><circle cx="53.500" cy="99" r="1.400" fill="#8f9ab8" /><path d="M58 88h10v8H58z" fill="none" stroke="#c3cfe2" stroke-width="1.400" /><path d="M63 85v5M60.500 87.500h5" stroke="#e2383f" stroke-width="1.800" /><path d="M37 60c-3 12 0 20 5 22M63 60c2 9 1 13-2 18" fill="none" stroke="#2b3358" stroke-width="2.200" stroke-linecap="round" /><circle cx="43" cy="84" r="4" fill="#dfe7f3" stroke="#2b3358" stroke-width="1.800" /></>
// Otto di fronte, senza il suo riquadro: si può mettere dentro un altro disegno
export const Fronte = ({ wear, medico }) => <><ellipse cx="50" cy="111" rx="38" ry="5" fill="#000" opacity=".2" />
  <path class="d-wag" d="M72 101c12 2 22-6 24-20 1-5-4-6-6-2-4 8-10 12-19 11z" fill="url(#o-body)" />
  <g class="d-breath"><path d="M28 106C16 92 22 70 33 58h34c11 12 17 34 5 48-12 6-32 6-44 0z" fill="url(#o-body)" />
    <path d="M27 82c-12 4-15 20-7 27 6 3 14 1 15-5 1-9 0-17-8-22z" fill="url(#o-head)" /><path d="M73 82c12 4 15 20 7 27-6 3-14 1-15-5-1-9 0-17 8-22z" fill="url(#o-head)" /><ellipse cx="25" cy="109" rx="10" ry="4.6" fill="url(#o-muz)" /><ellipse cx="75" cy="109" rx="10" ry="4.6" fill="url(#o-muz)" />
    <path d="M36 58c4 5 24 5 28 0 4 10 3 19-1 25l-4-2-2 8-4-4-3 8-3-8-4 4-2-8-4 2c-4-6-5-15-1-25z" fill="url(#o-cream)" /><path d="M43 70l2 6M50 72v7M57 70l-2 6" stroke="#d9bd90" stroke-width="1.3" stroke-linecap="round" /></g>
  {medico ? <Camice /> : <><path d="M35 64c-2 14-1 27 0 40 1 5 12 5 13 0 0-13 1-26-1-38z" fill="url(#o-leg)" /><ellipse cx="41" cy="108" rx="8.5" ry="5" fill="url(#o-muz)" /><path d="M38 107v4M42 107v4" stroke="#cfae7d" stroke-width="1.2" stroke-linecap="round" />
  {wear === 'pioggia' && <path d="M29 92C25 78 29 64 36 56h28c7 8 11 22 7 36-13 5-29 5-42 0z" fill="url(#o-rain)" />}{wear === 'pioggia' && <><path d="M50 58v37" stroke="#c98c00" stroke-width="1.5" /><circle cx="54" cy="70" r="1.7" fill="#b57c00" /><circle cx="54" cy="82" r="1.7" fill="#b57c00" /></>}
  <g class="d-arm" style={{ transformOrigin: '60px 68px' }}><path d="M53 64c-1 8 1 16 3 22 1 4 9 4 10 0 2-7 3-15 1-22-2-5-13-5-14 0z" fill={wear === 'pioggia' ? 'url(#o-rain)' : 'url(#o-body)'} />
    <g class="d-fore" style={{ transformOrigin: '61px 86px' }}><path d="M56 83c-1 8-2 14-2 21 0 5 13 5 13 0 0-7 0-14-1-21-1-5-9-5-10 0z" fill="url(#o-leg)" /><ellipse cx="60.5" cy="107" rx="8" ry="5.2" fill="url(#o-muz)" /><path d="M57.5 107v4M62 107v4" stroke="#cfae7d" stroke-width="1.2" stroke-linecap="round" /></g></g></>}
  <path d="M31 56c9 9 29 9 38 0" fill="none" stroke={wear === 'neve' ? 'url(#o-scarf)' : '#2a4bd0'} stroke-width={wear === 'neve' ? 11 : 6} stroke-linecap="round" />{wear !== 'neve' && <path d="M32 55c9 8 27 8 36 0" fill="none" stroke="#7f9bff" stroke-width="1.4" stroke-linecap="round" opacity=".8" />}
  {wear === 'neve' ? <><path d="M59 60c5 8 6 16 5 26l-10 1c1-10-1-18-4-24z" fill="url(#o-scarf)" /><path d="M54 80l10-1M54 84l10-1" stroke="#fff" stroke-width="1.6" /></> : !medico && <><circle cx="50" cy="69" r="6" fill="url(#o-tag)" /><circle cx="50" cy="69" r="3" fill="none" stroke="#9c6b00" stroke-width="1.3" /></>}
  <g class="d-head" style={{ transformOrigin: '50px 56px' }}>{wear === 'pioggia' && <path d="M50 1c20 0 30 14 29 32-1 16-12 26-29 26S22 49 21 33C20 15 30 1 50 1z" fill="url(#o-rain)" />}
    <path d="M50 7c15 0 24 9 24 23 0 10-5 17-12 21-3 6-7 8-12 8s-9-2-12-8c-7-4-12-11-12-21C26 16 35 7 50 7z" fill="url(#o-head)" />
    <path d="M50 8c2 8 3 16 8 22 8 5 9 15 4 21-3 5-7 7-12 7s-9-2-12-7c-5-6-4-16 4-21 5-6 6-14 8-22z" fill="url(#o-cream)" />
    <path d="M36 43c2-6 8-9 14-9s12 3 14 9c1 6-4 10-9 10-2 0-4-1-5-2-1 1-3 2-5 2-5 0-10-4-9-10z" fill="url(#o-muz)" />
    <path class="d-tong" d="M45.5 51.5c0 6 1.5 10.5 4.5 10.5s4.5-4.5 4.5-10.5c-1.5-1-7.5-1-9 0z" fill="url(#o-tong)" /><path d="M50 53v5" stroke="#c9475f" stroke-width="1" stroke-linecap="round" />
    <path d="M50 43v5c-1.5 3.5-7 4-9.5 1M50 48c1.5 3.5 7 4 9.5 1" fill="none" stroke="#4a2c1b" stroke-width="1.7" stroke-linecap="round" /><path d="M43.5 37c0-3 3-4 6.5-4s6.5 1 6.5 4c0 3.5-4 6.5-6.5 6.5S43.5 40.5 43.5 37z" fill="url(#o-nose)" /><path d="M46.5 36q2-1.6 4.5-1.2" stroke="#a99a9a" stroke-width="1.2" fill="none" stroke-linecap="round" />
    <g fill="#c8a678"><circle cx="41" cy="44" r=".7" /><circle cx="43" cy="47" r=".7" /><circle cx="59" cy="44" r=".7" /><circle cx="57" cy="47" r=".7" /></g>
    <g class="d-eye"><circle cx="37.5" cy="28" r="4.3" fill="url(#o-eye)" /><circle cx="62.5" cy="28" r="4.3" fill="url(#o-eye)" /><circle cx="39" cy="26.4" r="1.4" fill="#fff" /><circle cx="64" cy="26.4" r="1.4" fill="#fff" /><circle cx="36.3" cy="29.8" r=".6" fill="#fff" opacity=".7" /><circle cx="61.3" cy="29.8" r=".6" fill="#fff" opacity=".7" /></g>
    <path class="d-brow" d="M33 21q4-3.5 8-1M59 20q4-2.5 8 1" fill="none" stroke="#a5642b" stroke-width="1.9" stroke-linecap="round" />
    <path class="d-ol" d="M32 12c-11-1-18 9-18 24 0 9 4 15 8 14 6-2 8-12 10-21 2-7 4-12 3-15-1-1-2-2-3-2z" fill="url(#o-ear)" /><path class="d-or" d="M68 12c11-1 18 9 18 24 0 9-4 15-8 14-6-2-8-12-10-21-2-7-4-12-3-15 1-1 2-2 3-2z" fill="url(#o-ear)" />
    {wear === 'neve' && <><path d="M25 18C25-1 38-5 50-5S75-1 75 18z" fill="url(#o-scarf)" /><path d="M36-1v14M50-4v17M64-1v14" stroke="#8f1424" stroke-width="1.3" opacity=".5" /><path d="M25 17q25-6 50 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" /><circle cx="50" cy="-7" r="6" fill="url(#o-cream)" /></>}
    {wear === 'sole' && <g><path d="M28 22h19v6c0 5-4 8-9 8-6 0-10-4-10-9zM53 22h19v5c0 5-4 9-10 9-5 0-9-3-9-8z" fill="url(#o-lens)" /><path d="M24 23h52" stroke="#10162e" stroke-width="2.6" stroke-linecap="round" /><path d="M32 25l5 7M57 25l5 7" stroke="#b9c8ff" stroke-width="1.8" stroke-linecap="round" opacity=".85" /></g>}
    {medico && <><path d="M27 15q23-9 46 0" fill="none" stroke="#2b3358" stroke-width="4" stroke-linecap="round" /><circle cx="50" cy="9" r="8.5" fill="#dfe7f3" stroke="#8f9ab8" stroke-width="1.6" /><circle cx="50" cy="9" r="3" fill="#6b7694" /><path d="M44.500 6q2-3 5-3.500" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round" /></>}</g></>
export const Seduto = ({ wear }) => <svg class="d-sit" viewBox="0 0 100 116"><Fronte wear={wear} />
</svg>
