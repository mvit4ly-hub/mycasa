// Tabelle: si aprono e si chiudono toccando il titolo, si spostano tenendolo premuto.
// Aperte e ordine restano salvati su questo telefono.
import { useState, useEffect, useRef } from 'preact/hooks'
import { Icon } from './ui.jsx'
import { CATS, MED_CATS, COST_CATS } from './logic.js'

const load = k => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch { return [] } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
const OPEN = 'mycasa-aperte', ORDER = 'mycasa-ordine', opened = new Set(load(OPEN)), folds = new Set(), redraw = () => folds.forEach(f => f())
// Ordine di partenza: una lista sola, perché ogni tabella ha un nome diverso
const FIRST = ['confermare', 'agenda-oggi', 'faccende-oggi', 'note-oggi', 'arrivo', 'registro-casa', 'scorte', 'oggi-medicine', 'Scadute', 'Entro 30 giorni', 'Più avanti', 'sospeso', 'pagate', 'registro', 'auto', 'mediche', 'dosi', 'medicine', 'farmacia', 'negozio', 'altri', 'carte', 'agenda', 'faccende', 'note', 'famiglia', 'inviti', 'numeri', 'salute', ...CATS.map(k => 'l-' + k), 'm-In uso', ...MED_CATS.map(k => 'm-' + k), 'c-Si ripetono', ...COST_CATS.map(k => 'c-' + k)]
// Una tabella nuova, che nell'ordine salvato non c'è, va dopo quella che la precede di solito
export function mergeOrder(saved, first = FIRST) {
  const out = saved.filter((x, i) => first.includes(x) && saved.indexOf(x) === i)
  first.forEach((id, i) => { if (!out.includes(id)) out.splice(i ? out.indexOf(first[i - 1]) + 1 : 0, 0, id) })
  return out
}
// `shown`: le tabelle della pagina nel nuovo ordine. Le altre non si muovono.
export const applyOrder = (all, shown) => { const q = [...shown]; return all.map(id => shown.includes(id) ? q.shift() : id) }
let order = mergeOrder(load(ORDER))
const place = id => 10 + order.indexOf(id)

export function setFold(id, open) { open ? opened.add(id) : opened.delete(id); save(OPEN, [...opened]); redraw() }

const tables = over => [...over.children].filter(e => e.dataset.fold && !('fisso' in e.dataset)).sort((a, b) => a.style.order - b.style.order)
function reorder(over, ids, moving) {
  const all = tables(over), was = new Map(all.map(e => [e, e.offsetTop]))
  order = applyOrder(order, ids)
  for (const e of all) e.style.order = place(e.dataset.fold)
  for (const e of all) { const d = was.get(e) - e.offsetTop; if (d && e !== moving) e.animate?.([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 180, easing: 'ease-out' }) }
}
const done = () => { save(ORDER, order); redraw() }

// Trascinamento: parte dopo mezzo secondo di pressione ferma, così lo scorrimento normale resta libero
function grab(btn, y0) {
  const el = btn.closest('[data-fold]'), over = el.parentElement, main = over.closest('main,.body'), hold = y0 - el.getBoundingClientRect().top
  let y = y0, on = true
  over.classList.add('sorting'); el.classList.add('moving') // chiuse per un momento: si vedono tutte
  main.scrollTop += el.getBoundingClientRect().top + hold - y
  const follow = () => {
    const top = y - over.getBoundingClientRect().top - hold
    el.style.transform = 'none'; el.style.transform = `translateY(${top - el.offsetTop}px) scale(1.02)`
    // Scambia quando il bordo supera la metà della vicina: basta poco più di mezza riga
    const all = tables(over), me = all.indexOf(el), half = e => e.offsetTop + e.offsetHeight / 2, rest = all.filter(e => e !== el)
    const at = rest.filter((e, i) => i < me ? half(e) <= top : half(e) < top + el.offsetHeight).length, next = [...rest.slice(0, at), el, ...rest.slice(at)]
    if (next.some((e, i) => e !== all[i])) { reorder(over, next.map(e => e.dataset.fold), el); el.style.transform = `translateY(${top - el.offsetTop}px) scale(1.02)` }
  }
  const loop = () => {
    if (!on) return
    const r = main.getBoundingClientRect(), up = r.top + 90 - y, down = y - r.bottom + 90
    if (up > 0 || down > 0) { main.scrollTop += up > 0 ? -Math.min(12, up / 6) : Math.min(12, down / 6); follow() }
    requestAnimationFrame(loop)
  }
  follow(); requestAnimationFrame(loop)
  return {
    move: ny => { y = ny; follow() },
    end: () => { on = false; el.style.transform = ''; over.classList.remove('sorting'); el.classList.remove('moving'); done(); el.scrollIntoView({ block: 'nearest' }) },
  }
}
function FoldBtn({ shut, flip }) {
  const ref = useRef(), st = useRef({})
  useEffect(() => {
    const b = ref.current, s = st.current, stopScroll = e => s.drag && e.cancelable && e.preventDefault()
    const drop = () => { clearTimeout(s.t); if (s.drag) { s.drag.end(); s.drag = null; setTimeout(() => { s.skip = false }, 80) } }
    const move = e => { if (s.drag) s.drag.move(e.clientY); else if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > 10) clearTimeout(s.t) }
    s.drop = drop; s.move = move
    b.addEventListener('touchmove', stopScroll, { passive: false })
    return () => { drop(); b.removeEventListener('touchmove', stopScroll) }
  }, [])
  const down = e => {
    if (e.button) return
    const s = st.current; s.x = e.clientX; s.y = e.clientY; s.skip = false; clearTimeout(s.t)
    const id = e.pointerId
    s.t = setTimeout(() => { s.skip = true; s.drag = grab(ref.current, s.y); try { ref.current.setPointerCapture(id); navigator.vibrate?.(25) } catch {} }, 450)
  }
  // Da tastiera: Alt e freccia su o giù
  const key = e => {
    if (!e.altKey || !['ArrowUp', 'ArrowDown'].includes(e.key)) return
    e.preventDefault(); const el = ref.current.closest('[data-fold]'), ids = tables(el.parentElement).map(x => x.dataset.fold), i = ids.indexOf(el.dataset.fold), j = i + (e.key === 'ArrowUp' ? -1 : 1)
    if (ids[j]) { [ids[i], ids[j]] = [ids[j], ids[i]]; reorder(el.parentElement, ids); done() }
  }
  return <button ref={ref} class="foldb" aria-expanded={!shut} aria-label={shut ? 'Mostra' : 'Nascondi'} onClick={() => !st.current.skip && flip()} onPointerDown={down} onPointerMove={e => st.current.move(e)} onPointerUp={() => st.current.drop()} onPointerCancel={() => st.current.drop()} onContextMenu={e => e.preventDefault()} onKeyDown={key}><Icon n="down" s={20} /></button>
}
// `force`: sempre aperta, per esempio mentre si cerca; `stay`: fissa in cima, non si chiude e non si sposta; `foot`: resta visibile anche da chiusa
export function Fold({ id, class: k, head, force, stay, foot, children }) {
  const [, draw] = useState(0), shut = !opened.has(id) && !force && !stay
  useEffect(() => { const f = () => draw(n => n + 1); folds.add(f); return () => folds.delete(f) }, [])
  return <section class={k + (shut ? ' shut' : '')} data-fold={id} data-fisso={stay ? '' : undefined} style={{ order: stay ? 9 : place(id) }}><h2 class={force || stay ? '' : 'fold'}>{head}{!force && !stay && <FoldBtn shut={shut} flip={() => setFold(id, shut)} />}</h2>{!shut && children}{foot}</section>
}
