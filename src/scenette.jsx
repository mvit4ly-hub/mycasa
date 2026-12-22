// I disegni animati con Otto. Spesa: la mongolfiera. Farmaci: il dottor Otto. Blocco note: Otto al computer. Non si fermano mai, tranne quando non si vedono.
import { useEffect, useRef, useState } from 'preact/hooks'
import { Pelo, Fronte } from './otto.jsx'
import { inizOf, inizColor } from './ui.jsx'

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
        <circle cx={px} cy={py} r={r * .5} fill={inizColor(x.name)} /><text x={px} y={py + r * .23} font-size={r * .65} font-weight="700" text-anchor="middle" fill="#141a33">{inizOf(x.name)}</text></g></g></g></g> })}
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
// Il dottor Otto tiene la cartella con tutte e due le zampe; i flaconi si illuminano uno alla volta, o resta acceso quello scelto
export function Dottore({ l, sel, onPick, tinte }) {
  const v = l.length ? l : [0, 1, 2].map(t => ({ id: 'v' + t, n: 0, t })), max = l[0]?.n || 1, n = v.length
  const [cur, setCur] = useState(0), r = useGiro(1800, () => setCur(c => c + 1)), i = sel ? v.indexOf(sel) : cur % n
  const fl = v.map((m, k) => { const q = m.n / max, h = 26 + 22 * q, w = 18 + 9 * q; return { m, x: 168 + (k + .5) * (136 / n), h, w } })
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
    <g transform="translate(74 115)"><rect x="-11" y="-14" width="22" height="28" rx="2" fill="#c9905a" /><rect x="-9" y="-11" width="18" height="23" fill="#fff" /><path d="M-5-15h10v4H-5z" fill="#8f9ab8" /><path d="M-6-5h12M-6 0h12M-6 5h8" stroke="#9fb0cc" stroke-width="1.300" /></g>
    <Braccio p="dt" n="2" x={56} y={110} camice style1={{ transform: 'rotate(128.8deg)' }} style2={{ transform: 'rotate(-137deg)' }} />
    <Braccio p="dt" n="1" x={92} y={108} camice style1={{ transform: 'rotate(50.6deg)' }} style2={{ transform: 'rotate(132deg)' }} />
  </g></Scenetta>
}

// ---------- Blocco note: Otto al computer ----------
// Otto, di spalle, batte sulla tastiera e sullo schermo compaiono, lettera per lettera, le cose che vuole. Poi salva, festeggia e ne scrive un'altra, a caso.
const DESIDERI = [['Lista spesa:', 'ossi, ossi,', 'altri ossi'], ['Domani:', 'dormire, poi', 'dormire'], ['Caro gatto,', 'la poltrona', 'è mia'], ['Prendimi', 'una palla,', 'anzi 10'], ['Idea:', 'abbaiare al', 'postino'], ['Per cena:', 'la pasta', 'di tutti'], ['Voglio:', 'un divano', 'tutto mio'], ['Sogno:', 'passeggiata', 'lunghissima']]
const nuovo = k => { let j; do j = Math.floor(Math.random() * DESIDERI.length); while (j === k && DESIDERI.length > 1); return j }
// Otto è di spalle: la tastiera è davanti a lui sulla scrivania, con la barra spaziatrice dalla sua parte (in basso).
// Le zampe battono sui tasti ai lati della testa, ognuno si accende quando viene premuto
const TASTO = (r, c) => ({ id: r + '-' + c, x: 100 + c * 12 + r * 2, y: 99.500 + r * 3.600 }), SPAZIO = { id: 'sp', x: 184, y: 110.400 }, INVIO = { id: 'in', x: 224, y: 101.500 }
const CASA = { s: TASTO(1, 1), d: TASTO(1, 8) }, SPALLA = { s: [134, 124], d: [186, 124] }
// su: quanto la zampa sta sollevata sopra il tasto (1 = lo preme, 6 = è in aria)
const posa = (lato, p, su) => { const [sx, sy] = SPALLA[lato], [a, g] = ik(sx, sy, p.x, p.y - 2 - su, lato === 's' ? -1 : 1), tr = 'transform .1s cubic-bezier(.3,.7,.4,1)'; return [{ transform: `rotate(${a}deg)`, transition: tr }, { transform: `rotate(${g}deg)`, transition: tr }] }
const OttoDiSpalle = () => <g>
  <g class="sp-coda" style={{ transformOrigin: '192px 154px' }}><path d="M190 156c12-4 20-14 22-28 1-5 7-4 7 1-1 16-12 28-28 32z" fill="url(#o-body)" /><path d="M212 130c1-5 7-5 7 0-1 5-3 9-6 12-1-4-1-8-1-12z" fill="#fff3dd" /></g>
  <path d="M124 172c-3-24 4-44 18-55h36c14 11 21 31 18 55z" fill="url(#o-body)" /><path d="M153 120c-2 18 0 36 3 52h8c3-16 5-34 3-52z" fill="#a5642b" opacity=".18" />
  {/* La sedia: lo schienale copre la schiena di Otto */}
  <path d="M157 160h6v12h-6z" fill="#1f6f63" /><rect x="128" y="136" width="64" height="28" rx="12" fill="#2fae9b" /><path d="M136 141q24-5 48 0" fill="none" stroke="#7ee0cf" stroke-width="2.400" stroke-linecap="round" /><rect x="128" y="136" width="64" height="28" rx="12" fill="none" stroke="#1f7f71" stroke-width="1.500" />
  <path d="M136 114c7 6 41 6 48 0l2 8c-9 7-43 7-52 0z" fill="#2a4bd0" /><path d="M138 115c8 5 36 5 44 0" fill="none" stroke="#7f9bff" stroke-width="1.400" stroke-linecap="round" />
  <g class="sp-testa" style={{ transformOrigin: '160px 116px' }}>
    <ellipse cx="160" cy="96" rx="25" ry="24" fill="url(#o-head)" /><path d="M146 76q14-7 28 0" fill="none" stroke="#fbd9a6" stroke-width="2.200" stroke-linecap="round" opacity=".8" /><path d="M150 112q10 4 20 0" fill="none" stroke="#a5642b" stroke-width="1.400" stroke-linecap="round" opacity=".5" />
    <g class="sp-or" style={{ transformOrigin: '139px 82px' }}><path d="M140 78c-12-2-19 10-18 26 1 10 6 15 10 13 6-3 8-14 9-24 1-7 1-12-1-15z" fill="url(#o-ear)" /></g>
    <g class="sp-or d" style={{ transformOrigin: '181px 82px' }}><path d="M180 78c12-2 19 10 18 26-1 10-6 15-10 13-6-3-8-14-9-24-1-7-1-12 1-15z" fill="url(#o-ear)" /></g>
  </g>
</g>
export function Computer() {
  const st = useRef({ k: 3, c: 0, w: 0, f: 'scrive', lato: 'd', giu: null, sx: CASA.s, dx: CASA.d, t: 0 }), [, ridisegna] = useState(0)
  const r = useGiro(105, () => {
    const s = st.current, t = DESIDERI[s.k].join('\n')
    s.giu = null; s.t++
    if (s.w > 0) s.w--
    else if (s.f === 'scrive') {
      if (s.c < t.length) {
        const ch = t[s.c++]
        s.lato = ch === '\n' || ch === ' ' ? 'd' : Math.random() < .78 ? (s.lato === 'd' ? 's' : 'd') : s.lato
        const k = ch === '\n' ? INVIO : ch === ' ' ? SPAZIO : TASTO(Math.floor(Math.random() * 3), s.lato === 's' ? Math.floor(Math.random() * 3) : 7 + Math.floor(Math.random() * 3))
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
  const acceso = s.giu && (s.giu === 's' ? s.sx : s.dx).id, alza = lato => s.giu === lato ? 1 : batte ? (s.giu ? 6 : 4.500) : 2.500
  const su = s.t % 4 < 2, [l1, l2] = s.f === 'festa' ? posa('s', { x: 116, y: su ? 88 : 92 }, 0) : posa('s', s.sx, alza('s')), [r1, r2] = s.f === 'festa' ? posa('d', { x: 204, y: su ? 92 : 88 }, 0) : posa('d', s.dx, alza('d'))
  return <Scenetta k="pc"><g ref={r} class={s.f === 'festa' ? 'festa' : batte ? 'batte' : ''}>
    <Pelo /><defs><radialGradient id="pc-l" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#cfe2ff" stop-opacity=".5" /><stop offset="1" stop-color="#cfe2ff" stop-opacity="0" /></radialGradient></defs>
    <rect width="320" height="172" fill="#2b3670" /><g transform="translate(14 12)"><rect width="44" height="48" rx="3" fill="#1b2456" stroke="#8a97c9" stroke-width="2.500" /><path d="M22 0v48M0 24h44" stroke="#8a97c9" stroke-width="2" /><circle cx="32" cy="12" r="6" fill="#ffe9a8" /><circle cx="35" cy="10" r="5" fill="#1b2456" />{[[8, 8], [14, 36], [34, 34]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1" fill="#fff" />)}</g>
    <circle cx="160" cy="44" r="110" fill="url(#pc-l)" />
    <path d="M0 84h320v30H0z" fill="#c9915c" /><path d="M0 84h320" stroke="#e8bb8e" stroke-width="1.500" /><path d="M0 114h320v58H0z" fill="#8e5a33" /><path d="M0 114h320" stroke="#6e4426" stroke-width="2" />
    <path d="M148 78h24l4 10h-32z" fill="#59627d" /><rect x="84" y="4" width="152" height="78" rx="7" fill="#1c2547" />
    <rect x="89" y="9" width="142" height="68" rx="3" fill="#f2f6ff" /><path d="M89 12a3 3 0 0 1 3-3h136a3 3 0 0 1 3 3v7H89z" fill="#3458e0" /><text x="95" y="16.600" class="pc-ti">desideri.txt</text>{['#ff6b6b', '#ffd34d', '#4cd07d'].map((c, k) => <circle key={c} cx={210 + k * 7} cy="14" r="2" fill={c} />)}
    {righe.map((t, k) => <text key={k} x="98" y={34 + k * 15} class="pc-tx">{t}</text>)}
    {s.f !== 'festa' && <rect class="pc-cur" x={98 + righe[ult].length * 7.200} y={24 + ult * 15} width="2" height="12" fill="#3458e0" />}
    {s.f === 'festa' && <g class="pc-ok"><rect x="166" y="10.500" width="38" height="7.500" rx="3.700" fill="#2fae7b" /><text x="185" y="16.300" class="pc-sv">Salvato ✓</text></g>}
    <path d="M96 95h132l4 18H92z" fill="#b9c3d6" /><path d="M96 95h132l3.500 16H92.500z" fill="#dfe5f0" stroke="#9aa5bd" stroke-width=".8" stroke-linejoin="round" />
    {[0, 1, 2].map(r => [...Array(10)].map((_, c) => { const k = TASTO(r, c); return <rect key={k.id} x={k.x - 4.800} y={k.y - 1.500} width="9.600" height="3" rx=".9" fill={acceso === k.id ? '#4f7dff' : '#fff'} stroke="#aab4c8" stroke-width=".4" /> }))}
    <rect x="128" y="108.900" width="64" height="3" rx="1" fill={acceso === 'sp' ? '#4f7dff' : '#fff'} stroke="#aab4c8" stroke-width=".4" /><rect x="220" y="97.500" width="7" height="8" rx=".9" fill={acceso === 'in' ? '#4f7dff' : '#fff'} stroke="#aab4c8" stroke-width=".4" />
    <ellipse cx="252" cy="104" rx="7" ry="4" fill="#d9dfeb" stroke="#9aa5bd" />
    <g transform="translate(286 96)"><path d="M-9 12h18l-2-14h-14z" fill="#ffcf3a" /><path d="M-3-2l-3-11M2-2l2-12" stroke="#e2383f" stroke-width="2" stroke-linecap="round" /></g>
    <Braccio p="pc" n="2" x={134} y={124} style1={l1} style2={l2} /><Braccio p="pc" n="1" x={186} y={124} style1={r1} style2={r2} />
    <OttoDiSpalle />
  </g></Scenetta>
}
