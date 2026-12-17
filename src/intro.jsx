// Presentazione a pagine da scorrere, mostrata al primo avvio e richiamabile da Famiglia.
import { useState, useRef, useEffect } from 'preact/hooks'
import { Scene } from './scene.jsx'

const T = ({ x, y, s = 14, w = 600, f = '#1c2547', a, children }) => <text x={x} y={y} font-size={s} font-weight={w} fill={f} text-anchor={a} font-family="Familjen,Figtree,sans-serif">{children}</text>
const Tick = ({ x, y, r = 11, on = true }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill={on ? '#ffd62e' : '#fff'} stroke={on ? '#ffd62e' : '#b9c0d8'} stroke-width="2.5" />{on && <path d="M-5 0l3.5 4L5-4" fill="none" stroke="#1c2547" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />}</g>
const Art = ({ children }) => <svg viewBox="0 0 360 330" aria-hidden="true">{children}</svg>

const Scadenze = () => <Art>
  <circle cx="180" cy="170" r="150" fill="#fff" opacity=".1" /><circle cx="180" cy="170" r="108" fill="#fff" opacity=".1" />
  <g transform="rotate(-5 180 160)"><rect x="92" y="64" width="176" height="186" rx="24" fill="#12237c" opacity=".35" transform="translate(6 10)" /><rect x="92" y="64" width="176" height="186" rx="24" fill="#fff" /><path d="M92 112V88a24 24 0 0 1 24-24h128a24 24 0 0 1 24 24v24z" fill="#ef6a4f" />
    <g stroke="#1c2547" stroke-width="7" stroke-linecap="round"><path d="M132 54v22M228 54v22" /></g><T x="180" y="98" s="19" w="700" f="#fff" a="middle">Dicembre</T>
    {[...Array(20)].map((_, i) => { const x = 116 + i % 5 * 32, y = 136 + (i / 5 | 0) * 29, k = i === 12; return <g key={i}><circle cx={x} cy={y} r={k ? 15 : 9} fill={k ? '#ffd62e' : '#e8ecf8'} />{k && <T x={x} y={y + 6} s="16" w="700" a="middle">20</T>}</g> })}</g>
  <g class="fl"><rect x="18" y="206" width="158" height="62" rx="19" fill="#fff" /><rect x="29" y="217" width="40" height="40" rx="13" fill="#ffd62e" /><path d="M51 224l-11 15h8l-2 11 12-16h-8z" fill="#1c2547" /><T x="80" y="234" s="16" w="700">Luce</T><T x="80" y="252" s="13" w="500" f="#545c78">Tra 4 giorni</T></g>
  <g class="fl b"><rect x="204" y="244" width="142" height="62" rx="19" fill="#fff" /><g transform="translate(212 254) scale(.82)"><path d="M0 30c0-5 3-7 7-8l7-11a6 6 0 0 1 5-3h15a6 6 0 0 1 5 3l5 10c5 1 8 3 8 8v7H0z" fill="#ef6a4f" /><path d="M13 21l5-8h7v8zM29 13h5l4 8h-9z" fill="#bfe3ff" /><circle cx="12" cy="37" r="7" fill="#1c2547" /><circle cx="40" cy="37" r="7" fill="#1c2547" /></g><T x="264" y="272" s="16" w="700">Revisione</T><T x="264" y="290" s="13" w="500" f="#545c78">A gennaio</T></g>
  <g class="fl b" transform="translate(0 0)"><circle cx="286" cy="62" r="27" fill="#ffd62e" /><path d="M275 70v-9a11 11 0 0 1 22 0v9l4 4h-30zM282 78h8" fill="#1c2547" stroke="#1c2547" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /><circle cx="306" cy="42" r="10" fill="#c3261c" /><T x="306" y="47" s="13" w="700" f="#fff" a="middle">2</T></g>
</Art>
const Medicine = () => <Art>
  <circle cx="180" cy="170" r="150" fill="#fff" opacity=".13" /><circle cx="180" cy="170" r="108" fill="#fff" opacity=".13" />
  <g transform="translate(60 92)"><path d="M10 34h92v104a18 18 0 0 1-18 18H28a18 18 0 0 1-18-18z" fill="#ffb43d" /><path d="M78 34h24v104a18 18 0 0 1-18 18H70c5-3 8-9 8-18z" fill="#ef9820" /><rect y="6" width="112" height="32" rx="10" fill="#fff" /><path d="M18 12v20M34 12v20M50 12v20M66 12v20M82 12v20M97 12v20" stroke="#dfe3f0" stroke-width="5" stroke-linecap="round" /><rect x="10" y="66" width="92" height="56" fill="#fff" /><path d="M56 76v36M38 94h36" stroke="#d3263a" stroke-width="11" stroke-linecap="round" /></g>
  <g transform="translate(236 150)"><path d="M-40-44l-14 12M40-44l14 12" stroke="#1c2547" stroke-width="9" stroke-linecap="round" /><path d="M-38 48l-10 14M38 48l10 14" stroke="#1c2547" stroke-width="9" stroke-linecap="round" /><circle r="60" fill="#1b3cb4" /><circle r="47" fill="#fff" /><path d="M0-38v7M0 31v7M-38 0h7M31 0h7" stroke="#b9c0d8" stroke-width="5" stroke-linecap="round" /><path d="M0 0l-17-17M0 0l0-28" stroke="#1c2547" stroke-width="7" stroke-linecap="round" /><circle r="6" fill="#d3263a" /></g>
  <g class="fl"><g transform="rotate(-28 68 54)"><rect x="34" y="40" width="70" height="30" rx="15" fill="#fff" /><path d="M69 40h20a15 15 0 0 1 0 30H69z" fill="#1b3cb4" /></g></g>
  <g class="fl b"><circle cx="300" cy="58" r="17" fill="#fff" /><path d="M290 64l20-12" stroke="#d3263a" stroke-width="4" stroke-linecap="round" /></g>
  <g class="fl"><rect x="56" y="242" width="248" height="66" rx="21" fill="#fff" /><T x="76" y="282" s="22" w="700">08:00</T><T x="146" y="270" s="16" w="700">Vitamina D</T><T x="146" y="289" s="13" w="500" f="#545c78">Presa da Luca</T><Tick x="276" y="275" r="15" /></g>
</Art>
const Spesa = () => <Art>
  <circle cx="180" cy="170" r="150" fill="#fff" opacity=".12" /><circle cx="180" cy="170" r="108" fill="#fff" opacity=".12" />
  <g transform="translate(28 46)"><g transform="rotate(14 112 40)"><rect x="98" y="-8" width="26" height="120" rx="13" fill="#e8a04c" /><path d="M103 14l15 8M103 34l15 8M103 54l15 8" stroke="#c57c2b" stroke-width="5" stroke-linecap="round" /></g>
    <path d="M28 46l10-18h34l10 18v70H28z" fill="#fff" /><path d="M28 46h54v22H28z" fill="#7cc4ff" /><path d="M38 28h34v-9H38z" fill="#dbe6f7" /><circle cx="92" cy="76" r="24" fill="#e8452f" /><path d="M92 54c0-8 4-13 10-15" stroke="#7a4a33" stroke-width="5" fill="none" stroke-linecap="round" /><path d="M8 90c-4-30 6-44 14-50 10 10 16 26 14 50z" fill="#8bd45e" />
    <path d="M0 88h138l-10 132a16 16 0 0 1-16 15H26a16 16 0 0 1-16-15z" fill="#f2c48d" /><path d="M98 88h40l-10 132a16 16 0 0 1-16 15H88z" fill="#e0aa6c" /><path d="M44 118c0 44 50 44 50 0" stroke="#a8703a" stroke-width="7" fill="none" stroke-linecap="round" /></g>
  <g class="fl"><rect x="176" y="78" width="168" height="190" rx="26" fill="#0c5a39" opacity=".3" transform="translate(5 9)" /><rect x="176" y="78" width="168" height="190" rx="26" fill="#fff" /><T x="196" y="112" s="19" w="700">Spesa</T><rect x="196" y="124" width="128" height="8" rx="4" fill="#e3e8f5" /><rect x="196" y="124" width="64" height="8" rx="4" fill="#1e9a66" />
    {[['Pane', 1], ['Latte', 1], ['Mele', 0], ['Uova', 0]].map(([n, on], i) => <g key={n}><Tick x={208} y={156 + i * 28} r={9} on={!!on} /><T x="228" y={162 + i * 28} s="16" f={on ? '#8a92ad' : '#1c2547'}>{n}</T>{on === 1 && <path d={`M227 ${157 + i * 28}h38`} stroke="#8a92ad" stroke-width="2" />}</g>)}</g>
  <g class="fl b"><rect x="148" y="276" width="190" height="42" rx="21" fill="#ffd62e" /><T x="243" y="303" s="15" w="700" a="middle">Luca è al supermercato</T></g>
</Art>
const Face = ({ x, y, skin, hair, shirt, long, grey }) => <g transform={`translate(${x} ${y})`}><circle r="50" fill="#fff" /><clipPath id={'f' + x}><circle r="45" /></clipPath><g clip-path={`url(#f${x})`}><circle r="45" fill={grey} />
  {long && <path d="M-27-6a27 29 0 0 1 54 0v34h-54z" fill={hair} />}<path d="M-34 52c0-24 14-32 34-32s34 8 34 32z" fill={shirt} /><rect x="-8" y="10" width="16" height="16" rx="7" fill={skin} /><circle cy="-4" r="21" fill={skin} /><path d={long ? 'M-22-4c0-22 10-25 22-25s22 4 22 25c-12 0-22-4-28-12-3 7-9 11-16 12z' : 'M-22-6c-2-20 10-25 23-25 12 0 23 6 21 25-4-8-10-11-22-11s-18 3-22 11z'} fill={hair} /><circle cx="-8" cy="-1" r="2.5" fill="#1c2547" /><circle cx="8" cy="-1" r="2.5" fill="#1c2547" /><path d="M-7 7c4 5 10 5 14 0" stroke="#1c2547" stroke-width="2.5" fill="none" stroke-linecap="round" /></g></g>
const Tag = ({ x, y, w, children }) => <g><rect x={x - w / 2} y={y} width={w} height="32" rx="16" fill="#ffd62e" /><T x={x} y={y + 21} s="15" w="700" a="middle">{children}</T></g>
const Famiglia = () => <Art>
  <circle cx="180" cy="170" r="150" fill="#fff" opacity=".1" /><circle cx="180" cy="170" r="108" fill="#fff" opacity=".1" />
  <path d="M180 180L88 92M180 180l92-88M180 180v70" stroke="#fff" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round" opacity=".8" />
  <g transform="translate(180 168)"><rect x="-37" y="-34" width="74" height="72" rx="22" fill="#ffd62e" /><path d="M-20 2L0-17 20 2v20h-40z" fill="#1b3cb4" stroke="#1b3cb4" stroke-width="5" stroke-linejoin="round" /><path d="M-8 6l6 6 11-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></g>
  <g class="fl"><Face x={80} y={74} skin="#f3c6a0" hair="#7a3b22" shirt="#ef6a4f" grey="#ffe1d8" long /><Tag x={80} y={110} w={98}>Completo</Tag></g>
  <g class="fl b"><Face x={280} y={74} skin="#d99f72" hair="#2a2230" shirt="#1e9a66" grey="#d5f1e2" /><Tag x={280} y={110} w={82}>Lettura</Tag></g>
  <g class="fl"><Face x={180} y={264} skin="#f7d3b5" hair="#cfd3e2" shirt="#2848c4" grey="#dfe7ff" long /><Tag x={180} y={298} w={96}>Semplice</Tag></g>
</Art>

const PAGES = [
  ['casa', 'Benvenuto in MyCasa', 'Bollette, medicine e spesa di tutta la famiglia, in un posto solo. Otto ti ricorda le cose importanti.', null],
  ['blu', 'Le scadenze arrivano prima', 'Inserisci luce, gas, bollo o revisione. MyCasa ti avvisa in anticipo e prepara da sola la scadenza successiva.', Scadenze],
  ['corallo', 'Ogni medicina alla sua ora', 'Scegli orari e giorni. Il telefono avvisa, un tocco conferma che è stata presa.', Medicine],
  ['verde', 'La spesa si fa insieme', 'Chi è a casa scrive cosa manca, chi è al supermercato spunta quello che mette nel carrello.', Spesa],
  ['viola', 'Ognuno ha il suo ruolo', 'C’è chi inserisce e gestisce tutto, chi legge, conferma gli avvisi e spunta la spesa, e chi vuole solo le sue medicine e i tasti per chiamare, a caratteri grandi.', Famiglia],
]
export function Intro({ onDone, last = 'Iniziamo' }) {
  const ref = useRef(), [n, setN] = useState(0), end = n === PAGES.length - 1
  const to = i => { const el = ref.current; el.scrollTo({ left: i * el.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) }
  useEffect(() => {
    const k = e => { if (e.key === 'ArrowRight' && n < PAGES.length - 1) to(n + 1); if (e.key === 'ArrowLeft' && n) to(n - 1) }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [n])
  return <div class="app intro"><div class="pages" ref={ref} onScroll={e => setN(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
    {PAGES.map(([k, t, x, A], i) => <section key={k} class={k + (i === n ? ' on' : '')} aria-label={`Pagina ${i + 1} di ${PAGES.length}`}>
      <div class="art">{A ? <A /> : <Scene hour={new Date().getHours()} big />}</div><div class="say"><h1>{t}</h1><p>{x}</p></div></section>)}
  </div>
    {!end && <button class="skip" onClick={onDone}>Salta</button>}
    <footer><div class="dots">{PAGES.map((p, i) => <button key={i} aria-label={`Vai alla pagina ${i + 1}`} aria-current={i === n ? 'true' : undefined} onClick={() => to(i)}><i /></button>)}</div>
      <button class="btn prim nx" onClick={() => end ? onDone() : to(n + 1)}>{end ? last : 'Avanti'}</button></footer>
  </div>
}
