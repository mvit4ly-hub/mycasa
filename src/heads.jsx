// Scene animate in cima a ogni sezione, alte come quella della home.
import { Clouds, Dog, Mute } from './scene.jsx'

const Coin = ({ i }) => <g class="p-coin" style={{ animationDelay: -i * 1.2 + 's' }}><circle cx="172" cy="34" r="10" fill="#ffd62e" /><circle cx="172" cy="34" r="6" fill="none" stroke="#e0a800" stroke-width="2.4" /></g>
// Calendario che volta pagina e salvadanaio con le monete che cadono
const Conti = <>
  <rect x="14" y="58" width="94" height="98" rx="16" fill="#fff" /><g fill="#dfe5f6"><circle cx="37" cy="102" r="6" /><circle cx="61" cy="102" r="6" /><circle cx="85" cy="102" r="6" /><circle cx="37" cy="128" r="6" /><circle cx="61" cy="128" r="6" /></g>
  <g class="p-tick"><circle cx="85" cy="128" r="13" fill="#ffd62e" /><path d="M79 128l4 5 8-9" fill="none" stroke="#1c2547" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" /></g>
  <g class="p-flip"><path d="M14 84h94v56a16 16 0 0 1-16 16H30a16 16 0 0 1-16-16z" fill="#eef1fb" /><g fill="#cfd7ee"><circle cx="37" cy="102" r="6" /><circle cx="61" cy="102" r="6" /><circle cx="85" cy="102" r="6" /><circle cx="37" cy="128" r="6" /><circle cx="61" cy="128" r="6" /><circle cx="85" cy="128" r="6" /></g></g>
  <path d="M14 86V74a16 16 0 0 1 16-16h62a16 16 0 0 1 16 16v12z" fill="#ef6a4f" /><path d="M38 50v16M84 50v16" stroke="#1c2547" stroke-width="6" stroke-linecap="round" />
  <Coin i={0} /><Coin i={1} />
  <g class="p-pig"><path class="p-tail" d="M129 112q-12-2-8-12" fill="none" stroke="#f58aa2" stroke-width="5" stroke-linecap="round" /><g fill="#f07f99"><rect x="142" y="136" width="15" height="22" rx="6" /><rect x="188" y="136" width="15" height="22" rx="6" /></g>
    <ellipse cx="173" cy="114" rx="47" ry="34" fill="#ff9fb2" /><path d="M190 88l8-17 14 15z" fill="#f07f99" /><rect x="210" y="104" width="18" height="24" rx="8" fill="#f58aa2" /><circle cx="219" cy="112" r="2" fill="#a83e58" /><circle cx="219" cy="120" r="2" fill="#a83e58" />
    <circle class="p-eye" cx="201" cy="106" r="3.4" fill="#1c2547" /><path d="M160 83h24" stroke="#a83e58" stroke-width="5" stroke-linecap="round" /><path d="M138 124a40 26 0 0 0 50 22" fill="none" stroke="#f58aa2" stroke-width="5" stroke-linecap="round" /></g>
</>
// Sveglia che suona, flacone e pastiglia che saltella
const Medicine = <>
  <g class="p-jump"><g transform="rotate(-28 36 140)"><rect x="8" y="128" width="54" height="25" rx="12.5" fill="#fff" /><path d="M35 128h14.5a12.5 12.5 0 0 1 0 25H35z" fill="#2848c4" /></g><circle cx="26" cy="136" r="2.4" fill="#1c2547" /><circle cx="37" cy="130" r="2.4" fill="#1c2547" /></g>
  <g class="p-bob"><path d="M82 82h62v60a15 15 0 0 1-15 15H97a15 15 0 0 1-15-15z" fill="#ffb43d" /><path d="M128 82h16v60a15 15 0 0 1-15 15h-8c5-3 7-9 7-15z" fill="#ef9820" /><rect x="75" y="58" width="76" height="26" rx="8" fill="#fff" /><path d="M89 64v14M103 64v14M117 64v14M131 64v14" stroke="#dfe3f0" stroke-width="4.5" stroke-linecap="round" /><rect x="82" y="100" width="62" height="38" fill="#fff" /><path class="p-beat" d="M113 107v24M101 119h24" stroke="#d3263a" stroke-width="8" stroke-linecap="round" /></g>
  <g class="p-wave" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M158 78q-6 8-3 18M228 78q6 8 3 18" /></g>
  <g class="p-ring"><path d="M176 148l-7 9M210 148l7 9" stroke="#1c2547" stroke-width="6" stroke-linecap="round" /><circle cx="175" cy="88" r="11" fill="#ffd62e" /><circle cx="211" cy="88" r="11" fill="#ffd62e" /><circle cx="193" cy="121" r="34" fill="#2848c4" /><circle cx="193" cy="121" r="26" fill="#fff" /><path d="M193 121V104M193 121l11 7" stroke="#1c2547" stroke-width="4.5" stroke-linecap="round" /><circle cx="193" cy="121" r="3.4" fill="#d3263a" /></g>
</>
const Wheel = ({ x }) => <g class="p-wheel" style={{ transformOrigin: `${x}px 150px` }}><circle cx={x} cy="150" r="8" fill="#1c2547" /><circle cx={x} cy="150" r="3" fill="#fff" /><path d={`M${x} 143v14`} stroke="#fff" stroke-width="1.6" /></g>
// Banco del mercato e carrello che arriva, si riempie e riparte
const Spesa = <>
  <rect x="112" y="86" width="6" height="72" fill="#c98b4b" /><rect x="222" y="86" width="6" height="72" fill="#c98b4b" /><rect x="112" y="120" width="116" height="38" rx="5" fill="#e0a25c" /><path d="M112 134h116" stroke="#c98b4b" stroke-width="3" />
  <g><circle cx="130" cy="112" r="9" fill="#e8452f" /><circle cx="146" cy="112" r="9" fill="#e8452f" /><circle cx="138" cy="101" r="9" fill="#f2604b" /><circle cx="168" cy="112" r="9" fill="#ffb43d" /><circle cx="184" cy="112" r="9" fill="#ffb43d" /><circle cx="176" cy="101" r="9" fill="#ffc561" /><path d="M198 120c-3-16 5-24 11-28 6 6 11 14 8 28z" fill="#8bd45e" /></g>
  <g class="p-awn"><path d="M110 58h120l10 24H100z" fill="#fff" />{[0, 1, 2].map(i => <path key={i} d={`M${100 + i * 46.6} 82l${6.6 - i * 3.2} -24h20l${-3 - i * 0} 24z`} fill="#ef6a4f" />)}{[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${100 + i * 23.33} 82a11.66 11 0 0 0 23.33 0z`} fill={i % 2 ? '#fff' : '#ef6a4f'} />)}</g>
  <g class="p-cart">
    <g class="p-in a"><rect x="38" y="78" width="13" height="40" rx="6.5" fill="#e8a04c" transform="rotate(12 44 98)" /></g><g class="p-in b"><path d="M54 92l5-9h14l5 9v26H54z" fill="#fff" /><path d="M54 92h24v10H54z" fill="#7cc4ff" /></g><g class="p-in c"><circle cx="33" cy="106" r="10" fill="#e8452f" /></g>
    <path d="M4 92h12l12 44h54" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /><path d="M19 102h72l-9 28H27z" fill="#ffd62e" /><path d="M38 102l3 28M55 102v28M73 102l-3 28M22 115h65" stroke="#e0a800" stroke-width="2.6" /><Wheel x={36} /><Wheel x={76} /></g>
</>
const Heart = ({ x, y, d }) => <path class="p-heart" style={{ animationDelay: d + 's' }} d={`M${x} ${y}c-10-7-13-11-10-15 3-3 8-1 10 2 2-3 7-5 10-2 3 4 0 8-10 15z`} fill="#ff8fa3" />
// Tre persone che salutano, con i cuori che salgono
const Famiglia = <>
  <g class="tree"><path d="M22 158V112" stroke="#7a4a33" stroke-width="7" stroke-linecap="round" /><circle cx="22" cy="92" r="24" fill="#2f9a6a" /><path d="M22 68a24 24 0 0 1 0 48 30 30 0 0 0 0-48z" fill="#23805a" /></g>
  <Heart x={104} y={66} d={0} /><Heart x={148} y={54} d={-1.6} /><Heart x={196} y={64} d={-3.1} />
  <g class="p-nod"><path class="p-arm" d="M66 118L50 98" stroke="#f3c6a0" stroke-width="8" stroke-linecap="round" style={{ transformOrigin: '66px 118px' }} /><path d="M60 158v-30a20 20 0 0 1 40 0v30z" fill="#b69cff" /><circle cx="80" cy="66" r="9" fill="#eef0f6" /><circle cx="80" cy="88" r="18" fill="#f3c6a0" /><path d="M62 88a18 18 0 0 1 36 0c-9-1-14-5-18-11-4 6-9 10-18 11z" fill="#eef0f6" /><g class="p-eye" fill="#1c2547"><circle cx="74" cy="91" r="2.2" /><circle cx="86" cy="91" r="2.2" /></g><path d="M75 98q5 5 10 0" fill="none" stroke="#a8573a" stroke-width="2.4" stroke-linecap="round" /></g>
  <g class="p-nod b"><path d="M120 158v-42a23 23 0 0 1 46 0v42z" fill="#ffd62e" /><circle cx="143" cy="78" r="19" fill="#d99f72" /><path d="M124 82c-3-18 6-25 19-25s22 7 19 25c-3-8-8-11-19-11s-16 3-19 11z" fill="#2a2230" /><g class="p-eye" fill="#1c2547"><circle cx="137" cy="81" r="2.3" /><circle cx="149" cy="81" r="2.3" /></g><path d="M137 88q6 6 12 0" fill="none" stroke="#8a4b2a" stroke-width="2.4" stroke-linecap="round" /></g>
  <g class="p-nod c"><path class="p-arm r" d="M216 128l15-17" stroke="#f3c6a0" stroke-width="7" stroke-linecap="round" style={{ transformOrigin: '216px 128px' }} /><path d="M184 158v-22a18 18 0 0 1 36 0v22z" fill="#4fcf98" /><circle cx="202" cy="104" r="16" fill="#f3c6a0" /><path d="M186 106c-2-14 5-20 16-20s18 6 16 20c-5-3-8-6-10-10-5 5-13 8-22 10z" fill="#7a3b22" /><g class="p-eye" fill="#1c2547"><circle cx="197" cy="107" r="2.1" /><circle cx="208" cy="107" r="2.1" /></g><path d="M198 113q4 4 8 0" fill="none" stroke="#a8573a" stroke-width="2.2" stroke-linecap="round" /></g>
</>
const ART = { scadenze: Conti, medicine: Medicine, spesa: Spesa, famiglia: Famiglia }
// `action`: [testo, cosa fa, icona, etichetta per chi usa la lettura schermo]
export const PageScene = ({ k, says, onTap, voice, children }) => <div class="sky pagina"><Clouds n={3} />{children}
  <svg class="hill far" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50C70 10 130 20 200 46S340 70 400 22V90H0z" /></svg>
  <svg class="hill near" viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34C90 4 180 20 250 28S360 30 400 14V70H0z" /></svg>
  <svg class="house" viewBox="-5 -2 245 172" aria-hidden="true">{ART[k]}</svg><Dog page={k} says={says} onTap={onTap} voice={voice} /><Mute voice={voice} /></div>
