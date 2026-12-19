// I due disegni animati con Otto: il camioncino della spesa e il dottore giocoliere. Non si fermano mai, tranne quando non si vedono.
import { useEffect, useRef } from 'preact/hooks'
import { Pelo, Testa, Fronte } from './otto.jsx'
import * as L from './logic.js'

// Il riquadro della scena: fuori dallo schermo le animazioni vanno in pausa, così non consumano batteria
function Scenetta({ k, children }) {
  const r = useRef()
  useEffect(() => { if (!window.IntersectionObserver) return; const o = new IntersectionObserver(([e]) => r.current?.toggleAttribute('data-ferma', !e.isIntersecting)); o.observe(r.current); return () => o.disconnect() }, [])
  return <div ref={r} class={'carr ' + k}><svg viewBox="0 0 320 172" aria-hidden="true">{children}</svg></div>
}
const stato = (sel, x) => sel ? sel === x ? ' su' : ' giu' : ''

// ---------- Spesa: il camioncino ----------
const ALBERO = (x, y, s, k) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-2 0h4v-14h-4z" fill="#8a5d3a" /><circle cy="-22" r="12" fill={k} /><circle cx="-7" cy="-15" r="8" fill={k} /><circle cx="7" cy="-15" r="8" fill={k} /><circle cx="-4" cy="-26" r="4" fill="#fff" opacity=".2" /></g>
const CASA = (x, w, h, a, b, n) => <g key={x}><path d={`M${x} ${134 - h}h${w}v${h}h-${w}z`} fill={a} /><path d={`M${x - 4} ${134 - h}l${w / 2 + 4}-15 ${w / 2 + 4} 15z`} fill={b} />{n ? <><path d={`M${x + 3} ${134 - h + 22}h${w - 6}v8a3 3 0 0 1-${(w - 6) / 3} 0 3 3 0 0 1-${(w - 6) / 3} 0 3 3 0 0 1-${(w - 6) / 3} 0z`} fill={b} /><path d={`M${x + 6} ${134 - h + 34}h${w - 12}v${h - 40}h-${w - 12}z`} fill="#fff3c4" /></> : <><path d={`M${x + 6} ${134 - h + 8}h8v9h-8zM${x + w - 14} ${134 - h + 8}h8v9h-8z`} fill="#fff3c4" /><path d={`M${x + w / 2 - 5} 134v-15a5 5 0 0 1 10 0v15z`} fill={b} /></>}</g>
const Paese = ({ o }) => <g transform={`translate(${o})`}>{CASA(8, 42, 44, '#ffe0b5', '#d9573c')}{ALBERO(72, 134, .9, '#4fa968')}{CASA(96, 54, 40, '#f7b7a3', '#17845a', 1)}{ALBERO(172, 134, 1.1, '#3f9560')}{CASA(192, 38, 54, '#cfe0ff', '#4456b0')}<path d="M252 134v-52q0-6 7-6" fill="none" stroke="#4a5472" stroke-width="3" stroke-linecap="round" /><circle cx="262" cy="78" r="4" fill="#ffe27a" />{CASA(274, 40, 38, '#ffeaa8', '#b8512a', 1)}</g>
const CARICO = [[122, 72], [86, 92], [158, 90], [122, 108]]
export function Camioncino({ l, sel, onPick }) {
  const max = l[0]?.n || 1
  return <Scenetta k="furgo">
    <Pelo /><defs><linearGradient id="f-c" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8fd0ff" /><stop offset="1" stop-color="#e6f6ff" /></linearGradient><linearGradient id="f-r" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff6b57" /><stop offset="1" stop-color="#c92d2a" /></linearGradient></defs>
    <rect width="320" height="172" fill="url(#f-c)" />
    <g class="f-raggi" style={{ transformOrigin: '282px 30px' }}>{[...Array(10)].map((_, i) => <path key={i} d="M282 8v-9" stroke="#ffcf3a" stroke-width="3" stroke-linecap="round" transform={`rotate(${i * 36} 282 30)`} />)}</g><circle cx="282" cy="30" r="14" fill="#ffd23a" />
    <g class="f-nuvole" fill="#fff" opacity=".92">{[0, 320].map(o => <g key={o} transform={`translate(${o})`}><path d="M30 44a8 8 0 0 1 1-16 13 13 0 0 1 25 2 7 7 0 0 1 1 14z" /><path d="M176 30a6 6 0 0 1 1-12 10 10 0 0 1 19 2 5 5 0 0 1 1 10z" /></g>)}</g>
    <g class="f-colline">{[0, 320].map(o => <path key={o} transform={`translate(${o})`} d="M0 118C40 84 80 88 120 108S220 84 260 98 300 120 320 118V150H0z" fill="#a5d9a0" />)}</g>
    <g class="f-paese"><Paese o={0} /><Paese o={320} /></g>
    <path d="M0 132h320v40H0z" fill="#6ebb6a" /><path d="M0 141h320v25H0z" fill="#5a6480" /><path d="M0 141h320M0 166h320" stroke="#e9edf7" stroke-width="1.500" opacity=".5" />
    <g class="f-strisce"><path d="M0 155h400" stroke="#fff" stroke-width="2.600" stroke-dasharray="22 18" opacity=".9" /></g>
    {/* Il dosso passa sotto le ruote proprio quando il camioncino salta */}
    <path class="f-dosso" d="M0 163q9-9 18 0z" fill="#ffc933" stroke="#2b3358" stroke-width="1.200" />
    <g class="f-arriva"><ellipse cx="160" cy="163" rx="104" ry="4.500" fill="#000" opacity=".2" />
      <g class="f-fumo" fill="#fff">{[0, 1, 2].map(i => <circle key={i} cx="48" cy="146" r="5" style={{ animationDelay: -i * .4 + 's', transformOrigin: '48px 146px' }} />)}</g>
      <g class="f-salta"><g class="f-trema">
        <path d="M56 96h134v30H56z" fill="#7c2420" />
        {[...l].map((x, i) => [x, i]).reverse().map(([x, i]) => { const [px, py] = CARICO[i], r = 29 + 23 * (x.n / max)
          return <g key={x.id} class={'f-p' + stato(sel, x)} onClick={() => onPick(x.id)}><g class={'f-b' + (i ? '' : ' re')} style={{ animationDelay: -i * .23 + 's', transformOrigin: `${px}px ${py}px` }}><text x={px} y={py + r * .36} font-size={r}>{L.emojiOf(x.name, x.cat)}</text></g></g> })}
        {/* Otto alla guida, con gli occhiali e la sciarpa al vento */}
        <path class="f-sciarpa" d="M207 92c-12-5-20 2-31-4l-3 9c11 6 22 0 33 4z" fill="#3458e0" />
        <path d="M192 118c-2-16 4-28 14-30h14c8 4 11 16 10 30z" fill="url(#o-body)" /><path d="M210 92c8 4 14 12 16 26h-14c-4-8-5-18-2-26z" fill="url(#o-cream)" />
        <g transform="translate(115 54) scale(1.04)"><Testa wear="sole" /></g>
        <path d="M246 112l9-19" stroke="#2b3358" stroke-width="3" stroke-linecap="round" /><ellipse cx="243" cy="106" rx="4" ry="10" fill="none" stroke="#2b3358" stroke-width="3" transform="rotate(24 243 106)" />
        <path d="M50 112h138v30H50z" fill="url(#f-r)" /><path d="M50 112h138v5H50z" fill="#fff" opacity=".28" />{[74, 98, 122, 146, 170].map(x => <path key={x} d={`M${x} 119v21`} stroke="#8f1f1c" stroke-width="1.600" opacity=".5" />)}
        <path d="M186 108h62c16 1 24 8 26 20v14h-88z" fill="url(#f-r)" /><path d="M190 112h54c12 1 19 5 22 11" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round" opacity=".35" /><path d="M192 116h38v22h-38z" fill="none" stroke="#8f1f1c" stroke-width="1.500" opacity=".6" /><path d="M222 124h5" stroke="#ffe9a3" stroke-width="2.400" stroke-linecap="round" />
        <path d="M251 108l8-20" stroke="#cfe6ff" stroke-width="3.500" stroke-linecap="round" />
        {/* L'osso di Otto sulla fiancata */}
        <path d="M108 125a4 4 0 1 0-4 4 4 4 0 1 0 4 4h26a4 4 0 1 0 4-4 4 4 0 1 0-4-4z" fill="#fff3dd" />
        <circle cx="270" cy="126" r="4.500" fill="#fff6c9" stroke="#e39a00" stroke-width="1.300" /><path class="f-faro" d="M275 122l30-6v24l-30-9z" fill="#fff3a8" /><path d="M46 139h232" stroke="#3a4260" stroke-width="6" stroke-linecap="round" /></g></g>
      {[86, 238].map(x => <g key={x} class="f-ruota" style={{ transformOrigin: `${x}px 148px` }}><circle cx={x} cy="148" r="14" fill="#1d2238" /><circle cx={x} cy="148" r="7.500" fill="#e3e9f5" />{[0, 60, 120].map(a => <path key={a} d={`M${x - 6.500} 148h13`} stroke="#8f9ab8" stroke-width="2" transform={`rotate(${a} ${x} 148)`} />)}<circle cx={x} cy="148" r="2" fill="#e2383f" /><path d={`M${x} 136.500a11.500 11.500 0 0 1 9 4`} stroke="#5b6479" stroke-width="1.800" fill="none" /></g>)}
    </g>
    <g class="f-vento" stroke="#fff" stroke-width="2" stroke-linecap="round">{[[300, 62, 0], [290, 84, .5], [310, 104, .9]].map(([x, y, d]) => <path key={y} d={`M${x} ${y}h22`} style={{ animationDelay: d + 's' }} />)}</g>
    <g class="f-prato">{[0, 160, 320].map(o => <g key={o} transform={`translate(${o})`}>{[[14, '#ff8fb1'], [66, '#ffd23a'], [104, '#fff']].map(([x, k]) => <g key={x}><path d={`M${x} 173v-6`} stroke="#2f7d46" stroke-width="1.600" /><circle cx={x} cy="167" r="2.600" fill={k} /></g>)}<path d="M34 173l3-7 3 7zM132 173l3-8 3 8z" fill="#3f9560" /></g>)}</g>
  </Scenetta>
}

// ---------- Farmaci: il dottore giocoliere ----------
const GIRO = 3.8
// Una pastiglia in volo: sale da sinistra, passa sopra la testa e torna bassa davanti al camice
function Pastiglia({ i, n, quota, conta, tinta: [a, b], cls, onPick }) {
  const s = .78 + .5 * quota, d = { animationDelay: -(i * GIRO / n) + 's' }, p = i / n
  return <g class={'g-x' + cls} style={{ ...d, '--sx': 104 + 112 * Math.min(1, p / .7) + 'px' }} onClick={onPick}><g class="g-y" style={{ ...d, '--sy': 118 - 88 * Math.sin(Math.min(1, p / .7) * Math.PI) + 'px' }}><g class="g-s"><g transform={`scale(${s})`}>
    <g class="g-r" style={{ animationDuration: 1.5 + i * .35 + 's' }}><rect x="-21" y="-10" width="42" height="20" rx="10" fill="#fff" /><path d="M0-10h11a10 10 0 0 1 0 20H0z" fill={b} /><rect x="-21" y="-10" width="42" height="20" rx="10" fill="none" stroke={b} stroke-width="1.800" /><path d="M-11-5.500h24" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".65" /><path d="M-14 5.500h10" stroke={a} stroke-width="2" stroke-linecap="round" opacity=".6" /></g>
    {conta > 0 && <><circle r="9.500" fill="#fff" stroke={b} stroke-width="2" /><text y="4.400" font-size="12.500">{conta}</text></>}</g></g></g></g>
}
export function Giocoliere({ l, sel, onPick, tinte }) {
  const v = l.length ? l : [0, 1, 2].map(t => ({ id: 'v' + t, n: 0, t })), max = l[0]?.n || 1, battito = { animationDuration: GIRO / v.length + 's' }
  return <Scenetta k="gioco">
    <Pelo /><defs><linearGradient id="g-m" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d3f2ea" /><stop offset="1" stop-color="#aee0dc" /></linearGradient><clipPath id="g-e"><rect x="17" y="35" width="66" height="38" rx="4" /></clipPath><clipPath id="g-f"><rect x="244" y="26" width="58" height="50" rx="5" /></clipPath></defs>
    <rect width="320" height="172" fill="url(#g-m)" /><g stroke="#fff" stroke-width="1.500" opacity=".5">{[30, 62, 94, 126].map(y => <path key={y} d={`M0 ${y}h320`} />)}{[40, 80, 120, 160, 200, 240, 280].map(x => <path key={x} d={`M${x} 0v146`} />)}</g>
    <path d="M0 145h320v27H0z" fill="#e9c79a" /><path d="M0 145h320" stroke="#c9975a" stroke-width="2" /><ellipse cx="160" cy="162" rx="92" ry="8" fill="#e2574c" opacity=".85" /><ellipse cx="160" cy="162" rx="80" ry="5.500" fill="none" stroke="#fff" stroke-width="1.600" stroke-dasharray="6 5" opacity=".7" />
    {/* Il monitor con il battito che corre */}
    <rect x="12" y="30" width="76" height="52" rx="8" fill="#2b3358" /><g clip-path="url(#g-e)"><rect x="17" y="35" width="66" height="38" fill="#0f2c33" /><g class="g-onda"><path d={[0, 1, 2, 3, 4].map(i => `${i ? 'L' : 'M'}${17 + i * 33} 56h9l3-5 3 5h3l3-15 4 26 3-11h5`).join('')} fill="none" stroke="#4ff0a8" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" /></g></g><path d="M44 82h12v10H44z" fill="#4a5472" /><path class="g-cuore" d="M26 45c-3-3-6 0-5 3 1 2 5 5 5 5s4-3 5-5c1-3-2-6-5-3z" fill="#ff5a66" />
    <path d="M16 92h68v5H16z" fill="#fff" /><path d="M20 97h60v48H20z" fill="#f4f8fc" stroke="#bcd3dc" stroke-width="1.500" /><path d="M20 121h60M46 109h8M46 133h8" stroke="#9db7c6" stroke-width="2" stroke-linecap="round" />
    {/* La finestra, con una farfalla che passa */}
    <g clip-path="url(#g-f)"><rect x="244" y="26" width="58" height="50" fill="#a9d9ff" /><path d="M244 70q18-14 34-5t24-6v17h-58z" fill="#7cc17b" /><circle cx="290" cy="38" r="7" fill="#ffd23a" /><g class="g-farf"><path class="g-ali" d="M0 0c-7-7-11 0-5 4-5 4 0 8 5 1zM0 0c7-7 11 0 5 4 5 4 0 8-5 1z" fill="#ff8fb1" /></g></g><rect x="244" y="26" width="58" height="50" rx="5" fill="none" stroke="#fff" stroke-width="4" /><path d="M273 26v50M244 51h58" stroke="#fff" stroke-width="2.500" />
    <path d="M256 127h32l-4 20h-24z" fill="#d9573c" /><g class="g-pianta" style={{ transformOrigin: '272px 128px' }}><path d="M272 128c-2-16-12-22-20-22 2 12 10 18 20 22zM272 128c2-18 12-24 21-24-2 14-11 20-21 24zM272 128c-5-14-3-26 1-34 5 10 5 22-1 34z" fill="#3f9560" /></g>
    <g class="g-entra"><g class="g-corpo" style={{ ...battito, transformOrigin: '160px 162px' }}>
      <g transform="translate(112 58) scale(.96)"><Fronte medico /></g>
      {/* Le zampe che lanciano */}
      {[0, 1].map(s => <g key={s} class="g-zampa" style={{ animationDuration: GIRO / v.length + 's', animationDelay: s ? -GIRO / v.length / 2 + 's' : '0s' }}><g transform={s ? 'translate(320) scale(-1 1)' : undefined}><path d="M146 122q-18 14-34 8" fill="none" stroke="#c3cfe2" stroke-width="17" stroke-linecap="round" /><path d="M146 122q-18 14-34 8" fill="none" stroke="#fff" stroke-width="14.500" stroke-linecap="round" /><path d="M113 130q-9-1-10-8" fill="none" stroke="#e6a559" stroke-width="12" stroke-linecap="round" /><ellipse cx="102" cy="121" rx="8.500" ry="6.500" fill="url(#o-muz)" /><path d="M99 117v4M104 116.500v4" stroke="#cfae7d" stroke-width="1.200" stroke-linecap="round" /></g></g>)}</g>
      {v.map((m, i) => <Pastiglia key={m.id} i={i} n={v.length} quota={m.n / max} conta={m.n} tinta={tinte[m.t % 6]} cls={stato(sel, m)} onPick={() => m.n && onPick(m.id)} />)}
      <g class="g-stelle" fill="#ffc21f">{[[92, 24], [228, 20], [120, 12], [204, 10]].map(([x, y], i) => <path key={i} style={{ animationDelay: i * .6 + 's', transformOrigin: `${x}px ${y}px` }} d={`M${x} ${y - 6}q1 5 6 6-5 1-6 6-1-5-6-6 5-1 6-6z`} />)}</g></g>
  </Scenetta>
}
