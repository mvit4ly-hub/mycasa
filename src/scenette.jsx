// I disegni animati con Otto. Spesa: la mongolfiera. Farmaci: il palombaro. Blocco note: le brutte copie. Non si fermano mai, tranne quando non si vedono.
import { useEffect, useRef, useState } from 'preact/hooks'
import { Pelo, Fronte } from './otto.jsx'
import * as L from './logic.js'

// Il riquadro della scena: fuori dallo schermo le animazioni vanno in pausa, così non consumano batteria
function Scenetta({ k, children }) {
  const r = useRef()
  useEffect(() => { if (!window.IntersectionObserver) return; const o = new IntersectionObserver(([e]) => r.current?.toggleAttribute('data-ferma', !e.isIntersecting)); o.observe(r.current); return () => o.disconnect() }, [])
  return <div ref={r} class={'carr ' + k}><svg viewBox="0 0 320 172" aria-hidden="true">{children}</svg></div>
}
const stato = (sel, x) => sel ? sel === x ? ' su' : ' giu' : ''

// ---------- Spesa: la mongolfiera ----------
// Ogni prodotto è appeso a un palloncino: più è stato comprato, più è grande e più vola in alto
const PALLONI = ['#e2574c', '#3aa58a', '#f2a93b', '#6f7df0']
export function Mongolfiera({ l, sel, onPick }) {
  const max = l[0]?.n || 1
  return <Scenetta k="volo">
    <Pelo /><defs><linearGradient id="v-c" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6fb9ff" /><stop offset=".6" stop-color="#bfe4ff" /><stop offset="1" stop-color="#ffe9c9" /></linearGradient><radialGradient id="v-l" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".5" /><stop offset=".45" stop-color="#fff" stop-opacity="0" /><stop offset="1" stop-color="#5a1020" stop-opacity=".3" /></radialGradient><clipPath id="v-q"><path d="M30 60h104v72H30z" /></clipPath><clipPath id="v-p"><path d="M36 50a46 46 0 0 1 92 0c0 24-22 34-32 50H68C58 84 36 74 36 50z" /></clipPath></defs>
    <rect width="320" height="172" fill="url(#v-c)" /><circle cx="292" cy="24" r="13" fill="#ffe27a" /><circle class="v-alone" cx="292" cy="24" r="20" fill="#ffe27a" opacity=".35" style={{ transformOrigin: '292px 24px' }} />
    <g class="v-monti">{[0, 320].map(o => <path key={o} transform={`translate(${o})`} d="M0 150L38 112 66 136 110 98 152 140 190 114 236 144 276 108 320 150V172H0z" fill="#9db8e8" opacity=".75" />)}</g>
    <g class="v-campi">{[0, 320].map(o => <g key={o} transform={`translate(${o})`}><path d="M0 158C50 140 92 150 150 152S260 142 320 158V172H0z" fill="#8fce86" /><path d="M54 152h14v10H54z" fill="#fff3dd" /><path d="M51 153l10-8 10 8z" fill="#d9573c" /><path d="M208 152h16v10h-16z" fill="#ffe0b5" /><path d="M205 153l11-9 11 9z" fill="#4456b0" />{[24, 96, 180, 262, 292].map(x => <g key={x}><circle cx={x} cy="154" r="6" fill="#3f9560" /><path d={`M${x} 158v6`} stroke="#7a5230" stroke-width="2" /></g>)}</g>)}</g>
    <g class="v-nubi" fill="#fff" opacity=".9">{[0, 340].map(o => <g key={o} transform={`translate(${o})`}><path d="M150 36a7 7 0 0 1 1-14 11 11 0 0 1 21 2 6 6 0 0 1 1 12z" /><path d="M20 120a8 8 0 0 1 1-16 13 13 0 0 1 25 2 7 7 0 0 1 1 14z" opacity=".8" /><path d="M262 76a6 6 0 0 1 1-12 10 10 0 0 1 19 2 5 5 0 0 1 1 10z" opacity=".7" /></g>)}</g>
    {[[0, 0], [5.5, 34]].map(([d, y]) => <g key={y} class="v-rondine" style={{ animationDelay: d + 's' }}><path class="v-ali" d={`M0 ${30 + y}q7-9 13 0q6-9 13 0`} fill="none" stroke="#34406b" stroke-width="2.200" stroke-linecap="round" style={{ transformOrigin: `13px ${30 + y}px` }} /></g>)}
    {/* Otto nella cesta: di fronte, tagliato dal bordo */}
    <g class="v-sale"><g class="v-dondola" style={{ transformOrigin: '82px 20px' }}>
      <path d="M62 98l5 22M102 98l-5 22M74 100l1 20M90 100l-1 20" stroke="#7a5230" stroke-width="1.600" />
      <path class="v-fuoco" d="M82 88c6 6 7 11 0 17-7-6-6-11 0-17z" fill="#ffb52e" style={{ transformOrigin: '82px 105px' }} />
      <g clip-path="url(#v-p)"><rect x="34" y="2" width="96" height="100" fill="#e2383f" />{[[44, 60], [72, 92], [104, 120]].map(([a, b], i) => <path key={a} d={i === 1 ? 'M70 2Q62 50 74 102H90Q102 50 94 2z' : i ? 'M106 4Q122 50 98 102h-6Q112 50 100 2z' : 'M58 4Q42 50 66 102h6Q52 50 64 2z'} fill={i === 1 ? '#ffd23a' : '#fff3dd'} />)}<rect x="34" y="2" width="96" height="100" fill="url(#v-l)" /></g>
      <path d="M67 99h30" stroke="#8f1f1c" stroke-width="3" stroke-linecap="round" />
      <g clip-path="url(#v-q)"><g transform="translate(54 100) scale(.56)"><Fronte wear="" /></g></g>
      <path d="M57 130h50l-4 24a5 5 0 0 1-5 4H66a5 5 0 0 1-5-4z" fill="#c98544" /><path d="M59 137h46M60 144h44M62 151h40" stroke="#95592a" stroke-width="1.600" opacity=".7" /><path d="M70 131l2 26M82 131v27M94 131l-2 26" stroke="#95592a" stroke-width="1.400" opacity=".5" /><path d="M55 130h54" stroke="#8a5d3a" stroke-width="5" stroke-linecap="round" /></g></g>
    {l.map((x, i) => { const q = x.n / max, r = 24 + 17 * q, px = [172, 217, 257, 295][i], py = 138 - 52 * q, k = PALLONI[i]
      return <g key={x.id} class={'f-p' + stato(sel, x)} onClick={() => onPick(x.id)}><g class="v-su" style={{ animationDelay: .3 + i * .18 + 's' }}><g class="v-onda" style={{ animationDuration: 3.4 + i * .7 + 's', animationDelay: -i * 1.1 + 's' }}><g class="v-tira" style={{ transformOrigin: `${px}px ${py - 46}px`, animationDuration: 2.6 + i * .5 + 's' }}>
        <path d={`M${px} ${py - 32}q4 8 0 ${34 - r / 2}`} fill="none" stroke="#5b6479" stroke-width="1.300" /><path d={`M${px} ${py - 31}l-3.500 4h7z`} fill={k} /><ellipse cx={px} cy={py - 47} rx="13.500" ry="16" fill={k} /><ellipse cx={px} cy={py - 47} rx="13.500" ry="16" fill="url(#v-l)" /><ellipse cx={px - 5} cy={py - 54} rx="3" ry="4.500" fill="#fff" opacity=".6" transform={`rotate(25 ${px - 5} ${py - 54})`} />
        <text x={px} y={py + r * .36} font-size={r}>{L.emojiOf(x.name, x.cat)}</text></g></g></g></g> })}
  </Scenetta>
}

// ---------- Farmaci: il palombaro ----------
// Le pastiglie sono pesci che nuotano avanti e indietro, ognuna alla sua profondità
const CORSIE = [[34, 46, 272, 11], [76, 52, 262, 9], [112, 284, 40, 12.5], [56, 274, 58, 10]]
function Pesce({ i, quota, conta, tinta: [a, b], cls, onPick }) {
  const [y, x1, x2, t] = CORSIE[i], s = .72 + .5 * quota, d = { animationDuration: t + 's', animationDelay: -(i * .31 + .12) * t + 's' }, verso = x2 > x1 ? 1 : -1
  return <g class={'f-p' + cls} onClick={onPick}><g class="p-x" style={{ ...d, '--a': x1 + 'px', '--b': x2 + 'px', '--m': [70, 250, 60, 255][i] + 'px' }}><g class="p-y" style={{ '--y': y + 'px', animationDuration: 2.4 + i * .5 + 's' }}><g class="g-s"><g transform={`scale(${s})`}>
    <g class="p-g" style={{ ...d, '--v': verso }}><g class="p-coda" style={{ animationDuration: .5 + i * .07 + 's' }}><path d="M-17 0c-8-11-16-12-18-9 3 6 3 12 0 18 2 3 10 2 18-9z" fill={a} stroke={b} stroke-width="1.500" stroke-linejoin="round" /></g>
      <path d="M-5-9q5-10 13-8-2 5-1 8z" fill={a} stroke={b} stroke-width="1.300" /><rect x="-21" y="-11" width="44" height="22" rx="11" fill="#fff" /><path d="M2-11h10a11 11 0 0 1 0 22H2z" fill={b} /><rect x="-21" y="-11" width="44" height="22" rx="11" fill="none" stroke={b} stroke-width="1.800" /><path d="M-11-6.500h22" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".6" /><circle cx="15" cy="-2.500" r="3.200" fill="#fff" /><circle cx="16" cy="-2.500" r="1.600" fill="#141a33" /><path d="M16 4.500q3 .5 4.500-1.500" fill="none" stroke="#fff" stroke-width="1.400" stroke-linecap="round" /><path class="p-pinna" d="M2 4q-3 8-10 9 1-6 3-9z" fill={a} stroke={b} stroke-width="1.200" style={{ transformOrigin: '2px 4px' }} /></g>
    {conta > 0 && <><circle r="8.500" fill="#fff" stroke={b} stroke-width="1.800" /><text y="4.200" font-size="12">{conta}</text></>}</g></g></g></g></g>
}
export function Palombaro({ l, sel, onPick, tinte }) {
  const v = l.length ? l : [0, 1, 2].map(t => ({ id: 'v' + t, n: 0, t })), max = l[0]?.n || 1
  return <Scenetta k="mare">
    <Pelo /><defs><linearGradient id="p-a" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5fd0ea" /><stop offset=".55" stop-color="#2a95cf" /><stop offset="1" stop-color="#1d5fa8" /></linearGradient><linearGradient id="p-r" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient></defs>
    <rect width="320" height="172" fill="url(#p-a)" />{[[40, 5], [130, 7], [220, 6], [290, 8]].map(([x, d]) => <path key={x} class="p-raggio" style={{ animationDuration: d + 's' }} d={`M${x} 0h24l-40 150h-44z`} fill="url(#p-r)" />)}
    <g class="p-mare">{[0, 80, 160, 240, 320, 400].map(x => <path key={x} d={`M${x - 80} 0h80v5q-20 9-40 0t-40 0z`} fill="#c9f3ff" opacity=".75" />)}</g>
    <path d="M0 150C30 132 60 138 78 152H0zM250 152c16-22 48-24 70-8v12h-70z" fill="#1a4f8e" opacity=".55" />
    <path d="M0 152C60 142 110 156 170 150S280 144 320 152V172H0z" fill="#f2d79b" /><path d="M0 152C60 142 110 156 170 150S280 144 320 152" fill="none" stroke="#fff3cf" stroke-width="2.500" />
    {[[22, '#2f9d63', 46, 0], [36, '#57c07a', 34, .6], [284, '#2f9d63', 40, .3], [300, '#57c07a', 54, .9], [270, '#1f7a56', 26, 1.2]].map(([x, k, h, d]) => <g key={x} class="p-alga" style={{ transformOrigin: `${x}px 158px`, animationDelay: -d + 's' }}><path d={`M${x} 158q-9-${h * .28} 0-${h * .5}t0-${h * .5}`} fill="none" stroke={k} stroke-width="6" stroke-linecap="round" /></g>)}
    <g transform="translate(62 158)"><path d="M0-10l2.900 6 6.600.9-4.800 4.600 1.200 6.500L0 5l-5.900 3 1.200-6.500-4.800-4.600 6.600-.9z" fill="#ff8a5c" stroke="#d9573c" stroke-width="1" /></g><path d="M236 164a9 9 0 0 1 18 0zM245 155v9M240 157l3 7M250 157l-3 7" fill="#ffc2d4" stroke="#d86f9a" stroke-width="1.200" />
    {/* Il forziere delle medicine si apre ogni tanto e fa le bolle */}
    <g class="p-cofano"><path d="M86 146h34v16H86z" fill="#9a6232" /><path d="M86 152h34" stroke="#ffcf3a" stroke-width="2" /><path d="M100 149h6v7h-6z" fill="#ffcf3a" /><path class="p-cop" d="M85 146q0-11 18-11t18 11z" fill="#b87a42" stroke="#7a4a22" stroke-width="1.200" style={{ transformOrigin: '121px 146px' }} /></g>
    {[[103, 0], [108, .8], [98, 1.5], [172, .4], [178, 1.9], [26, 1.1], [296, 2.3]].map(([x, d], i) => <circle key={i} class="p-bolla" cx={x} cy="140" r={2 + i % 3} fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="1.100" style={{ animationDelay: d + 's' }} />)}
    <g class="p-scende"><g class="p-otto"><path class="p-tubo" d="M190 78C214 70 206 40 222 24S226 4 224-6" fill="none" stroke="#ffb52e" stroke-width="4" stroke-linecap="round" />
      <g transform="translate(124 60) scale(.9)"><Fronte wear="" /></g>
      <circle cx="169" cy="88" r="38" fill="#dff6ff" fill-opacity=".2" stroke="#fff" stroke-width="2.600" /><path d="M141 74q7-17 23-20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85" /><path d="M141 115q28 15 56 0l3 8q-31 16-62 0z" fill="#e39a00" /><path d="M141 116q28 14 56 0" fill="none" stroke="#ffe27a" stroke-width="2" />{[147, 169, 191].map((x, i) => <circle key={x} cx={x} cy={i === 1 ? 126 : 122} r="1.800" fill="#8a5a00" />)}<circle cx="199" cy="78" r="5" fill="#e39a00" /></g></g>
    {v.map((m, i) => <Pesce key={m.id} i={i} quota={m.n / max} conta={m.n} tinta={tinte[m.t % 6]} cls={stato(sel, m)} onPick={() => m.n && onPick(m.id)} />)}
  </Scenetta>
}

// ---------- Blocco note: le brutte copie ----------
// Otto scrive un appunto, non gli piace, strappa il foglio, lo appallottola e lo lancia. Una volta su tre sbaglia il cestino.
// Gli appunti sono i suoi: le note della famiglia non finiscono mai nel cestino
const BRUTTE = [['Lista spesa:', 'ossi, ossi,', 'altri ossi'], ['Domani:', 'dormire, poi', 'dormire'], ['Caro gatto,', 'la poltrona', 'è mia'], ['Voglio', 'una palla,', 'anzi dieci'], ['Idea:', 'abbaiare al', 'postino'], ['Per cena:', 'la pasta', 'di tutti']]
const Palla = () => <><path d="M-10-3L-6-10 1-9 7-11 11-4 10 4 5 10-3 9-9 8-11 2z" fill="#fffdf4" stroke="#a9acc4" stroke-width="1" stroke-linejoin="round" /><path d="M-6-10l3 8-8 4M-3-2l8-3 2-6M5-5l5 9M-3-2l1 11M5-5L1 4l4 6M1 4l-10 4" fill="none" stroke="#b9bcd2" stroke-width="1" stroke-linejoin="round" /><path d="M1 4l9 0-5 6-8-1z" fill="#8f94b5" opacity=".25" /></>
const FOGLIO = 'M116 50l4-2 4 2 5-3 5 3 4-2 6 2 4-3 5 3 5-2 5 2 4-3 6 3 5-2 5 2 5-3 5 3 5-2V128H116z'
const PILA = [[270, 152], [290, 153], [280, 143], [293, 138], [268, 139]]
const Braccio = ({ n, giu, x, y, children }) => {
  const o = { transformOrigin: '0 0' }, av = k => <g transform="translate(22 0)"><g class={'bz-g' + n + giu} style={o}>{k}</g></g>
  return <g transform={`translate(${x} ${y})`} stroke-linecap="round"><g class={'bz-a' + n + giu} style={o}>
    <path d="M0 0H22" stroke="#b87434" stroke-width="14" />{av(<><path d="M0 0H20" stroke="#b87434" stroke-width="14" /><path d="M0 0H20" stroke="#e2a055" stroke-width="11.500" /></>)}<path d="M0 0H22" stroke="#e2a055" stroke-width="11.500" />
    {av(<g transform="translate(22 0)">{children}<ellipse rx="8" ry="7.200" fill="url(#o-muz)" stroke="#cfae7d" stroke-width=".8" /><path d="M3-3.500q3 .5 3.500 1.500M3.500 1q2.500 0 3.500 1" fill="none" stroke="#cfae7d" stroke-width="1.200" /></g>)}</g></g>
}
export function Brutte() {
  const [n, set] = useState(0), righe = BRUTTE[n % BRUTTE.length], fuori = n % 3 === 2, giu = fuori ? ' f' : '', dentro = Math.min(PILA.length, (n - Math.floor(n / 3)) % 7)
  return <Scenetta k="brut">
    <Pelo /><defs><linearGradient id="bz-m" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#cfe3f7" /><stop offset="1" stop-color="#eef4fb" /></linearGradient><linearGradient id="bz-t" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d39a5f" /><stop offset="1" stop-color="#9a6232" /></linearGradient><linearGradient id="bz-l" x1="0" x2="1"><stop offset="0" stop-color="#e39a00" /><stop offset=".5" stop-color="#ffe27a" /><stop offset="1" stop-color="#ffcf3a" /></linearGradient><radialGradient id="bz-f" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff6cf" stop-opacity=".95" /><stop offset="1" stop-color="#fff6cf" stop-opacity="0" /></radialGradient>
      {[0, 1, 2].map(i => <clipPath key={i} id={'bz-c' + i}><rect class={'bz-r r' + i} x="-300" y={56 + i * 20} width="300" height="20" /></clipPath>)}</defs>
    <rect width="320" height="172" fill="url(#bz-m)" /><path d="M0 144h320v28H0z" fill="#c9a27c" /><path d="M0 144h320" stroke="#fff" stroke-width="5" />
    <g class="bz-lampada" style={{ transformOrigin: '160px 0px' }}><path d="M106 144L150 22h20l44 122z" fill="url(#bz-f)" opacity=".7" /><path d="M160 0v12" stroke="#3b3f55" stroke-width="2" /><path d="M146 24q2-13 14-13t14 13z" fill="#e2574c" /><ellipse cx="160" cy="24" rx="14" ry="3" fill="#fff3b0" /></g>
    <g transform="translate(248 24)"><rect width="46" height="34" rx="3" fill="#9a6232" /><rect x="4" y="4" width="38" height="26" fill="#fff8e6" /><path d="M14 19a3.500 3.500 0 1 1-2-5 3.500 3.500 0 1 1 5-1h12a3.500 3.500 0 1 1 5 1 3.500 3.500 0 1 1-2 5 3.500 3.500 0 1 1-4 1H17a3.500 3.500 0 1 1-3-1z" fill="#8fb0ff" /></g>
    <g class="bz-cesto" style={{ transformOrigin: '281px 164px' }}><ellipse cx="281" cy="118" rx="27" ry="5" fill="#5d6488" /></g>
    {/* Il blocco sul cavalletto: sotto al foglio c'è già quello nuovo */}
    <path d="M128 136l-8 12M186 136l8 12" stroke="#7a4a22" stroke-width="5" stroke-linecap="round" /><rect x="110" y="40" width="94" height="94" rx="4" fill="#b87a42" /><path d="M116 46h82v82h-82z" fill="#f4efe0" /><path d="M116 46h82v79h-82z" fill="#fffdf4" />{[72, 92, 112].map(y => <path key={y} d={`M116 ${y}h82`} stroke="#bcd3f5" />)}
    <g class={'bz-corpo' + giu} style={{ transformOrigin: '58px 150px' }}><g transform="translate(6 36)"><Fronte wear="" /></g></g>
    <g class="bz-foglio" style={{ transformOrigin: '157px 88px' }} onAnimationIteration={e => e.animationName === 'bz-foglio' && set(n + 1)}><path d={FOGLIO} fill="#fffdf4" stroke="#c9ccdc" stroke-width=".8" />{[72, 92, 112].map(y => <path key={y} d={`M116 ${y}h82`} stroke="#bcd3f5" />)}
      {righe.map((x, i) => <g key={i} clip-path={`url(#bz-c${i})`}><text class="bz-t" x="122" y={70 + i * 20}>{x}</text></g>)}<path class="bz-no" d="M126 64L190 84 126 104" pathLength="100" fill="none" stroke="#e2383f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></g>
    <path d="M110 40h94v8h-94z" fill="#5540b0" /><path d="M118 44h78" stroke="#fff" stroke-width="1.500" stroke-dasharray="5 6" opacity=".7" />
    <g class={'bz-px' + (fuori ? ' f' : '')}><g class={'bz-py' + (fuori ? ' f' : '')}><g class="bz-pr"><Palla /></g></g></g>
    {/* Le braccia stanno nel corpo e girano solo su spalla e gomito: la lunghezza non cambia mai. Ai bordi del foglio arriva la matita lunga. */}
    <g class={'bz-corpo' + giu} style={{ transformOrigin: '58px 150px' }}>
      <Braccio n="2" giu={giu} x={38} y={110} /><Braccio n="1" giu={giu} x={74} y={108}><g class={'bz-mt' + giu} style={{ transformOrigin: '0 0' }}><g class="bz-mat"><path d="M-12-3.200H58v6.400H-12z" fill="url(#bz-l)" /><path d="M-12 0H58" stroke="#c98500" stroke-width=".8" opacity=".6" /><path d="M58-3.200L68 0 58 3.200z" fill="#ffe0b5" /><path d="M64.500-1.100L68 0l-3.500 1.100z" fill="#e2383f" /><path d="M-15-3.200h4v6.400h-4z" fill="#b9c1d3" /><path d="M-15-3.200h-2.500a3.200 3.200 0 0 0 0 6.400h2.500z" fill="#f58fa0" /></g></g></Braccio>
    </g>
    <g class="bz-strappo" stroke="#5540b0" stroke-width="2.200" stroke-linecap="round"><path d="M206 52l8-5M208 62h10M204 42l5-8M110 38l-5-7" /></g>
    <path d="M0 140h238v7H0z" fill="#e5b27a" /><path d="M0 147h234v25H0z" fill="url(#bz-t)" /><path d="M0 141h238" stroke="#fff" stroke-width="1.500" opacity=".5" /><g transform="translate(214 135)"><path d="M-8-10h15l-2 15H-6z" fill="#3aa58a" /><path d="M-4-10l-2-14M0-10v-17M4-10l3-13" stroke="#ffcf3a" stroke-width="3" stroke-linecap="round" /><path d="M-8-10h15" stroke="#1f7a56" stroke-width="2" /></g>
    <g class="bz-cesto" style={{ transformOrigin: '281px 164px' }}>{PILA.slice(0, dentro).map(([x, y]) => <g key={x} transform={`translate(${x} ${y}) scale(.95) rotate(${x * 7})`}><Palla /></g>)}<path d="M254 118l6 46h42l6-46q-27 10-54 0z" fill="#8087ad" fill-opacity=".38" stroke="#5d6488" stroke-width="2" stroke-linejoin="round" /><path d="M262 121l5 43M272 123l3 41M281 123v41M290 123l-3 41M300 121l-5 43M256 134q25 8 50 0M258 149q23 7 46 0" fill="none" stroke="#5d6488" stroke-width="1.200" opacity=".75" /><path d="M254 118q27 11 54 0" fill="none" stroke="#424869" stroke-width="3" stroke-linecap="round" /></g>
    {!fuori && <g class="bz-ok" fill="#ffcf3a" stroke="#e39a00">{[[252, 100], [281, 90], [309, 101]].map(([x, y]) => <path key={x} d={`M${x} ${y - 6}l1.800 4 4.200.5-3.100 3 .8 4.300-3.700-2.100-3.700 2.100.8-4.300-3.100-3 4.200-.5z`} />)}</g>}
  </Scenetta>
}
