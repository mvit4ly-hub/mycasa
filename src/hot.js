// Conserva scheda aperta e campi scritti quando la pagina si aggiorna a una nuova versione.
import { useState, useEffect } from 'preact/hooks'
let mem = {}
export const boot = start => {
  const h = window.claude?.hot, go = d => { mem = { ...(d || {}) }; h?.snapshot?.(() => mem); start() }
  h?.ready ? h.ready(go) : go(h?.data)
}
export function useKeep(key, init) {
  const [v, set] = useState(() => key in mem ? mem[key] : typeof init === 'function' ? init() : init)
  mem[key] = v
  useEffect(() => () => { delete mem[key] }, [])
  return [v, set]
}
