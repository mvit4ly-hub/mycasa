// I disegni animati con Otto. Spesa: la mongolfiera. Farmaci: il dottor Otto. Blocco note: Otto al computer. Non si fermano mai, tranne quando non si vedono.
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

// Un braccio di Otto: gira solo sulla spalla e sul gomito, la lunghezza non cambia mai. Col camice le maniche sono bianche
const Braccio = ({ p, n, x, y, camice, style1, style2 }) => {
  const o = { transformOrigin: '0 0' }, [k, m] = camice ? ['#b9c4d8', '#fff'] : ['#b87434', '#e2a055'], av = c => <g transform="translate(22 0)"><g class={p + '-g' + n} style={{ ...o, ...style2 }}>{c}</g></g>
  return <g transform={`translate(${x} ${y})`} stroke-linecap="round"><g class={p + '-a' + n} style={{ ...o, ...style1 }}>
    <path d="M0 0H22" stroke={k} stroke-width="14" />{av(<><path d="M0 0H20" stroke={k} stroke-width="14" /><path d="M0 0H20" stroke={m} stroke-width="11.500" /></>)}<path d="M0 0H22" stroke={m} stroke-width="11.500" />
    {av(<g transform="translate(22 0)"><ellipse rx="8" ry="7.200" fill="url(#o-muz)" stroke="#cfae7d" stroke-width=".8" /><path d="M3-3.500q3 .5 3.500 1.500M3.500 1q2.500 0 3.500 1" fill="none" stroke="#cfae7d" stroke-width="1.200" /></g>)}</g></g>
}
// Braccio a due pezzi da 22: angoli di spalla e gomito perché la zampa arrivi in (x, y). sg sceglie da che parte sta il gomito
const ik = (sx, sy, x, y, sg) => { const dx = x - sx, dy = y - sy, d = Math.max(6, Math.min(Math.hypot(dx, dy), 43.700)), b = Math.atan2(dy, dx), c = Math.acos(d / 44); return [(b + sg * c) * 57.296, -2 * sg * c * 57.296] }
// Gira solo quando la scena si vede
function useGiro(ms, fn) {
  const r = useRef(); useEffect(() => { const t = setInterval(() => { if (!r.current?.closest('[data-ferma]')) fn() }, ms); return () => clearInterval(t) }, []); return r
}

// ---------- Farmaci: il dottor Otto ----------
// Le medicine più prese sono flaconi sullo scaffale: più una è stata presa, più il flacone è grande.
// Il dottor Otto li controlla uno alla volta indicandoli; se ne scegli una, indica sempre quella
export function Dottore({ l, sel, onPick, tinte }) {
  const v = l.length ? l : [0, 1, 2].map(t => ({ id: 'v' + t, n: 0, t })), max = l[0]?.n || 1, n = v.length
  const [cur, setCur] = useState(0), r = useGiro(1800, () => setCur(c => c + 1)), i = sel ? v.indexOf(sel) : cur % n
  const fl = v.map((m, k) => { const q = m.n / max, h = 26 + 22 * q, w = 18 + 9 * q; return { m, x: 168 + (k + .5) * (136 / n), h, w } })
  const dir = Math.atan2(96 - fl[i].h * .6 - 100, fl[i].x - 92), [a1, g1] = ik(92, 108, 92 + 30 * Math.cos(dir), 100 + 30 * Math.sin(dir), 1)
  const tr = 'transform .6s cubic-bezier(.3,.8,.3,1)', s1 = { transform: `rotate(${a1}deg)`, transition: tr }, s2 = { transform: `rotate(${g1}deg)`, transition: tr }
  return <Scenetta k="dt"><g ref={r}>
    <Pelo /><rect width="320" height="172" fill="#e6f4f4" /><path d="M0 112h320" stroke="#cfe5e6" stroke-width="2" /><path d="M0 146h320v26H0z" fill="#b9d4e0" /><path d="M0 146h320" stroke="#fff" stroke-width="3" />
    <g transform="translate(14 20)"><rect width="38" height="50" rx="3" fill="#fff" stroke="#c3cfe2" stroke-width="2" />{[['E', 13, 14], ['F P', 9, 26], ['T O Z', 6.500, 36], ['L P E D', 5, 45]].map(([t, z, y]) => <text key={y} x="19" y={y} class="dt-e" font-size={z}>{t}</text>)}</g>
    <g transform="translate(130 18)"><rect width="22" height="22" rx="4" fill="#2fae7b" /><path d="M8 4h6v5h5v6h-5v5H8v-5H3V9h5z" fill="#fff" /></g>
    <path d="M160 96h152v6H160z" fill="#c9905a" /><path d="M162 102h4v8h-4zM304 102h4v8h-4z" fill="#a87442" /><path d="M160 140h152v6H160z" fill="#c9905a" />
    <g transform="translate(176 120)"><rect width="30" height="20" rx="3" fill="#fff" stroke="#c3cfe2" /><path d="M10 10h10M15 5v10" stroke="#e2383f" stroke-width="3" /></g><g transform="translate(250 116)"><rect width="22" height="24" rx="4" fill="#bfe4ff" opacity=".8" /><path d="M2 6h18" stroke="#fff" stroke-width="2" /></g>
    {fl.map(({ m, x, h, w }, k) => { const [a, b] = tinte[m.t % 6]; return <g key={m.id} class={'f-p' + stato(sel, m)} onClick={() => m.n && onPick(m.id)}><g class={'dt-f' + (k === i ? ' su-ora' : '')} style={{ transformOrigin: `${x}px 96px` }}><g class="g-s" style={{ transformOrigin: `${x}px 96px` }}>
      <rect x={x - w / 2} y={96 - h} width={w} height={h} rx="5" fill={a} stroke={b} stroke-width="1.800" /><rect x={x - w / 2 - 2} y={90 - h} width={w + 4} height="8" rx="2.500" fill={b} /><rect x={x - w / 2 + 3} y={96 - h * .72} width={w - 6} height={h * .4} rx="2" fill="#fff" />
      <path d={`M${x - w / 2 + 4} ${92 - h}v${h - 4}`} stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".55" />
      {m.n > 0 && <text x={x} y={96 - h * .72 + h * .2 + 4} font-size="12" class="dt-n">{m.n}</text>}</g></g></g> })}
    <g transform="translate(24 36)"><Fronte wear="" medico /></g>
    <g transform="translate(64 114) rotate(-6)"><rect x="-11" y="-14" width="22" height="28" rx="2" fill="#c9905a" /><rect x="-9" y="-11" width="18" height="23" fill="#fff" /><path d="M-5-15h10v4H-5z" fill="#8f9ab8" /><path d="M-6-5h12M-6 0h12M-6 5h8" stroke="#9fb0cc" stroke-width="1.300" /></g>
    <Braccio p="dt" n="2" x={56} y={110} camice style1={{ transform: 'rotate(83deg)' }} style2={{ transform: 'rotate(-118deg)' }} />
    <Braccio p="dt" n="1" x={92} y={108} camice style1={s1} style2={s2} />
  </g></Scenetta>
}

// ---------- Blocco note: Otto al computer ----------
// Otto batte sulla tastiera e sullo schermo compaiono, lettera per lettera, le cose che vuole. Poi salva, festeggia e ne scrive un'altra, a caso.
const DESIDERI = [['Lista spesa:', 'ossi, ossi,', 'altri ossi'], ['Domani:', 'dormire, poi', 'dormire'], ['Caro gatto,', 'la poltrona', 'è mia'], ['Prendimi', 'una palla,', 'anzi 10'], ['Idea:', 'abbaiare al', 'postino'], ['Per cena:', 'la pasta', 'di tutti'], ['Voglio:', 'un divano', 'tutto mio'], ['Sogno:', 'passeggiata', 'lunghissima']]
const nuovo = k => { let j; do j = Math.floor(Math.random() * DESIDERI.length); while (j === k && DESIDERI.length > 1); return j }
// La tastiera è girata verso Otto: la barra spaziatrice sta dalla sua parte (in alto) e l'invio alla sua destra, cioè a sinistra per chi guarda.
// Ogni lettera la batte una zampa sul suo tasto, che si accende
const TASTO = (r, c) => ({ id: r + '-' + c, x: 62 + c * 8.200 - r * 1.200, y: 145.400 - r * 3.500 }), SPAZIO = { id: 'sp', x: 101, y: 134.300 }, INVIO = { id: 'in', x: 53.500, y: 143.400 }
const CASA = { s: TASTO(1, 3), d: TASTO(1, 6) }
// su: quanto la zampa sta sollevata sopra il tasto (1 = lo preme, 6 = è in aria)
const posa = (sx, sy, p, su, sg) => { const [a, g] = ik(sx, sy, p.x, p.y - 2 - su, sg), tr = 'transform .1s cubic-bezier(.3,.7,.4,1)'; return [{ transform: `rotate(${a}deg)`, transition: tr }, { transform: `rotate(${g}deg)`, transition: tr }] }
export function Computer() {
  const st = useRef({ k: 3, c: 0, w: 0, f: 'scrive', lato: 'd', giu: null, sx: CASA.s, dx: CASA.d }), [, ridisegna] = useState(0)
  const r = useGiro(105, () => {
    const s = st.current, t = DESIDERI[s.k].join('\n')
    s.giu = null
    if (s.w > 0) s.w--
    else if (s.f === 'scrive') {
      if (s.c < t.length) {
        const ch = t[s.c++]
        s.lato = ch === '\n' ? 'd' : Math.random() < .78 ? (s.lato === 'd' ? 's' : 'd') : s.lato
        s.lato = ch === '\n' ? 's' : ch === ' ' ? 'd' : s.lato
        const k = ch === '\n' ? INVIO : ch === ' ' ? SPAZIO : TASTO(Math.floor(Math.random() * 3), (s.lato === 's' ? 0 : 5) + Math.floor(Math.random() * 5))
        s[s.lato === 's' ? 'sx' : 'dx'] = k; s.giu = s.lato
        if (ch === '\n') s.w = 5; else if (ch === ' ' && Math.random() < .35) s.w = 2
      } else { s.f = 'guarda'; s.w = 10 }
    }
    else if (s.f === 'guarda') { s.f = 'festa'; s.w = 22 }
    else { s.k = nuovo(s.k); s.c = 0; s.f = 'scrive'; s.w = 4; s.sx = CASA.s; s.dx = CASA.d }
    if (s.f === 'guarda') { s.sx = CASA.s; s.dx = CASA.d }
    ridisegna(x => x + 1)
  })
  const s = st.current, righe = DESIDERI[s.k].join('\n').slice(0, s.c).split('\n'), ult = righe.length - 1, batte = s.f === 'scrive'
  const acceso = s.giu && (s.giu === 's' ? s.sx : s.dx).id
  const alza = lato => s.giu === lato ? 1 : batte ? (s.giu ? 6 : 4.500) : 2.500
  const [l1, l2] = posa(72, 110, s.sx, alza('s'), 1), [r1, r2] = posa(108, 108, s.dx, alza('d'), -1)
  return <Scenetta k="pc"><g ref={r} class={s.f === 'festa' ? 'festa' : ''}>
    <Pelo /><defs><radialGradient id="pc-l" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#cfe2ff" stop-opacity=".45" /><stop offset="1" stop-color="#cfe2ff" stop-opacity="0" /></radialGradient></defs>
    <rect width="320" height="172" fill="#2b3670" /><g transform="translate(10 14)"><rect width="44" height="48" rx="3" fill="#1b2456" stroke="#8a97c9" stroke-width="2.500" /><path d="M22 0v48M0 24h44" stroke="#8a97c9" stroke-width="2" /><circle cx="32" cy="12" r="6" fill="#ffe9a8" /><circle cx="35" cy="10" r="5" fill="#1b2456" />{[[8, 8], [14, 36], [34, 34]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1" fill="#fff" />)}</g>
    <circle cx="232" cy="66" r="96" fill="url(#pc-l)" />
    <path d="M54 72a8 8 0 0 1 8-8h60a8 8 0 0 1 8 8v60H54z" fill="#e2574c" /><path d="M60 70h64" stroke="#ff8f84" stroke-width="2" stroke-linecap="round" />
    <g transform="translate(40 36)"><Fronte wear="" /></g>
    <path d="M0 124h320v26H0z" fill="#c9915c" /><path d="M0 124h320" stroke="#e8bb8e" stroke-width="1.500" /><path d="M0 150h320v22H0z" fill="#8e5a33" /><path d="M0 150h320" stroke="#6e4426" stroke-width="2" />
    <path d="M52 131.500h97l3 16H48z" fill="#b9c3d6" /><path d="M52 131.500h97l2.500 14H48.500z" fill="#dfe5f0" stroke="#9aa5bd" stroke-width=".8" stroke-linejoin="round" />
    {[0, 1, 2].map(r => [...Array(10)].map((_, c) => { const k = TASTO(r, c); return <rect key={k.id} x={k.x - 3.300} y={k.y - 1.400} width="6.600" height="2.800" rx=".8" fill={acceso === k.id ? '#4f7dff' : '#fff'} stroke="#aab4c8" stroke-width=".4" /> }))}
    <rect x="82" y="132.900" width="38" height="2.800" rx="1" fill={acceso === 'sp' ? '#4f7dff' : '#fff'} stroke="#aab4c8" stroke-width=".4" /><rect x="50.800" y="139.900" width="5.400" height="7" rx=".8" fill={acceso === 'in' ? '#4f7dff' : '#fff'} stroke="#aab4c8" stroke-width=".4" />
    <ellipse cx="162" cy="139" rx="6" ry="3.500" fill="#d9dfeb" stroke="#9aa5bd" />
    <path d="M222 112h20l6 22h-32z" fill="#59627d" /><rect x="162" y="22" width="140" height="92" rx="7" fill="#1c2547" />
    <rect x="167" y="27" width="130" height="80" rx="3" fill="#f2f6ff" /><path d="M167 30a3 3 0 0 1 3-3h124a3 3 0 0 1 3 3v8H167z" fill="#3458e0" /><text x="174" y="35.500" class="pc-ti">desideri.txt</text>{['#ff6b6b', '#ffd34d', '#4cd07d'].map((c, k) => <circle key={c} cx={276 + k * 7} cy="32.500" r="2" fill={c} />)}
    {righe.map((t, k) => <text key={k} x="176" y={56 + k * 16} class="pc-tx">{t}</text>)}
    {s.f !== 'festa' && <rect class="pc-cur" x={176 + righe[ult].length * 7.200} y={45 + ult * 16} width="2" height="13" fill="#3458e0" />}
    {s.f === 'festa' && <g class="pc-ok"><rect x="232" y="28.500" width="38" height="8" rx="4" fill="#2fae7b" /><text x="251" y="34.700" class="pc-sv">Salvato ✓</text></g>}
    <g transform="translate(300 124)"><path d="M-8 10h16l-2-12h-12z" fill="#ffcf3a" /><path d="M-3-2l-3-10M2-2l2-11" stroke="#e2383f" stroke-width="2" stroke-linecap="round" /></g>
    <Braccio p="pc" n="2" x={72} y={110} style1={l1} style2={l2} /><Braccio p="pc" n="1" x={108} y={108} style1={r1} style2={r2} />
  </g></Scenetta>
}
