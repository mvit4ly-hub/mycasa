// Pagina Spesa: i prodotti comprati più spesso, in un carrello. Più una cosa è grande, più volte è stata comprata.
import { useState } from 'preact/hooks'
import { Icon } from './ui.jsx'
import { newId } from './app.jsx'
import { Vista } from './cruscotto.jsx'
import { Corsa, Seduto } from './otto.jsx'
import { setFold } from './fold.jsx'
import * as L from './logic.js'

// Posti nel carrello, dal più comprato: il primo sta in cima come una vetta, gli ultimi sul fondo dietro la rete
const POSTI = [[196, 50], [160, 76], [231, 76], [196, 98], [163, 110], [228, 110], [180, 128], [212, 128]], SPINTA = 1.35, PASSO = .17
// Otto spinge il carrello dentro il negozio e si siede; poi i prodotti saltano giù dagli scaffali, gli ultimi per primi e in cima il più comprato
function Carrello({ l, sel, onPick, wear }) {
  const max = l[0]?.n || 1, quando = i => SPINTA + .15 + (l.length - 1 - i) * PASSO, fine = SPINTA + .8 + l.length * PASSO
  return <div class="carr"><svg viewBox="0 0 320 172" aria-hidden="true">
    <defs><linearGradient id="k-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff1cf" /><stop offset="1" stop-color="#ffe2b8" /></linearGradient><linearGradient id="k-m" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f1f4fb" /><stop offset="1" stop-color="#8f9ab8" /></linearGradient></defs>
    <rect width="320" height="172" fill="url(#k-g)" />
    {[[8, 0], [262, 3]].map(([x, o]) => <g key={x} opacity=".6"><path d={`M${x} 36h50v110h-50z`} fill="#f3c98b" />{[0, 1, 2, 3].map(r => <g key={r}><path d={`M${x} ${60 + r * 26}h50`} stroke="#c98f4e" stroke-width="3" />{[0, 1, 2, 3].map(k => <rect key={k} x={x + 3.500 + k * 11.500} y={44 + r * 26 + (k + r) % 2 * 3} width="9" height={14 - (k + r) % 2 * 3} rx="1.500" fill={['#e2574c', '#3aa58a', '#f2b84b', '#6f8df0', '#d86f9a'][(k + r * 2 + o) % 5]} />)}</g>)}</g>)}
    <path d="M0 143h320v29H0z" fill="#e7c08a" /><path d="M0 143h320" stroke="#c98f4e" stroke-width="1.500" opacity=".6" />{[20, 90, 160, 230, 300].map(x => <path key={x} d={`M${x} 143l${(x - 160) * .35} 29`} stroke="#c98f4e" stroke-width="1" opacity=".4" />)}
    {[...Array(10)].map((_, i) => <path key={i} d={`M${i * 32} 0h32v12a16 8 0 0 1-32 0z`} fill={i % 2 ? '#fff' : '#17845a'} />)}<path d="M0 0h320v3.500H0z" fill="#0d5c3d" opacity=".35" />
    <g class="k-va"><ellipse cx="192" cy="166" rx="60" ry="4" fill="#000" opacity=".15" />
      <g class="k-molla" style={{ animationDelay: quando(l.length - 1) + .5 + 's', animationDuration: PASSO / 2 + 's', animationIterationCount: l.length * 2 }}>
        <path d="M136 82h120l-13 56H150z" fill="#55618a" opacity=".2" />
        {[...l].map((x, i) => [x, i]).reverse().map(([x, i]) => { const [px, py] = POSTI[i], r = 22 + 24 * (x.n / max), d = quando(i) + 's'
          return <g key={x.id} class={'k-p' + (sel ? sel === x ? ' su' : ' giu' : '')} onClick={() => onPick(x.id)}><g class="k-x" style={{ '--x': (i % 2 ? 285 : 32) - px + 'px', animationDelay: d }}><g class="k-y" style={{ '--y': 52 + i % 3 * 26 - py + 'px', animationDelay: d, transformOrigin: `${px}px ${py}px` }}>
            <g class="k-d" style={{ animationDelay: fine + i * .9 + 's', transformOrigin: `${px}px ${py + r / 3}px` }}><text x={px} y={py + r * .36} font-size={r}>{L.emojiOf(x.name, x.cat)}</text></g></g></g></g> })}
        <g fill="none" stroke="url(#k-m)" stroke-linecap="round" stroke-linejoin="round"><g stroke-width="1.800" opacity=".95">{[1, 2, 3, 4, 5].map(i => <path key={i} d={`M${136 + i * 20} 84L${150 + i * 15.500} 138`} />)}<path d="M140 97h113M143 110h107M146 124h101" /></g><path d="M134 84h124l-13 55H149z" stroke-width="4" /></g>
      </g>
      <path d="M108 58h10c5 0 8 2 10 7l20 74c2 8 5 11 12 11h84" stroke="#7a86a8" stroke-width="4.500" fill="none" stroke-linecap="round" /><path d="M100 58h19" stroke="#e2383f" stroke-width="7.500" stroke-linecap="round" />
      {[164, 230].map(x => <g key={x} class="k-r" style={{ transformOrigin: `${x}px 158px` }}><circle cx={x} cy="158" r="8" fill="#2b3358" /><circle cx={x} cy="158" r="3.600" fill="#c8d0e4" /><path d={`M${x} 152v12M${x - 6} 158h12`} stroke="#8f9ab8" stroke-width="1.300" /></g>)}
    </g>
    {l.length > 0 && <g class="k-stelle">{[[158, 34, 5], [237, 30, 6], [248, 56, 4], [146, 56, 3.500]].map(([x, y, r], i) => <path key={i} style={{ animationDelay: fine + i * .35 + 's', transformOrigin: `${x}px ${y}px` }} d={`M${x} ${y - r}q${r * .2} ${r * .8} ${r} ${r}q-${r * .8} ${r * .2}-${r} ${r}q-${r * .2}-${r * .8}-${r}-${r}q${r * .8}-${r * .2} ${r}-${r}z`} fill="#ffb400" />)}</g>}
  </svg><div class="k-otto" aria-hidden="true"><Corsa wear={wear} /><Seduto wear={wear} /></div></div>
}
const volte = n => n === 1 ? '1 volta' : `${n} volte`
export function PiuComprati({ c }) {
  const l = L.bought(c.s.shopping, c.today).slice(0, 8), [id, setId] = useState(''), sel = l.find(x => x.id === id), pick = k => setId(id === k ? '' : k)
  const ora = sel || l[0], qui = ora && c.s.shopping.find(i => i.id === ora.id), gia = qui && qui.status !== 'dispensa'
  const rimetti = () => { setFold(L.shopFold(ora.cat), true); c.write(L.shopOps(c.s.shopping, [ora], c.uid, newId), `${ora.name}: di nuovo in lista`, [{ op: 'patch', col: 'shopping', id: ora.id, data: { status: qui.status, at: qui.at, by: qui.by, qty: qui.qty || '' } }]) }
  return <section class="tint piu"><h2><Icon n="cart" />I più comprati{ora && <span>in un anno</span>}</h2>
    {l.length > 0 && <p class="piu-t"><strong>{ora.name}</strong><span>{volte(ora.n)}{sel ? `, l’ultima ${sel.last === c.today ? 'oggi' : `il ${L.fmtDate(sel.last, { day: 'numeric', month: 'short' })}`}` : ''}</span></p>}
    <Vista alto="320/172"><Carrello l={l} sel={sel} onPick={pick} wear="" /></Vista>
    {l.length > 0 ? <><div class="piu-l">{l.map(x => <button key={x.id} aria-pressed={sel === x} aria-label={`${x.name}, ${volte(x.n)}`} onClick={() => pick(x.id)}><i aria-hidden="true">{L.emojiOf(x.name, x.cat)}</i><span>{x.name}</span><b>{x.n}</b></button>)}</div>
      {c.can.edit && sel && <div class="mb"><button class="btn" disabled={gia} onClick={rimetti}><Icon n={gia ? 'check' : 'plus'} s={18} />{gia ? `${sel.name}: già in lista` : `Rimetti in lista: ${sel.name}`}</button></div>}</>
      : <p class="calm">Il carrello si riempie da solo: ogni volta che chiudete la spesa, l’app conta quello che avete preso.</p>}
  </section>
}
