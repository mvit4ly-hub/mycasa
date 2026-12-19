// Pagina Spesa: i prodotti comprati più spesso, in un carrello. Più una cosa è grande, più volte è stata comprata.
import { useState } from 'preact/hooks'
import { Icon } from './ui.jsx'
import { newId } from './app.jsx'
import { Conta, Vista } from './cruscotto.jsx'
import { setFold } from './fold.jsx'
import * as L from './logic.js'

// Posti nel carrello, dal più comprato: il primo sta in cima come una vetta, gli ultimi sul fondo dietro la rete
const POSTI = [[178, 62], [130, 88], [224, 88], [178, 116], [106, 122], [246, 122], [142, 132], [212, 132]]
function Carrello({ l, sel, onPick }) {
  const max = l[0]?.n || 1
  return <svg class="carr" viewBox="0 0 320 196" aria-hidden="true">
    <defs><clipPath id="k-c"><rect width="320" height="180" rx="18" /></clipPath><linearGradient id="k-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff1cf" /><stop offset="1" stop-color="#ffe2b8" /></linearGradient><linearGradient id="k-m" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e9eef8" /><stop offset="1" stop-color="#8f9ab8" /></linearGradient></defs>
    <g clip-path="url(#k-c)"><rect width="320" height="180" fill="url(#k-g)" />
      {/* Scaffali sullo sfondo e tenda a righe */}
      {[[14, 0], [242, 3]].map(([x, o]) => <g key={x} opacity=".5"><path d={`M${x} 44h64v112h-64z`} fill="#f3c98b" />{[0, 1, 2, 3].map(r => <g key={r}><path d={`M${x} ${68 + r * 26}h64`} stroke="#c98f4e" stroke-width="3" />{[0, 1, 2, 3, 4].map(k => <rect key={k} x={x + 4 + k * 12} y={52 + r * 26 + (k + r) % 2 * 3} width="9" height={14 - (k + r) % 2 * 3} rx="1.500" fill={['#e2574c', '#3aa58a', '#f2b84b', '#6f8df0', '#d86f9a'][(k + r * 2 + o) % 5]} />)}</g>)}</g>)}
      <path d="M0 152h320v28H0z" fill="#e7c08a" /><path d="M0 152h320" stroke="#c98f4e" stroke-width="1.500" opacity=".6" />{[20, 90, 160, 230, 300].map(x => <path key={x} d={`M${x} 152l${(x - 160) * .35} 28`} stroke="#c98f4e" stroke-width="1" opacity=".4" />)}
      {[...Array(10)].map((_, i) => <path key={i} d={`M${i * 32} 0h32v15a16 9 0 0 1-32 0z`} fill={i % 2 ? '#fff' : '#17845a'} />)}<path d="M0 0h320v4H0z" fill="#0d5c3d" opacity=".35" />
    </g>
    <ellipse cx="172" cy="178" rx="92" ry="5" fill="#000" opacity=".14" />
    <g clip-path="url(#k-c)"><g class="k-va">
      {/* Il dietro del cesto, poi i prodotti, poi la rete davanti */}
      <path d="M78 96h198l-16 52H98z" fill="#55618a" opacity=".22" />
      {[...l].map((x, i) => [x, i]).reverse().map(([x, i]) => { const [px, py] = POSTI[i], r = 25 + 25 * (x.n / max)
        return <g key={x.id} class={'k-p' + (sel ? sel === x ? ' su' : ' giu' : '')} style={{ animationDelay: .75 + (l.length - 1 - i) * .12 + 's', transformOrigin: `${px}px ${py}px` }} onClick={() => onPick(x.id)}><g class="k-d" style={{ animationDelay: i * .7 + 's', transformOrigin: `${px}px ${py + r / 3}px` }}><text x={px} y={py + r * .36} font-size={r}>{L.emojiOf(x.name, x.cat)}</text></g></g> })}
      <g fill="none" stroke="url(#k-m)" stroke-linecap="round" stroke-linejoin="round"><g stroke-width="1.800" opacity=".9">{[1, 2, 3, 4, 5, 6, 7, 8].map(i => <path key={i} d={`M${78 + i * 22} 100L${98 + i * 18} 148`} />)}<path d="M83 112h188M88 125h178M93 137h168" /></g>
        <path d="M76 98h202l-17 51H97z" stroke-width="4" /><path d="M44 66h16c5 0 8 2 10 7l27 76c3 9 6 12 14 12h146" stroke="#7a86a8" stroke-width="4.500" /></g>
      <path d="M36 66h20" stroke="#e2383f" stroke-width="8" stroke-linecap="round" />
      {[122, 244].map(x => <g key={x} class="k-r" style={{ transformOrigin: `${x}px 171px` }}><circle cx={x} cy="171" r="8" fill="#2b3358" /><circle cx={x} cy="171" r="3.600" fill="#c8d0e4" /><path d={`M${x} 165v12M${x - 6} 171h12`} stroke="#8f9ab8" stroke-width="1.300" /></g>)}
    </g></g>
  </svg>
}
const volte = n => n === 1 ? '1 volta' : `${n} volte`
export function PiuComprati({ c }) {
  const l = L.bought(c.s.shopping, c.today).slice(0, 8), [id, setId] = useState(''), sel = l.find(x => x.id === id), pick = k => setId(id === k ? '' : k)
  const ora = sel || l[0], qui = ora && c.s.shopping.find(i => i.id === ora.id), gia = qui && qui.status !== 'dispensa'
  const rimetti = () => { setFold(L.shopFold(ora.cat), true); c.write(L.shopOps(c.s.shopping, [ora], c.uid, newId), `${ora.name}: di nuovo in lista`, [{ op: 'patch', col: 'shopping', id: ora.id, data: { status: qui.status, at: qui.at, by: qui.by, qty: qui.qty || '' } }]) }
  return <section class="tint piu"><h2><Icon n="cart" />I più comprati</h2>
    {l.length > 0 && <div class="mid"><span>{sel ? `L’ultima volta ${L.dayLabel(sel.last, c.today).toLowerCase()}` : 'Al primo posto'}</span><strong>{ora.name}</strong><span><Conta n={ora.n} show={x => volte(Math.round(x))} /> nell’ultimo anno</span></div>}
    <Vista alto="320/196"><Carrello l={l} sel={sel} onPick={pick} /></Vista>
    {l.length > 0 ? <><div class="cats prod">{l.map(x => <button key={x.id} aria-pressed={sel === x} onClick={() => pick(x.id)}><i aria-hidden="true">{L.emojiOf(x.name, x.cat)}</i><span>{x.name}<b>{volte(x.n)}</b></span></button>)}</div>
      {c.can.edit && sel && <div class="mb"><button class="btn" disabled={gia} onClick={rimetti}><Icon n={gia ? 'check' : 'plus'} s={18} />{gia ? `${sel.name}: già in lista` : `Rimetti in lista: ${sel.name}`}</button></div>}</>
      : <p class="calm">Il carrello si riempie da solo: ogni volta che toccate “Inserisci totale scontrino”, l’app conta quello che avete preso.</p>}
  </section>
}
