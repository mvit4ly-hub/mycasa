import { Capacitor } from '@capacitor/core'
// Su alcuni telefoni (Android prima del 15) la pagina sta già in mezzo alle barre del sistema, ma riceve lo stesso le loro misure:
// senza questo controllo lo spazio per le barre verrebbe contato due volte, sopra e sotto.
// `schermo` e `pagina` sono altezze, `bordi` la somma delle due barre, tutto in pixel CSS
export const giaDentro = (schermo, pagina, bordi) => bordi > 0 && schermo - pagina >= bordi * .8

export function controllaBordi(html = document.documentElement) {
  if (!Capacitor.isNativePlatform()) return
  html.setAttribute('data-app', '') // accende la fascia grigia dietro l'orologio e le icone del telefono
  // Fuori dal body, così legge sempre le misure vere
  const riga = document.createElement('i'), alte = {}
  riga.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;padding:var(--safe-area-inset-top,env(safe-area-inset-top,0px)) 0 var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))'
  html.append(riga)
  const guarda = () => {
    // Con la tastiera aperta la pagina si accorcia: vale l'altezza più grande vista con questa larghezza
    const w = innerWidth, s = getComputedStyle(riga)
    alte[w] = Math.max(alte[w] || 0, innerHeight)
    html.toggleAttribute('data-dentro', giaDentro(screen.height, alte[w], parseFloat(s.paddingTop) + parseFloat(s.paddingBottom)))
  }
  guarda(); addEventListener('resize', guarda)
  new MutationObserver(guarda).observe(html, { attributes: true, attributeFilter: ['style'] })
}
