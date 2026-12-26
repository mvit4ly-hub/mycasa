// Tabelle: si aprono e si chiudono toccando il titolo. Lo stato aperto resta salvato su questo telefono.
// L'ordine è fisso: non si possono più spostare.
import { useState, useEffect } from 'preact/hooks'
import { Icon } from './ui.jsx'
import { CATS, MED_CATS, COST_CATS } from './logic.js'

const load = k => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch { return [] } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
const OPEN = 'mycasa-aperte', DEFOPEN = new Set(['agenda', 'negozio']), folds = new Set(), redraw = () => folds.forEach(f => f())
// Stato aperto/chiuso salvato: un oggetto {id: true/false} con la scelta di chi usa l'app. Chi non c'è usa il default (di norma chiuso, ma le tabelle in DEFOPEN partono aperte). Converte anche il vecchio formato (elenco di sole aperte).
const raw = load(OPEN), state = Array.isArray(raw) ? Object.fromEntries(raw.map(id => [id, true])) : (raw && typeof raw === 'object' ? raw : {})
const isOpen = id => id in state ? state[id] : DEFOPEN.has(id)
// Ordine delle tabelle: una lista sola, perché ogni tabella ha un nome diverso
const FIRST = ['confermare', 'agenda-oggi', 'note-oggi', 'arrivo', 'registro-casa', 'scorte', 'oggi-medicine', 'Scadute', 'Entro 30 giorni', 'Più avanti', 'sospeso', 'pagate', 'registro', 'auto', 'mediche', 'dosi', 'medicine', 'negozio', 'farmacia', 'altri', 'carte', 'agenda', 'numeri', 'note', 'dove', 'salute', 'famiglia', 'inviti', ...CATS.map(k => 'l-' + k), 'm-In uso', ...MED_CATS.map(k => 'm-' + k), 'c-Si ripetono', ...COST_CATS.map(k => 'c-' + k)]
// Una tabella nuova, che nell'ordine non c'è, va dopo quella che la precede di solito
export function mergeOrder(saved, first = FIRST) {
  const out = saved.filter((x, i) => first.includes(x) && saved.indexOf(x) === i)
  first.forEach((id, i) => { if (!out.includes(id)) out.splice(i ? out.indexOf(first[i - 1]) + 1 : 0, 0, id) })
  return out
}
// `shown`: le tabelle della pagina nel nuovo ordine. Le altre non si muovono.
export const applyOrder = (all, shown) => { const q = [...shown]; return all.map(id => shown.includes(id) ? q.shift() : id) }
let order = FIRST
const place = id => 10 + order.indexOf(id)

export function setFold(id, open) { state[id] = open; save(OPEN, state); redraw() }

function FoldBtn({ shut, flip }) {
  return <button class="foldb" aria-expanded={!shut} aria-label={shut ? 'Mostra' : 'Nascondi'} onClick={flip} onContextMenu={e => e.preventDefault()}><Icon n="down" s={20} /></button>
}
// `force`: sempre aperta, per esempio mentre si cerca; `stay`: fissa in cima; `foot`: resta visibile anche da chiusa
export function Fold({ id, class: k, head, force, stay, foot, children }) {
  const [, draw] = useState(0), shut = !force && !stay && !isOpen(id)
  useEffect(() => { const f = () => draw(n => n + 1); folds.add(f); return () => folds.delete(f) }, [])
  return <section class={k + (shut ? ' shut' : '')} data-fold={id} data-fisso={stay ? '' : undefined} style={{ order: stay ? 9 : place(id) }}><h2 class={force || stay ? '' : 'fold'}>{head}{!force && !stay && <FoldBtn shut={shut} flip={() => setFold(id, shut)} />}</h2>{!shut && children}{foot}</section>
}
