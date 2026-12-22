import { useState, useEffect, useRef } from 'preact/hooks'

const P = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', cal: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4', pill: 'M10 5a4.5 4.5 0 0 1 6.4 0l2.6 2.6a4.5 4.5 0 0 1 0 6.4l-5 5a4.5 4.5 0 0 1-6.4 0L5 16.4a4.5 4.5 0 0 1 0-6.4zM7.8 7.2l9 9',
  cart: 'M3 5h3l2 11h10l2-8H7M9.5 20h.01M16.5 20h.01', users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-4 2.5-6 6-6s6 2 6 6M15.5 4.5a3.5 3.5 0 0 1 0 6.3M17 14.5c2.6.6 4 2.5 4 5.5',
  plus: 'M12 5v14M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5', x: 'M6 6l12 12M18 6L6 18', next: 'M9 5l7 7-7 7', eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  bolt: 'M13 3L5 14h6l-1 7 8-11h-6z', flame: 'M12 3c1 4 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.5 1.5-4 2.5-5 .3 2 1 2.5 1.5 2.5C11.5 9 10.5 6 12 3z', drop: 'M12 3.5c3 4 6 7 6 10.5a6 6 0 0 1-12 0c0-3.5 3-6.5 6-10.5z',
  wifi: 'M3 9.5c5-4.5 13-4.5 18 0M6 13c3.5-3 8.5-3 12 0M9 16.5c1.8-1.5 4.2-1.5 6 0M12 20h.01', bin: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', car: 'M3 16v-3.5l3-1.5 2.5-4.5h6.5l3.5 4.5 2.5 1V16h-2M15 16H9M5 16H3M6 11h12.5M12 6.5V11M7 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',
  phone: 'M6 3h3.5l1.8 4.8-2.3 1.7a12 12 0 0 0 5.5 5.5l1.7-2.3L21 14.5V18a2.8 2.8 0 0 1-3 2.8C10.2 20.3 3.7 13.8 3.2 6A2.8 2.8 0 0 1 6 3z', steth: 'M6.5 3H5v6a4.5 4.5 0 0 0 9 0V3h-1.5M9.5 13.5V16a4.5 4.5 0 0 0 9 0v-2M18.5 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', tooth: 'M8 4C5 4 3.5 6 4 9c.4 2.5 1.5 3.5 2 6 .4 2.5.7 5 2.2 5 1.8 0 1.5-5 3.8-5s2 5 3.8 5c1.5 0 1.8-2.5 2.2-5 .5-2.5 1.6-3.5 2-6 .5-3-1-5-4-5-1.7 0-2.5 1-4 1S9.7 4 8 4z', tube: 'M8 3h8M9.5 3v14.5a2.5 2.5 0 0 0 5 0V3M9.5 12h5', glasses: 'M6.5 17.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17.5 17.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM10 13.5c1.3-1 2.7-1 4 0M3 13.5L5 7M21 13.5L19 7',
  down: 'M5 9l7 7 7-7', list: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 1.5-2M4 12l1 1 1.5-2M4 18l1 1 1.5-2', wallet: 'M4 7a2 2 0 0 1 2-2h11v3M4 7v10a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H6a2 2 0 0 1-2-1zM16 13.5h.01', prev: 'M15 5l-7 7 7 7', cross: 'M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z', paw: 'M12 12.5c-3 0-5.5 2.6-5.5 5 0 1.7 1.3 2.5 2.8 2.5 1.2 0 1.7-.5 2.7-.5s1.5.5 2.7.5c1.5 0 2.8-.8 2.8-2.5 0-2.4-2.5-5-5.5-5zM5 10.5v1.5M9 5.5V7.5M15 5.5V7.5M19 10.5v1.5', cut: 'M6.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.5 8L20 18M8.5 16L20 6', star: 'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z', tool: 'M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5L15 12l-3-3z', pump: 'M5 20V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14M3 20h13M7 8h5v4H7zM14 12h2a2 2 0 0 1 2 2v2.5a1.5 1.5 0 0 0 3 0V9l-3-3', book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2', store: 'M5 10v10h14V10M3 9l2-5h14l2 5c0 3-4.5 3-4.5 0 0 3-4.5 3-4.5 0 0 3-4.5 3-4.5 0 0 3-4.5 3-4.5 0zM10 20v-5h4v5', mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  card: 'M3 6h18v13H3zM7 10v5M10 10v5M12.5 10v5M17 10v5M15 10v5', cam: 'M3 8h4l2-3h6l2 3h4v12H3zM12 17a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z', pic: 'M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 16M15 9h.01',
  note: 'M5 4h14v11l-5 5H5zM19 15h-5v5M8.5 9h7M8.5 12.5h4', pin: 'M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v6', box0: 'M5 5h14v14H5z',
  cake: 'M4 20h16M5 20v-8h14v8M5 15.5c1.8 1.5 3.2 1.5 4.7 0 1.5 1.5 3.2 1.5 4.7 0 1.5 1.5 3 1.5 4.6 0M12 12V8M12 5.5V4', school: 'M2 9.500L12 5l10 4.500L12 14zM6 11.500V17c3.5 2.5 8.5 2.5 12 0v-5.5M22 9.500V15', ball: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8.500l3.5 2.6-1.3 4.100H9.800l-1.3-4.100zM12 8.500V3M15.5 11.100l5-1.800M14.2 15.200l3 4.300M9.8 15.200l-3 4.300M8.5 11.100l-5-1.8', plane: 'M10.5 13.500L3 11l1.5-1.5 7 .5L16 5.5c1.2-1.2 3-1.5 3.5-1s.2 2.3-1 3.500L14 12.500l.5 7L13 21z', broom: 'M14 10l6-7M9 8.500l6.5 5.5c-1 4-4 6.5-9.5 6.500H3.500C6 18 6 12 9 8.500zM9 20.500l2-4', shirt: 'M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-.5 1.8-2 3-4 3S8.5 5.8 8 4z', leaf: 'M5 20c0-9 4-14 15-15 0 10-4 14-10 14-2 0-3.5-1-4-2M5 20c2-5 5-8 9-10', dish: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.500a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12h.01',
  box: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9M8 6l8 4', doc: 'M6 3h8l4 4v14H6zM9 12h6M9 16h6', bell: 'M6 17v-6a6 6 0 0 1 12 0v6l1.5 1.5h-15zM10.5 21h3', edit: 'M4 20l1-4L16 5l3 3L8 19z', bag: 'M6 8h12l1 12H5zM9 8a3 3 0 0 1 6 0',
}
export const Icon = ({ n, s = 22 }) => <svg class={'i-' + n} width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={P[n]} /></svg>

// Riquadrino con l'icona: il colore dipende dal disegno, uguale in tutta l'app
export const Ti = ({ n }) => <span class={'ti i-' + n}><Icon n={n} /></span>

const TINT = ['#ffd62e', '#ffb3a1', '#9fe0bf', '#a9c1ff', '#d3c2ff', '#ffc36b']
// L'icona di prodotti, medicine e costi: l'iniziale su un colore, sempre lo stesso per la stessa lettera
export const inizOf = n => ((n || '').normalize('NFD').match(/[a-z0-9]/i)?.[0] || '?').toUpperCase()
export const inizColor = n => TINT[inizOf(n).charCodeAt(0) % TINT.length]
export const Iniz = ({ n, class: k, style }) => <i class={'inz' + (k ? ' ' + k : '')} aria-hidden="true" style={{ background: inizColor(n), ...style }}>{inizOf(n)}</i>
export const Avatar = ({ m }) => <span class="av" title={m?.name} style={{ '--h': TINT[[...(m?.id || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % TINT.length] }}>{(m?.name || '?').slice(0, 1).toUpperCase()}</span>

// `testa`: al posto del titolo, che resta solo per chi usa la lettura dello schermo
export function Sheet({ title, testa, onClose, children, foot }) {
  const ref = useRef(), prev = useRef(document.activeElement)
  useEffect(() => {
    const el = ref.current, f = el.querySelector('[data-focus]')
    ;(f || el).focus({ preventScroll: true })
    return () => prev.current?.focus?.({ preventScroll: true })
  }, [])
  const key = e => {
    if (e.key === 'Escape') { e.stopPropagation(); onClose() }
    if (e.key !== 'Tab') return
    const f = [...ref.current.querySelectorAll('button,input,select,textarea,summary')].filter(x => !x.disabled && x.offsetParent)
    const a = f[0], z = f[f.length - 1]
    if (e.shiftKey && (document.activeElement === a || document.activeElement === ref.current)) { e.preventDefault(); z.focus() }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
  }
  return <div class="veil" onClick={e => e.target === e.currentTarget && onClose()}>
    <div class="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref} onKeyDown={key}>
      <header class={testa ? 'senza' : undefined}>{testa || <h2>{title}</h2>}<button class="ico" aria-label="Chiudi" onClick={onClose}><Icon n="x" /></button></header>
      <div class="body">{children}</div>
      {foot && <footer>{foot}</footer>}
    </div>
  </div>
}

let uid = 0
export const useId = () => useState(() => `c${++uid}`)[0]
export function Field({ label, hint, error, children }) {
  const id = useId()
  return <div class="field"><label for={id}>{label}</label>{children(id)}{error ? <p class="err" role="alert">{error}</p> : hint && <p class="hint">{hint}</p>}</div>
}
export const Chips = ({ label, options, value, onChange, multi }) => <div class="chips" role="group" aria-label={label}>
  {options.map(([v, t]) => {
    const on = multi ? value.includes(v) : value === v
    return <button type="button" aria-pressed={on} key={v} onClick={() => onChange(multi ? (on ? value.filter(x => x !== v) : [...value, v]) : v)}>{t}</button>
  })}
</div>
// Eliminazione in due tocchi, senza finestre di sistema
export function Confirm({ text, sure, onYes, class: k = 'btn danger' }) {
  const [on, set] = useState(false)
  useEffect(() => { if (on) { const t = setTimeout(() => set(false), 4000); return () => clearTimeout(t) } }, [on])
  return <button type="button" class={k + (on ? ' on' : '')} onClick={() => on ? onYes() : set(true)}>{on ? sure : text}</button>
}
export const Empty = ({ icon, title, children }) => <div class="empty"><Icon n={icon} s={40} /><h3>{title}</h3><p>{children}</p></div>
