// Prima pagina: la giornata con l'arco del sole, la settimana e le spese degli ultimi mesi.
import { useState, useEffect, useRef } from 'preact/hooks'
import { Icon, Ti } from './ui.jsx'
import { Wx } from './weather.jsx'
import { toggleDose, buyMed, inList } from './app.jsx'
import { toggleChore } from './house.jsx'
import * as L from './logic.js'

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches
// Un numero che sale fino al suo valore
function Conta({ n, show = x => x }) {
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
    <div class="a-mid" role="status">{full ? <><strong class="festa">Tutto fatto!</strong><span>{`Medicine e faccende: ${total} su ${total}`}</span></> : total ? <><strong><Conta n={done} show={x => Math.round(x)} /><small> di {total}</small></strong><span>{done === 1 ? 'cosa fatta oggi' : 'cose fatte oggi'}</span></> : <><strong class="festa">Giornata libera</strong><span>{items.length ? 'Nessuna medicina o faccenda' : 'Niente in programma'}</span></>}</div>
    {full && <div class="corian" aria-hidden="true">{[...Array(14)].map((_, i) => <i key={i} style={{ left: 8 + i * 6.4 + '%', animationDelay: (i * 37 % 11) / 14 + 's', '--k': ['#ffd62e', '#e24f36', '#2f9d63', '#3458e0', '#b06be8'][i % 5], '--r': (i * 83 % 360) + 'deg' }} />)}</div>}
  </div>
}
const apri = (c, x) => x.k === 'scad' ? c.open('deadline', x.id) : x.k === 'evento' ? c.open('event', { id: x.id, date: x.date || x.x.date }) : x.k === 'faccenda' ? c.open('chore', x.id) : x.k === 'cosa' ? c.open('thing', x.id) : c.go('medicine')
function Azione({ c, x }) {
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
function Spese({ c }) {
  const l = L.lastMonths(c.s, c.today), now = l[l.length - 1], [k, setK] = useState(''), sel = l.find(x => x.key === k) || now, lim = L.limitInfo(c.s, now.key), top = Math.max(...l.map(x => x.total), lim?.limit || 0, 1)
  const mese = (key, o = 'long') => L.fmtDate(key + '-01', { month: o }).replace('.', ''), a = mese(sel.key), tondo = n => L.euro(n).replace(/,00/, '')
  const left = lim && lim.limit - sel.total
  return <section class="tint az cr cr-spese"><h2><Icon n="wallet" />Le spese<button class="vai" aria-label="Apri i costi" onClick={() => c.go('scadenze')}><Icon n="next" s={20} /></button></h2>
    <div class="sp-top"><strong><Conta n={sel.total} show={L.euro} /></strong><span>{/^[ao]/.test(a) ? 'ad' : 'a'} {a}</span></div>
    {lim && <p class={'sp-lim' + (left < 0 ? ' over' : '')}><Icon n={left < 0 ? 'bell' : 'target'} s={17} />{left < 0 ? `${L.euro(-left)} oltre il limite` : `${sel === now ? 'Restano' : 'Avanzati'} ${L.euro(left)}`}</p>}
    {!l.some(x => x.total) ? <p class="calm">Quando segnate le spese, qui vedete come vanno i mesi.</p> : <div class="sp-gr">{lim && <i class="sp-linea" style={{ bottom: `calc(24px + (100% - 24px) * ${lim.limit / top * .86})` }}><span>Limite {tondo(lim.limit)}</span></i>}
      {l.map((x, i) => <button key={x.key} aria-pressed={sel === x} aria-label={`${mese(x.key)}: ${L.euro(x.total)}`} onClick={() => setK(x.key)}><i style={{ height: Math.max(x.total ? 3 : 1, x.total / top * 86) + '%', animationDelay: .2 + i * .08 + 's' }} class={lim && x.total > lim.limit ? 'over' : ''} /><span>{mese(x.key, 'short')}</span></button>)}</div>}
  </section>
}
export const Cruscotto = ({ c }) => <><Giornata c={c} /><Settimana c={c} /><Spese c={c} /></>
