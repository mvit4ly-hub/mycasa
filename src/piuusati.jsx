// Pagina Farmaci: le medicine prese più spesso. Otto dottore le fa girare come un giocoliere: più una è grande, più volte è stata presa.
import { useState } from 'preact/hooks'
import { Icon } from './ui.jsx'
import { Vista } from './cruscotto.jsx'
import { Giocoliere } from './scenette.jsx'
import * as L from './logic.js'

// Colori delle pastiglie: chiaro e scuro, sempre gli stessi per ogni medicina
const TINTE = [['#ff8a7a', '#d93a3a'], ['#8fb0ff', '#3458e0'], ['#ffd465', '#e39a00'], ['#8fdcb4', '#1f9463'], ['#cdb0ff', '#7a4fd6'], ['#8fdbe6', '#128a9c']]
const volte = n => n === 1 ? '1 volta' : `${n} volte`
export function PiuUsati({ c }) {
  const l = L.mostTaken(c.s.meds, c.s.medlog, c.today).slice(0, 4), [id, setId] = useState(''), sel = l.find(x => x.id === id), ora = sel || l[0], pick = k => setId(id === k ? '' : k)
  return <section class="tint piu"><h2><Icon n="pill" />I più usati{ora && <span>in 30 giorni</span>}</h2>
    {ora && <p class="piu-t"><strong>{ora.name}</strong><span>{volte(ora.n)}{sel && ora.who.length > 0 && `, ${ora.who.join(' e ')}`}</span></p>}
    <Vista alto="320/172"><Giocoliere l={l} sel={sel} onPick={pick} tinte={TINTE} /></Vista>
    {l.length > 0 ? <div class="piu-l due-due nomi">{l.map(x => <button key={x.id} aria-pressed={sel === x} aria-label={`${x.name}, ${volte(x.n)}`} onClick={() => pick(x.id)}><em style={{ background: TINTE[x.t % 6][1] }} /><span>{x.name}</span><b>{x.n}</b></button>)}</div>
      : <p class="calm">Ogni volta che segnate una medicina come presa, Otto la conta e la fa volare.</p>}
  </section>
}
