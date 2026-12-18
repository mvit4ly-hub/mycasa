// Pioggia vera: gocce su tre distanze, spinte dal vento, che schizzano su prato, tetto e auto e gocciolano dalla gronda.
import { useRef, useEffect } from 'preact/hooks'

// Distanza: velocità, lunghezza, spessore, opacità, quota, e dove tocca terra (pixel dal fondo)
const STRATI = [[340, 9, .7, .26, .42, [56, 70]], [540, 17, 1.05, .34, .36, [42, 56]], [790, 29, 1.5, .42, .22, [28, 42]]]
const rnd = (a, b) => a + Math.random() * (b - a)

// Altezza di tetti, tende e auto, nelle misure del disegno
const TETTI = {
  oggi: p => p > 48 && p < 192 ? 36 + Math.abs(p - 120) * .79 : p > 199 && p < 222 ? 129 : null,
  scadenze: p => p > 5 && p < 147 ? 44 + Math.abs(p - 76) * .535 : p > 190 && p < 246 ? 120 : null,
  medicine: p => p > 4 && p < 148 ? 60 : p > 148 && p < 192 ? 103 : null,
  spesa: p => p > -4 && p < 130 ? 50 : p > 147 && p < 238 ? 92 : null,
  famiglia: p => p > -34 && p < 14 ? 112 + Math.abs(p + 10) : p > 14 && p < 62 ? 62 : null,
}
const GRONDE = { oggi: [103, [52, 70, 94, 148, 170, 188]], scadenze: [95, [10, 40, 62, 90, 112, 142]], medicine: [103, [12, 33, 54, 74, 96, 116]], spesa: [102, [6, 30, 56, 80, 104, 122]], famiglia: [140, [-33, 13]] }
export function Pioggia({ forte, posto = 'oggi' }) {
  const ref = useRef()
  useEffect(() => {
    const cv = ref.current, x = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches
    let W = 0, H = 0, casa = null, gocce = [], schizzi = [], cerchi = [], gronda = [], last = 0, id, timer, t = 0
    // Misure della casa: serve a fermare le gocce su tetto e auto
    const size = () => {
      const r = cv.getBoundingClientRect(), h = cv.parentElement.querySelector('.posto:last-child .house')?.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1)
      W = r.width; H = r.height; if (!W || !H) return
      cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0)
      const k = h ? h.width / 245 : 0
      casa = h && { k, x: h.left - r.left + 5 * k, y: h.top - r.top + 2 * k }
      const n = Math.round(Math.min(2.2, W / 360) * (forte ? 210 : 130))
      gocce = STRATI.flatMap((s, z) => [...Array(Math.round(n * s[4]))].map(() => nuova(z, rnd(-60, H))))
      const [quota, punti] = GRONDE[posto]
      gronda = casa ? punti.map(p => ({ x: casa.x + p * k, y0: casa.y + quota * k, y: 0, v: 0, wait: rnd(0, 1.6) })) : []
    }
    const nuova = (z, y = rnd(-70, -10)) => { const g = { z, x: rnd(-40, W + 90), y, v: STRATI[z][0] * rnd(.88, 1.14), l: STRATI[z][1] * rnd(.75, 1.25), dove: 0 }; arrivo(g); return g }
    const arrivo = g => { const [a, b] = STRATI[g.z][5]; g.terra = H - rnd(a, b); g.tocca = g.z < 2 || Math.random() < .45 }
    // Altezza del tetto o dell'auto sotto la goccia
    const ostacolo = px => {
      if (!casa) return null
      const p = (px - casa.x) / casa.k
      const y = TETTI[posto]?.(p)
      return y == null ? null : casa.y + y * casa.k
    }
    const schizzo = (px, py, z, duro) => {
      const f = .5 + z * .3, n = z ? (duro ? 3 : 2) : 1
      for (let i = 0; i < n; i++) schizzi.push({ x: px, y: py, vx: rnd(-34, 34) * f, vy: -rnd(34, 78) * f, r: rnd(.5, .95) * f, t: 0, d: rnd(.18, .34) })
      if (!duro) cerchi.push({ x: px, y: py, r: 2.2 + z * 2.2, t: 0, d: .42 + z * .08 })
    }
    const passo = dt => {
      t += dt
      const vento = (forte ? -.34 : -.15) + Math.sin(t * .7) * .05 + Math.sin(t * 1.9) * (forte ? .07 : .02)
      for (const g of gocce) {
        g.y += g.v * dt; g.x += g.v * vento * dt; g.w = vento
        const o = g.tocca ? ostacolo(g.x) : null
        if (o != null && g.y >= o && g.y - g.v * dt < o + 8) { schizzo(g.x, o, g.z, true); Object.assign(g, nuova(g.z)) }
        else if (g.y >= g.terra) { if (g.x > -5 && g.x < W + 5) schizzo(g.x, g.terra, g.z); Object.assign(g, nuova(g.z)) }
      }
      for (const s of schizzi) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 420 * dt }
      for (const c of cerchi) c.t += dt
      schizzi = schizzi.filter(s => s.t < s.d); cerchi = cerchi.filter(c => c.t < c.d)
      for (const g of gronda) {
        if (g.wait > 0) { g.wait -= dt; g.y = g.y0; g.v = 0; continue }
        g.v += 620 * dt; g.y += g.v * dt
        if (g.y > casa.y + 163 * casa.k) { schizzo(g.x, casa.y + 163 * casa.k, 1); g.wait = rnd(.15, forte ? .7 : 1.5) }
      }
    }
    const disegna = () => {
      x.clearRect(0, 0, W, H); x.lineCap = 'round'
      STRATI.forEach(([, , w, a], z) => {
        // Scia sfumata: tutta la goccia tenue, la punta più chiara
        for (const [da, op] of [[1, a * .5], [.45, a]]) {
          x.beginPath()
          for (const g of gocce) if (g.z === z) { const l = g.l * da; x.moveTo(g.x - (g.w || -.15) * l, g.y - l); x.lineTo(g.x, g.y) }
          x.strokeStyle = `rgba(222,236,252,${op})`; x.lineWidth = w; x.stroke()
        }
      })
      for (const c of cerchi) { const k = c.t / c.d; x.beginPath(); x.ellipse(c.x, c.y, c.r * (.3 + k), c.r * (.3 + k) * .3, 0, 0, 7); x.strokeStyle = `rgba(232,243,255,${.5 * (1 - k)})`; x.lineWidth = .9; x.stroke() }
      x.fillStyle = 'rgba(236,245,255,.8)'; x.beginPath()
      for (const s of schizzi) { x.moveTo(s.x + s.r, s.y); x.arc(s.x, s.y, s.r, 0, 7) }
      for (const g of gronda) if (g.wait < .25) { x.moveTo(g.x + 1.2, g.y); x.ellipse(g.x, g.y, 1.1, 1.1 + Math.min(3, g.v / 90), 0, 0, 7) }
      x.fill()
    }
    const giro = now => {
      // Ferma se la scena non si vede o c'è una finestra aperta davanti
      if (cv.parentElement?.hasAttribute('data-fermo') || cv.closest('[inert]')) { last = 0; timer = setTimeout(() => { id = requestAnimationFrame(giro) }, 300); return }
      const dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now
      if (W) { passo(dt); disegna() }
      id = requestAnimationFrame(giro)
    }
    size(); const o = window.ResizeObserver && new ResizeObserver(size); o?.observe(cv)
    if (still) { if (W) { passo(.016); disegna() } } else id = requestAnimationFrame(giro)
    return () => { cancelAnimationFrame(id); clearTimeout(timer); o?.disconnect() }
  }, [forte, posto])
  return <canvas ref={ref} class="pioggia" aria-hidden="true" />
}
