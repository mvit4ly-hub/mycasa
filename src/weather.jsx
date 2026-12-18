// Meteo da Open-Meteo.com: gratuito per uso non commerciale, senza chiave. Si manda solo la posizione del comune scelto.
import { useState, useEffect } from 'preact/hooks'
import { ymd, addDays } from './logic.js'

const KEY = 'mycasa-meteo'
export const kindOf = code => code <= 1 ? 'sole' : code === 2 ? 'poco' : code === 3 ? 'nuvole' : code <= 48 ? 'nebbia'
  : code >= 95 ? 'temporale' : (code >= 71 && code <= 77) || code === 85 || code === 86 ? 'neve' : 'pioggia'
export const wordOf = code => code === 0 ? 'Sereno' : code === 1 ? 'Quasi sereno' : code === 2 ? 'Poco nuvoloso' : code === 3 ? 'Nuvoloso' : code <= 48 ? 'Nebbia'
  : code <= 57 ? 'Pioggerella' : code <= 67 ? 'Pioggia' : code <= 77 ? 'Neve' : code <= 82 ? 'Rovesci' : code <= 86 ? 'Neve' : 'Temporale'

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch {} }
const get = async url => { const r = await fetch(url, { signal: AbortSignal.timeout?.(15000) }); if (!r.ok) throw new Error('meteo ' + r.status); return r.json() }

export async function findPlaces(name) {
  const r = await get(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=6&language=it&format=json`)
  return (r.results || []).map(p => ({ id: p.id, name: p.name, area: [p.admin2 || p.admin1, p.country].filter(Boolean).join(', '), lat: Math.round(p.latitude * 100) / 100, lon: Math.round(p.longitude * 100) / 100 }))
}
export const parse = r => ({
  temp: Math.round(r.current.temperature_2m) + 0, code: r.current.weather_code,
  days: r.daily.time.map((date, i) => ({ date, code: r.daily.weather_code[i], max: Math.round(r.daily.temperature_2m_max[i]) + 0, min: Math.round(r.daily.temperature_2m_min[i]) + 0, rain: r.daily.precipitation_probability_max?.[i] ?? null })),
})
export const TRY = [[0, 'Sole'], [2, 'Poco nuvoloso'], [3, 'Nuvoloso'], [45, 'Nebbia'], [63, 'Pioggia'], [95, 'Temporale'], [73, 'Neve']]
let tried = 2
export const tryWeather = n => { tried = n; dispatchEvent(new Event('mycasa-prova')) }
const sample = () => { const t = ymd(new Date()); return { temp: { 0: 17, 73: -1, 45: 5 }[tried] ?? 9, code: tried, sample: true, days: [[tried, 12, 5, tried > 50 ? 80 : 10], [61, 10, 6, 80], [3, 9, 4, 25], [0, 11, 2, 0], [1, 12, 3, 5], [80, 11, 5, 65]].map(([code, max, min, rain], i) => ({ date: addDays(t, i), code, max, min, rain })) } }

// null = niente da mostrare. Un dato vecchio di oltre 6 ore non si mostra come attuale.
export function useWeather(family, isSample) {
  const { lat, lon } = family || {}, at = `${lat},${lon}`
  const [w, set] = useState(() => { const c = read(); return c?.at === at && Date.now() - c.t < 216e5 ? c.w : null })
  useEffect(() => {
    if (isSample || lat == null) { set(null); return }
    let on = true, busy = false, fails = 0, again
    const load = async () => {
      const c = read(), mine = c?.at === at ? c : null
      if (on) set(v => mine && Date.now() - mine.t < 216e5 ? mine.w : v?.down ? v : null)
      if (busy || document.hidden || (mine && Date.now() - mine.t < 18e5)) return
      busy = true
      try {
        const v = parse(await get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=6`))
        save({ at, t: Date.now(), w: v }); fails = 0; if (on) set(v)
      } catch (e) {
        console.warn(e)
        // Riprova presto, poi sempre più di rado
        if (on) { set(v => v && !v.down ? v : { down: true }); clearTimeout(again); again = setTimeout(load, Math.min(10, ++fails * 2) * 15000) }
      }
      busy = false
    }
    load()
    const t = setInterval(load, 3e5); document.addEventListener('visibilitychange', load); addEventListener('online', load); addEventListener('mycasa-meteo', load)
    return () => { on = false; clearInterval(t); clearTimeout(again); removeEventListener('mycasa-meteo', load); document.removeEventListener('visibilitychange', load); removeEventListener('online', load) }
  }, [at, isSample])
  const [, redraw] = useState(0)
  useEffect(() => { if (!isSample) return; const f = () => redraw(n => n + 1); addEventListener('mycasa-prova', f); return () => removeEventListener('mycasa-prova', f) }, [isSample])
  return isSample ? sample() : w
}

const CLOUD = 'M11 34a8 8 0 0 1 1-16 11 11 0 0 1 21-1 8.5 8.5 0 0 1 1 17z'
export const Wx = ({ code, night, s = 28 }) => {
  const k = kindOf(code), wet = k === 'pioggia' || k === 'temporale' || k === 'neve'
  return <svg width={s} height={s} viewBox="0 0 44 44" aria-hidden="true">
    {(k === 'sole' || k === 'poco') && (night ? <path d={k === 'sole' ? 'M28 8a15 15 0 1 0 9 24A16 16 0 0 1 28 8z' : 'M33 5a9 9 0 1 0 6 14 10 10 0 0 1-6-14z'} fill="#ffe89a" />
      : <g stroke="#ffd62e" stroke-width="3" stroke-linecap="round">{k === 'sole' ? <><circle cx="22" cy="22" r="8.5" fill="#ffd62e" /><path d="M22 5v4M22 35v4M5 22h4M35 22h4M10 10l3 3M31 31l3 3M34 10l-3 3M13 31l-3 3" /></> : <circle cx="30" cy="14" r="7" fill="#ffd62e" />}</g>)}
    {k !== 'sole' && <path d={CLOUD} transform={wet ? 'translate(0 -6)' : k === 'poco' ? 'translate(0 2)' : ''} fill={k === 'temporale' ? '#b9c2dc' : '#fff'} stroke="#8f9bbf" stroke-width="1.5" />}
    {k === 'pioggia' && <path d="M14 33l-2 6M22 33l-2 6M30 33l-2 6" stroke="#6db4ff" stroke-width="3" stroke-linecap="round" />}
    {k === 'neve' && <g fill="#bfe0ff" stroke="#8fb6e0"><circle cx="13" cy="36" r="2.5" /><circle cx="22" cy="38" r="2.5" /><circle cx="31" cy="36" r="2.5" /></g>}
    {k === 'temporale' && <path d="M24 27l-6 8h5l-2 7 8-10h-5l3-5z" fill="#ffd62e" />}
    {k === 'nebbia' && <path d="M8 39h28M13 43h18" stroke="#b9c2dc" stroke-width="3" stroke-linecap="round" />}
  </svg>
}
