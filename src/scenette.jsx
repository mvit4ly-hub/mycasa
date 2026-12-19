// I disegni animati con Otto. Spesa: la mongolfiera. Farmaci: il palombaro. Blocco note: il quaderno. Non si fermano mai, tranne quando non si vedono.
import { useEffect, useRef, useState } from 'preact/hooks'
import { Pelo, Fronte, Corsa } from './otto.jsx'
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

// ---------- Blocco note: il quaderno ----------
// Otto corre sulle righe con la matita e scrive i titoli delle note, due per pagina; poi la pagina si gira.
// `l`: [{ t: titolo, k: colore del foglietto, ok: già fatta, rem: ha un promemoria }]
const Righe = () => <><rect y="10" width="320" height="162" fill="#fffdf4" />{[50, 72, 94, 116, 138, 160].map(y => <path key={y} d={`M0 ${y}h320`} stroke="#bcd3f5" stroke-width="1.200" />)}<path d="M38 10v162" stroke="#f3a0a8" stroke-width="1.600" /></>
const RIGA = [94, 160]
export function Quaderno({ l }) {
  const [n, set] = useState(0), giro = Math.max(1, Math.ceil(l.length / 2)), due = [0, 1].map(i => l[(n % giro) * 2 + i])
  return <Scenetta k="quad">
    <Pelo /><defs>{RIGA.map((y, i) => <clipPath key={y} id={'nt-c' + i}><rect class={'nt-svela r' + i} x="-700" y={y - 46} width="700" height="62" /></clipPath>)}<linearGradient id="nt-l" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#ffcf3a" /><stop offset=".5" stop-color="#ffe27a" /><stop offset="1" stop-color="#e39a00" /></linearGradient></defs>
    <Righe />
    <g class="nt-pagina" onAnimationIteration={e => e.animationName === 'nt-gira' && set(n + 1)}><Righe />
      {due.map((x, i) => x && <g key={i}><g class={'nt-post r' + i} style={{ transformOrigin: `19px ${RIGA[i] - 10}px` }}><path d={`M9 ${RIGA[i] - 21}h21v15l-6 6H9z`} fill={x.k} stroke="#23263a" stroke-opacity=".18" /><path d={`M30 ${RIGA[i] - 6}h-6v6z`} fill="#23263a" opacity=".22" />{x.ok && <path d={`M14 ${RIGA[i] - 11}l4 4 7-8`} fill="none" stroke="#23263a" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" />}</g>
        <g clip-path={`url(#nt-c${i})`}><text class="nt-t" x="46" y={RIGA[i] - 5}>{x.t.length > 22 ? x.t.slice(0, 21).trim() + '…' : x.t}</text></g></g>)}
      <g class="nt-stella" style={{ transformOrigin: '292px 34px' }}><path d="M292 22l3.600 7.600 8.200 1-6 5.700 1.500 8.200-7.300-4-7.300 4 1.500-8.200-6-5.700 8.200-1z" fill="#ffd23a" stroke="#e39a00" stroke-width="1.400" stroke-linejoin="round" /></g></g>
    <g class="nt-aereo"><path d="M-58 8q26 14 50-2" fill="none" stroke="#8fa6d8" stroke-width="1.600" stroke-dasharray="4 5" stroke-linecap="round" /><path d="M0 0l30-9-20 19z" fill="#fff" stroke="#5a74c8" stroke-width="1.400" stroke-linejoin="round" /><path d="M30-9L6 3l2 10 5-6z" fill="#c9d8ff" stroke="#5a74c8" stroke-width="1.400" stroke-linejoin="round" /></g>
    {/* Otto: la matita è legata dietro e la punta tocca la riga */}
    <g class="nt-cane"><g class="nt-matita"><g transform="rotate(33 -2 57)"><path d="M-2 57l3-9h-6z" fill="#ffe0b5" /><path d="M-2 57l1.200-3.600h-2.400z" fill="#23263a" /><path d="M-5 48v-34h6v34z" fill="url(#nt-l)" /><path d="M-5 14v-4h6v4z" fill="#c3cbe0" /><path d="M-5 10v-3a3 3 0 0 1 6 0v3z" fill="#f58fa0" /></g></g>
      <svg class="nt-otto" x="0" y="0" width="84" height="59.450" viewBox="0 0 130 92"><Corsa /></svg></g>
    <rect width="320" height="16" fill="#5540b0" /><path d="M0 16h320" stroke="#3d2c8c" stroke-width="1.500" />{Array.from({ length: 13 }, (_, i) => 16 + i * 24).map(x => <g key={x}><circle cx={x} cy="22" r="3" fill="#3b3f55" opacity=".55" /><path d={`M${x} 22c-5-3-5-16 0-16s4 9 1 14`} fill="none" stroke="#e8ebf7" stroke-width="2.200" stroke-linecap="round" /></g>)}
  </Scenetta>
}
