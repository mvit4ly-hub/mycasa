// Prima pagina: la giornata con l'arco del sole, la settimana e le spese degli ultimi mesi.
import { useState, useEffect, useRef } from 'preact/hooks'
import { Icon, Ti } from './ui.jsx'
import { Wx } from './weather.jsx'
import { toggleDose, buyMed, inList } from './app.jsx'
import { toggleChore } from './house.jsx'
import { segnaNota } from './note.jsx'
import * as L from './logic.js'

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches
// Disegna il contenuto solo quando entra nello schermo: così l'animazione si vede anche se sta più in basso. `alto`: proporzioni del posto vuoto
export function Vista({ alto, children }) {
  const r = useRef(), [si, set] = useState(!window.IntersectionObserver)
  useEffect(() => { if (si) return; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); o.disconnect() } }, { threshold: .35 }); o.observe(r.current); return () => o.disconnect() }, [si])
  return si ? children : <div ref={r} style={{ aspectRatio: alto }} />
}
// Un numero che sale fino al suo valore
export function Conta({ n, show = x => x }) {
  const [v, set] = useState(() => calm() ? n : 0), from = useRef(0)
  useEffect(() => {
    if (calm()) { set(n); return }
    const a = from.current, t0 = performance.now(); let id
    const step = t => { const p = Math.min(1, (t - t0) / 900), e = 1 - (1 - p) ** 3; from.current = a + (n - a) * e; set(from.current); if (p < 1) id = requestAnimationFrame(step); else from.current = n }
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id)
  }, [n])
  return <>{show(v)}</>
}

// ---------- La giornata ----------
const CX = 160, CY = 170, R = 148, MAX = 62
const at = (p, r = R) => { const a = (-MAX + p * MAX * 2) * Math.PI / 180; return [CX + r * Math.sin(a), CY - r * Math.cos(a)] }
const [x0, y0] = at(0), [x1, y1] = at(1), ARCO = `M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}`
function Arco({ hm, items, done, total }) {
  const p = L.dayPart(hm), h = +hm.slice(0, 2), night = h < 6 || h >= 19, full = total > 0 && done === total
  // Cose alla stessa ora: un punto solo, fatto quando sono fatte tutte
  const pts = new Map(); for (const x of items) if (x.time) { const o = pts.get(x.time) || { all: true, late: false, icon: x.icon }; o.all &&= !!(x.done || x.past); o.late ||= !!x.late; pts.set(x.time, o) }
  return <div class="arco"><svg viewBox="0 0 320 122" aria-hidden="true">
    <defs><linearGradient id="c-arco" x1="0" x2="1"><stop offset="0" stop-color="#ffb03a" /><stop offset=".35" stop-color="#ffd62e" /><stop offset=".68" stop-color="#ff8a5c" /><stop offset="1" stop-color="#5a62d6" /></linearGradient></defs>
    <path class="a-via" d={ARCO} /><path class="a-fatto" d={ARCO} pathLength="100" style={{ '--p': p * 100 }} stroke="url(#c-arco)" />
    {[0, 1 / 3, 2 / 3, 1].map((q, i) => { const [x, y] = at(q, i % 3 ? R - 27 : R); return <text key={i} x={x} y={i % 3 ? y + 4 : y + 25}>{[6, 12, 18, 24][i]}</text> })}
    {[...pts].sort((a, b) => a[0].localeCompare(b[0])).map(([t, o], i) => { const [x, y] = at(L.dayPart(t)), st = o.all ? ' ok' : o.late ? ' late' : ''; return <g key={t + st} class={'a-p' + st} style={{ transformOrigin: `${x}px ${y}px`, animationDelay: .5 + i * .09 + 's' }}><circle cx={x} cy={y} r="7.5" />{o.all && <path d={`M${x - 3.2} ${y + .2}l2.3 2.4 4.2-4.8`} />}</g> })}
    <g class="a-ora" style={{ '--g': -MAX + p * MAX * 2 + 'deg', transformOrigin: `${CX}px ${CY}px` }}>{night ? <g class="a-luna"><circle cx={CX} cy={CY - R} r="13" fill="#37418f" stroke="#fff" stroke-width="2.5" /><path d={`M${CX + 2.5} ${CY - R - 7.500}a7.500 7.500 0 1 0 5 11.500a6.500 6.500 0 0 1-5-11.500z`} fill="#ffe9a3" /></g>
      : <><g class="a-raggi">{[...Array(8)].map((_, i) => <path key={i} d={`M${CX} ${CY - R - 15}v-4`} transform={`rotate(${i * 45} ${CX} ${CY - R})`} />)}</g><circle cx={CX} cy={CY - R} r="11.5" fill="#ffcf21" stroke="#fff" stroke-width="2.5" /></>}</g>
  </svg>
    <div class="a-mid" role="status">{full ? <><strong class="festa">Tutto fatto!</strong><span>{`Cose di oggi: ${total} su ${total}`}</span></> : total ? <><strong><Conta n={done} show={x => Math.round(x)} /><small> di {total}</small></strong><span>{done === 1 ? 'cosa fatta oggi' : 'cose fatte oggi'}</span></> : <><strong class="festa">Giornata libera</strong><span>{items.length ? 'Niente da segnare come fatto' : 'Niente in programma'}</span></>}</div>
    {full && <div class="corian" aria-hidden="true">{[...Array(14)].map((_, i) => <i key={i} style={{ left: 8 + i * 6.4 + '%', animationDelay: (i * 37 % 11) / 14 + 's', '--k': ['#ffd62e', '#e24f36', '#2f9d63', '#3458e0', '#b06be8'][i % 5], '--r': (i * 83 % 360) + 'deg' }} />)}</div>}
  </div>
}
const apri = (c, x) => x.k === 'scad' ? c.open('deadline', x.id) : x.k === 'evento' ? c.open('event', { id: x.id, date: x.date || x.x.date }) : x.k === 'faccenda' ? c.open('chore', x.id) : x.k === 'cosa' ? c.open('thing', x.id) : x.k === 'nota' ? c.open('note', x.x.n.id) : c.go('medicine')
function Azione({ c, x }) {
  if (x.k === 'nota') return <button class="tick" role="checkbox" aria-checked={!!x.done} aria-label={`${x.title}: fatto`} onClick={() => segnaNota(c, x.x)}><Icon n="check" /></button>
  if (x.k === 'dose' || x.k === 'faccenda') return <button class="tick" role="checkbox" aria-checked={!!x.done} aria-label={x.k === 'dose' ? `${x.title} delle ${x.time} presa` : `${x.title} fatta`} onClick={() => x.k === 'dose' ? toggleDose(c, x.x) : toggleChore(c, x.x)}><Icon n="check" /></button>
  if (x.ack) return <button class="read-ok" onClick={() => c.write([{ op: 'patch', col: 'deadlines', id: x.id, data: { ['acks.' + c.uid]: Date.now() } }], 'Lettura confermata', [{ op: 'patch', col: 'deadlines', id: x.id, data: { ['acks.' + c.uid]: null } }])}><Icon n="check" s={18} />Ho letto</button>
  if (x.k === 'scorta') return inList(c, x.x) ? <span class="inl"><Icon n="check" s={18} />In lista</span> : c.can.edit && <button class="read-ok" onClick={() => buyMed(c, x.x)}><Icon n="cart" s={18} />Alla spesa</button>
  return null
}
function Giornata({ c }) {
  const [tutto, setTutto] = useState(false), b = L.dayBoard(c.s, c.uid, c.today, c.hm), da = b.items.filter(x => !x.done && !x.past), list = tutto ? b.items : da.slice(0, 5), more = b.items.length - list.length
  return <section class="tint cr cr-oggi"><h2><Icon n="clock" />La giornata</h2>
    <Arco hm={c.hm} items={b.items} done={b.done} total={b.total} />
    {list.length > 0 ? <ul class="rows fac">{list.map((x, i) => <li key={x.k + x.id} class={(x.done ? 'ok' : x.late ? 'late' : '') + (x.past ? ' past' : '')} style={{ animationDelay: .25 + i * .07 + 's' }}>
      <button class="main" onClick={() => apri(c, x)}><Ti n={x.icon} /><span class="tx"><strong>{x.title}</strong><span>{[x.time && `Ore ${x.time}`, x.sub].filter(Boolean).join(', ').replace(/^./, y => y.toUpperCase())}</span></span></button><Azione c={c} x={x} /></li>)}</ul>
      : b.items.length > 0 && <p class="calm">Non resta niente per oggi.</p>}
    {(more > 0 || tutto) && <div class="mb"><button class="btn" aria-expanded={tutto} onClick={() => setTutto(!tutto)}>{tutto ? 'Mostra meno' : da.length > 5 ? `Mostra tutto (${b.items.length})` : `Mostra le cose fatte (${more})`}</button></div>}
  </section>
}

// ---------- La settimana ----------
function Settimana({ c }) {
  const w = L.weekBoard(c.s, c.today), [day, setDay] = useState(''), meteo = c.weather && !c.weather.down ? c.weather.days : []
  const sel = w.find(x => x.day === day), list = sel ? sel.items.map(x => ({ ...x, day })) : w.slice(1).flatMap(x => x.items.map(y => ({ ...y, day: x.day }))).filter((x, i, l) => l.findIndex(y => y.k === x.k && y.id === x.id) === i).slice(0, 4)
  return <section class="tint vi cr cr-sett"><h2><Icon n="cal" />La settimana<button class="vai" aria-label="Apri l’agenda di famiglia" onClick={() => c.go('agenda')}><Icon n="next" s={20} /></button></h2>
    <div class="sett">{w.map((x, i) => { const m = meteo.find(d => d.date === x.day), d = L.toDate(x.day)
      return <button key={x.day} aria-pressed={day === x.day} class={i ? '' : 'qui'} style={{ animationDelay: .15 + i * .06 + 's' }} aria-label={`${L.dayLabel(x.day, c.today)}, ${x.items.length === 1 ? '1 cosa' : `${x.items.length} cose`}`} onClick={() => setDay(day === x.day ? '' : x.day)}>
        <span>{'DLMMGVS'[d.getDay()]}</span><b>{d.getDate()}</b>{meteo.length > 0 && <em>{m ? <><Wx code={m.code} s={22} />{m.max}°</> : ''}</em>}<i>{x.items.slice(0, 3).map((y, j) => <u key={j} class={'i-' + y.icon} />)}</i></button> })}</div>
    <h3 class="sub">{sel ? L.dayLabel(day, c.today) : 'In arrivo'}</h3>
    {list.length ? <ul class="rows" key={day}>{list.map((x, i) => <li key={x.k + x.id + x.day} style={{ animationDelay: i * .06 + 's' }}><button class="main" onClick={() => apri(c, x)}><Ti n={x.icon} /><span class="tx"><strong>{x.title}</strong><span>{[!sel && L.dayLabel(x.day, c.today), x.sub].filter(Boolean).join(', ')}</span></span></button></li>)}</ul> : <p class="calm">{sel ? 'Niente in programma.' : 'Niente nei prossimi giorni.'}</p>}
  </section>
}

// ---------- Le spese ----------
// Il quartiere dei mesi: ogni palazzo è alto quanto si è speso, tetto compreso. Quello di questo mese è in costruzione, il filo con gli uccellini è il limite
const TERRA = 158, ALTO = 112, CASE = [['#f08a5d', '#b8512a', '#c4532f'], ['#4fb3a5', '#23756a', '#2c6f7d'], ['#f2b84b', '#b97a12', '#a85a2a'], ['#7d92ea', '#4456b0', '#39458f'], ['#e3809d', '#a8435f', '#8f3552'], ['#8bbf6a', '#4f8234', '#7a5230']]
function Palazzo({ x, h, n, on, luce, d }) {
  const [a, b, c] = CASE[n % 6], w = 36, tipo = n % 3, tetto = h < 16 ? Math.min(h, 7) : tipo === 1 ? 5 : 11, corpo = h - tetto, top = TERRA - corpo, piani = Math.max(0, Math.floor((corpo - 15) / 13)), m = x + w / 2
  return <g class={'pz' + (on ? ' on' : '')} style={{ transformOrigin: `${m}px ${TERRA}px`, animationDelay: d + 's' }}>
    {tipo === 1 || h < 16 ? <><path d={`M${x - 2} ${top - tetto}h${w + 4}v${tetto}h-${w + 4}z`} fill={c} /></> : tipo === 0 ? <path d={`M${x - 3} ${top}L${m} ${top - tetto}L${x + w + 3} ${top}z`} fill={c} /> : <path d={`M${x} ${top}a${w / 2} ${tetto} 0 0 1 ${w} 0z`} fill={c} />}
    {corpo > 0 && <><rect x={x} y={top} width={w} height={corpo} fill={a} /><rect x={x + w - 9} y={top} width="9" height={corpo} fill={b} opacity=".35" /><rect x={x} y={top} width={w} height="2.5" fill="#000" opacity=".13" /></>}
    {[...Array(piani)].map((_, r) => [0, 1, 2].map(k => { const acceso = on || (luce && (r * 5 + k * 3 + n) % 4 !== 0)
      return <rect key={r + '-' + k + on} class={acceso ? 'pz-f' : ''} style={on ? { animationDelay: d + .35 + ((r * 3 + k) % 7) * .05 + 's' } : undefined} x={x + 5 + k * 10} y={top + 6 + r * 13} width="6" height="7.5" rx="1" fill={acceso ? '#ffe27a' : '#fff'} opacity={acceso ? 1 : .42} /> }))}
    {corpo >= 13 && <><path d={`M${m - 4.5} ${TERRA}v-7.500a4.500 4.500 0 0 1 9 0v7.500z`} fill={c} /><circle cx={m + 2} cy={TERRA - 4} r=".9" fill="#ffe27a" /></>}
  </g>
}
// La gru sta accanto all'ultimo palazzo, perché il mese non è finito
const Gru = ({ h }) => { const y = TERRA - Math.max(h, 24) - 20
  return <g class="gru"><path d={`M311 ${TERRA}V${y}`} stroke="#e39a00" stroke-width="3.4" /><path d={`M311 ${TERRA}V${y}`} stroke="#fff" stroke-width="3.4" stroke-dasharray="3 5" opacity=".45" /><path d={`M318 ${y}H262M311 ${y - 8}L270 ${y}M311 ${y - 8}L317 ${y}M311 ${y}v-8`} stroke="#e39a00" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" /><rect x="314" y={y} width="6" height="6" fill="#6b7389" />
    <g class="gru-g" style={{ transformOrigin: `276px ${y}px` }}><path d={`M276 ${y}v8`} stroke="#5b6479" stroke-width="1.2" /><rect x="271" y={y + 8} width="10" height="5" rx="1" fill="#c4532f" /></g></g> }
const Uccellino = ({ x, y, k, d, via }) => <g class={'uc' + (via ? ' via' : '')} style={{ animationDelay: d + 's' }}><path d={`M${x - 6} ${y - 5}l-5-1.500 4.500-2z`} fill={k} /><ellipse cx={x} cy={y - 5} rx="6" ry="4.600" fill={k} /><circle cx={x + 4.500} cy={y - 9} r="3.200" fill={k} /><path d={`M${x + 7.200} ${y - 9.500}l3.400 1-3.400 1z`} fill="#f5a800" /><circle cx={x + 5.300} cy={y - 9.600} r=".8" fill="#141a33" /><ellipse cx={x - 1} cy={y - 5} rx="3" ry="2" fill="#fff" opacity=".4" /></g>
function Quartiere({ l, sel, lim, top, night }) {
  const alt = n => n / top * ALTO, fy = lim && TERRA - alt(lim.limit), via = lim?.left < 0, px = i => 14 + i * 49
  return <svg class={'quart'} viewBox="0 0 320 184" aria-hidden="true">
    <defs><clipPath id="q-c"><rect width="320" height="164" rx="18" /></clipPath><linearGradient id="q-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color={night ? '#25306f' : '#a9d4ff'} /><stop offset="1" stop-color={night ? '#5a62a8' : '#eef7ff'} /></linearGradient></defs>
    <g clip-path="url(#q-c)"><rect width="320" height="164" fill="url(#q-g)" />
      {night ? <>{[[30, 18], [88, 34], [140, 14], [196, 30], [236, 12], [60, 52], [168, 48]].map(([x, y], i) => <circle key={i} class="q-st" style={{ animationDelay: i * .4 + 's' }} cx={x} cy={y} r="1.300" fill="#fff" />)}<path d="M292 14a11 11 0 1 0 9 16 9.500 9.500 0 0 1-9-16z" fill="#ffe9a3" /></> : <circle class="q-sole" cx="34" cy="28" r="12" fill="#ffd23a" />}
      <g class="q-nu" fill="#fff" opacity={night ? .22 : .9}><path d="M20 46a7 7 0 0 1 1-14 11 11 0 0 1 21 2 6 6 0 0 1 1 12z" /></g><g class="q-nu b" fill="#fff" opacity={night ? .16 : .75}><path d="M20 30a6 6 0 0 1 1-12 9 9 0 0 1 17 2 5 5 0 0 1 1 10z" /></g>
      <path d="M0 140C40 122 78 134 120 128S220 118 260 130 310 124 320 126V164H0z" fill={night ? '#39428a' : '#bfe0c4'} /><path d={`M0 ${TERRA - 3}h320v10H0z`} fill={night ? '#2f5a55' : '#7fbf7a'} /></g>
    {l.map((x, i) => x.total > 0 ? <Palazzo key={x.key} x={px(i)} h={Math.max(6, alt(x.total))} n={+x.key.slice(5) - 1} on={sel === x} luce={night} d={.15 + i * .1} /> : <g key={x.key} class="pz" style={{ transformOrigin: `${px(i) + 18}px ${TERRA}px`, animationDelay: .15 + i * .1 + 's' }}><path d={`M${px(i) + 18} ${TERRA}v-9`} stroke="#8a6a4c" stroke-width="2.400" /><circle cx={px(i) + 18} cy={TERRA - 13} r="7" fill="#57a05a" /></g>)}
    <Gru h={alt(l[l.length - 1].total)} />
    {lim && <g class="filo"><path d={`M3 ${TERRA}V${fy - 4}M317.500 ${TERRA}V${fy - 4}`} stroke="#8a5d3a" stroke-width="3" stroke-linecap="round" /><path d={`M3 ${fy}H317`} stroke={via ? '#e0392b' : night ? '#fff' : '#2b3358'} stroke-width="1.600" />
      <g clip-path="url(#q-c)"><Uccellino x={110} y={fy} k="#3458e0" d={0} via={via} /><Uccellino x={136} y={fy} k="#e2574c" d={.9} via={via} /><Uccellino x={206} y={fy} k="#2f9d63" d={1.700} via={via} /></g></g>}
    <path d="M0 161.500H320" stroke={night ? '#2c3460' : '#a8946c'} stroke-width="5" stroke-linecap="round" />
    <g class="q-auto"><path d="M2 158c0-3 2-4 5-4l4-5c1-1 2-1.500 3-1.500h7c1.500 0 2.500.5 3.500 1.500l4 5c3 0 4.500 1.500 4.500 4v2H2z" fill="#ffc933" /><path d="M9.500 154l3-4h3.500v4zM17.500 154v-4h3.500l3.500 4z" fill="#2b3358" opacity=".75" /><circle cx="9" cy="160" r="2.800" fill="#1d2238" /><circle cx="25" cy="160" r="2.800" fill="#1d2238" /></g>
  </svg>
}
function Spese({ c }) {
  const l = L.lastMonths(c.s, c.today), now = l[l.length - 1], [k, setK] = useState(''), sel = l.find(x => x.key === k) || now, lim = L.limitInfo(c.s, now.key), top = Math.max(...l.map(x => x.total), lim?.limit || 0, 1), h = +c.hm.slice(0, 2)
  const mese = (key, o = 'long') => L.fmtDate(key + '-01', { month: o }).replace('.', ''), a = mese(sel.key), left = lim && lim.limit - sel.total
  return <section class="tint az cr cr-spese"><h2><Icon n="wallet" />Le spese<button class="vai" aria-label="Apri i costi" onClick={() => c.go('scadenze')}><Icon n="next" s={20} /></button></h2>
    <div class="sp-top"><strong><Conta n={sel.total} show={L.euro} /></strong><span>{/^[ao]/.test(a) ? 'ad' : 'a'} {a}</span></div>
    {lim && <p class={'sp-lim' + (left < 0 ? ' rosso' : '')}><Icon n={left < 0 ? 'bell' : 'target'} s={17} /><span>{left < 0 ? `${L.euro(-left)} oltre il limite` : `${sel === now ? 'Restano' : 'Avanzati'} ${L.euro(left)}`}<small>, limite {L.euro(lim.limit).replace(/,00/, '')}</small></span></p>}
    {!l.some(x => x.total) ? <p class="calm">Quando segnate le spese, qui ogni mese diventa un palazzo: più è alto, più avete speso.</p> : <div class="sp-gr"><Vista alto="320/184"><Quartiere l={l} sel={sel} lim={lim} top={top} night={h < 6 || h >= 19} /></Vista>
      <div class="sp-mesi">{l.map(x => <button key={x.key} aria-pressed={sel === x} aria-label={`${mese(x.key)}: ${L.euro(x.total)}`} onClick={() => setK(x.key)}><span>{mese(x.key, 'short')}</span></button>)}</div></div>}
  </section>
}
export const Cruscotto = ({ c }) => <><Giornata c={c} /><Settimana c={c} /><Spese c={c} /></>
