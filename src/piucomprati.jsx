// Pagina Spesa: i prodotti comprati più spesso, nelle scene con Otto. Più una cosa è grande, più volte è stata comprata.
import { useState } from 'preact/hooks'
import { Icon } from './ui.jsx'
import { newId } from './app.jsx'
import { Vista } from './cruscotto.jsx'
import { Spettacolo } from './scenette.jsx'
import { setFold } from './fold.jsx'
import * as L from './logic.js'

const volte = n => n === 1 ? '1 volta' : `${n} volte`
export function PiuComprati({ c }) {
  const l = L.bought(c.s.shopping, c.today).slice(0, 4), [id, setId] = useState(''), sel = l.find(x => x.id === id), pick = k => setId(id === k ? '' : k)
  const ora = sel || l[0], qui = ora && c.s.shopping.find(i => i.id === ora.id), gia = qui && qui.status !== 'dispensa'
  const rimetti = () => { setFold(L.shopFold(ora.cat), true); c.write(L.shopOps(c.s.shopping, [ora], c.uid, newId), `${ora.name}: di nuovo in lista`, [{ op: 'patch', col: 'shopping', id: ora.id, data: { status: qui.status, at: qui.at, by: qui.by, qty: qui.qty || '' } }]) }
  return <section class="tint piu"><h2><Icon n="cart" />I più comprati{ora && <span>in un anno</span>}</h2>
    {l.length > 0 && <p class="piu-t"><strong>{ora.name}</strong><span>{volte(ora.n)}{sel ? `, l’ultima ${sel.last === c.today ? 'oggi' : `il ${L.fmtDate(sel.last, { day: 'numeric', month: 'short' })}`}` : ''}</span></p>}
    <Vista alto="320/172"><Spettacolo k="spesa" l={l} sel={sel} onPick={pick} /></Vista>
    {l.length > 0 ? <><div class="piu-l due-due">{l.map(x => <button key={x.id} aria-pressed={sel === x} aria-label={`${x.name}, ${volte(x.n)}`} onClick={() => pick(x.id)}><i aria-hidden="true">{L.emojiOf(x.name, x.cat)}</i><span>{x.name}</span><b>{x.n}</b></button>)}</div>
      {c.can.edit && sel && <div class="mb"><button class="btn" disabled={gia} onClick={rimetti}><Icon n={gia ? 'check' : 'plus'} s={18} />{gia ? `${sel.name}: già in lista` : `Rimetti in lista: ${sel.name}`}</button></div>}</>
      : <p class="calm">La scena si riempie da sola: ogni volta che chiudete la spesa, l’app conta quello che avete preso.</p>}
  </section>
}
