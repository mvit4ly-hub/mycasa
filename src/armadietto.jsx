// Pagina Farmaci: le medicine prese più spesso. Un armadietto che si apre, con i barattoli che si riempiono di pastiglie.
import { useState } from 'preact/hooks'
import { Icon } from './ui.jsx'
import { Vista } from './cruscotto.jsx'
import * as L from './logic.js'

// Colori delle pastiglie: chiaro e scuro, sempre gli stessi per ogni medicina
const TINTE = [['#ff8a7a', '#d93a3a'], ['#8fb0ff', '#3458e0'], ['#ffd465', '#e39a00'], ['#8fdcb4', '#1f9463'], ['#cdb0ff', '#7a4fd6'], ['#8fdbe6', '#128a9c']]
const APRE = .95, LARGO = 42
function Barattolo({ x, n, quota, tinta: [a, b], i, on, giu, onPick }) {
  // Dieci file di tre pastiglie: quante se ne riempiono dipende da quante volte è stata presa
  const file = n ? Math.max(1, Math.round(quota * 10)) : 0, base = 139, inizio = APRE + .1 + i * .18, fine = inizio + file * .07 + .35
  return <g class={'b-v' + (on ? ' su' : giu ? ' giu' : '')} style={{ animationDelay: .25 + i * .07 + 's', transformOrigin: `${x + LARGO / 2}px ${base + 3}px` }} onClick={onPick}>
    <path d={`M${x} 58c0-6 4-8 8-9h${LARGO - 16}c4 1 8 3 8 9v76a8 8 0 0 1-8 8H${x + 8}a8 8 0 0 1-8-8z`} fill="#fff" opacity=".55" />
    {[...Array(file)].map((_, r) => [0, 1, 2].map(k => { const px = x + 9.500 + k * 11.500 + (r % 2 ? 1.500 : -1.500), py = base - 3 - r * 7.400, g = ((r * 37 + k * 61 + i * 17) % 50) - 25
      return <g key={r + '-' + k} class="b-p" style={{ animationDelay: inizio + r * .07 + k * .02 + 's' }}><g transform={`rotate(${g} ${px} ${py})`}><rect x={px - 5.800} y={py - 3.200} width="11.600" height="6.400" rx="3.200" fill={(r + k) % 2 ? '#fff' : a} /><path d={`M${px} ${py - 3.200}h2.600a3.200 3.200 0 0 1 0 6.400H${px}z`} fill={b} /><path d={`M${px - 3} ${py - 1.600}h5`} stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".7" /></g></g> }))}
    <path d={`M${x} 58c0-6 4-8 8-9h${LARGO - 16}c4 1 8 3 8 9v76a8 8 0 0 1-8 8H${x + 8}a8 8 0 0 1-8-8z`} fill="none" stroke="#b9c8de" stroke-width="1.800" /><path d={`M${x + 5} 64v62`} stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85" />
    <g class="b-t" style={{ animationDelay: fine + 's' }}><rect x={x + 4} y="38" width={LARGO - 8} height="12" rx="3.500" fill={b} /><path d={`M${x + 9} 41v6M${x + 15} 41v6M${x + 21} 41v6M${x + 27} 41v6M${x + 33} 41v6`} stroke="#fff" stroke-width="1.200" opacity=".45" /></g>
    {n > 0 && <g class="b-e" style={{ animationDelay: fine + .1 + 's', transformOrigin: `${x + LARGO / 2}px 116px` }}><rect x={x + 5} y="106" width={LARGO - 10} height="20" rx="5" fill="#fff" stroke={b} stroke-width="1.800" /><text x={x + LARGO / 2} y="121" font-size="14">{n}</text></g>}
  </g>
}
function Armadietto({ l, sel, onPick }) {
  const max = l[0]?.n || 1, v = l.length ? l : [0, 1, 2, 3].map(i => ({ id: 'v' + i, n: 0, t: i })), passo = Math.min(58, 250 / v.length), x0 = 160 - passo * v.length / 2 + (passo - LARGO) / 2
  return <svg class="armad" viewBox="0 0 320 172" aria-hidden="true">
    <defs><linearGradient id="b-m" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d8f1ec" /><stop offset="1" stop-color="#bfe3e6" /></linearGradient><linearGradient id="b-a" x1="0" x2="1"><stop offset="0" stop-color="#fff" /><stop offset="1" stop-color="#dfe7f3" /></linearGradient><clipPath id="b-c"><rect width="320" height="172" rx="18" /></clipPath></defs>
    <g clip-path="url(#b-c)"><rect width="320" height="172" fill="url(#b-m)" /><g stroke="#fff" stroke-width="1.500" opacity=".55">{[34, 68, 102, 136].map(y => <path key={y} d={`M0 ${y}h320`} />)}{[40, 80, 120, 160, 200, 240, 280].map(x => <path key={x} d={`M${x} 0v172`} />)}</g>
      <rect x="20" y="22" width="280" height="142" rx="10" fill="#000" opacity=".1" /><rect x="18" y="18" width="284" height="142" rx="10" fill="url(#b-a)" /><rect x="26" y="26" width="268" height="126" rx="5" fill="#7fa9bf" /><path d="M26 26h268v12H26z" fill="#000" opacity=".12" />
      <path d="M26 143h268v9H26z" fill="#eef3fa" /><path d="M26 143h268" stroke="#b9c8de" stroke-width="1.500" />
      {/* Con pochi barattoli, ai lati ci sono cerotti e termometro */}
      {v.length < 4 && <g class="b-d">{[[56, '🧴', 34], [84, '🩹', 24], [240, '🌡️', 28], [268, '🧻', 28]].slice(v.length > 2 ? 1 : 0, v.length > 2 ? 3 : 4).map(([x, e, s], i) => <text key={i} x={v.length > 2 ? [50, 270][i] : x} y={138} font-size={s}>{e}</text>)}</g>}
      {v.map((m, i) => <Barattolo key={m.id} x={x0 + i * passo} n={m.n} quota={m.n / max} tinta={TINTE[m.t % 6]} i={i} on={sel && sel === m} giu={sel && sel !== m} onPick={() => m.n && onPick(m.id)} />)}
      {/* Gli sportelli si aprono e restano socchiusi ai lati */}
      {[[26, 26, 1], [160, 294, 0]].map(([x, o, s]) => <g key={x} class="b-s" style={{ transformOrigin: `${o}px 90px` }}><rect x={x} y="26" width="134" height="126" rx="3" fill="url(#b-a)" stroke="#b9c8de" stroke-width="1.500" /><rect x={x + 10} y="36" width="114" height="106" rx="4" fill="none" stroke="#cdd9ea" stroke-width="2" />{[0].map(() => { const cx = x + 67; return <path key="c" d={`M${cx - 7} 68h14v14h14v14h-14v14h-14v-14h-14v-14h14z`} fill="#e2383f" /> })}<circle cx={s ? x + 124 : x + 10} cy="92" r="4" fill="#8f9ab8" /></g>)}
    </g>
  </svg>
}
const volte = n => n === 1 ? '1 volta' : `${n} volte`
export function PiuUsati({ c }) {
  const l = L.mostTaken(c.s.meds, c.s.medlog, c.today).slice(0, 4), [id, setId] = useState(''), sel = l.find(x => x.id === id), ora = sel || l[0], pick = k => setId(id === k ? '' : k)
  return <section class="tint piu"><h2><Icon n="pill" />I più usati{ora && <span>in 30 giorni</span>}</h2>
    {ora && <p class="piu-t"><strong>{ora.name}</strong><span>{volte(ora.n)}{sel && ora.who.length > 0 && `, ${ora.who.join(' e ')}`}</span></p>}
    <div class="carr"><Vista alto="320/172"><Armadietto l={l} sel={sel} onPick={pick} /></Vista></div>
    {l.length > 0 ? <div class="piu-l due-due nomi">{l.map(x => <button key={x.id} aria-pressed={sel === x} aria-label={`${x.name}, ${volte(x.n)}`} onClick={() => pick(x.id)}><em style={{ background: TINTE[x.t % 6][1] }} /><span>{x.name}</span><b>{x.n}</b></button>)}</div>
      : <p class="calm">I barattoli si riempiono da soli: ogni volta che segnate una medicina come presa, cade una pastiglia.</p>}
  </section>
}
