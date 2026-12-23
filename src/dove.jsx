// Dove sono tutti: ogni familiare può condividere la propria posizione con la famiglia.
// Passo 1: la posizione si aggiorna quando l'app è aperta. Il sottofondo (ad app chiusa) arriva dopo.
import { useEffect } from 'preact/hooks'
import { Icon } from './ui.jsx'
import { Fold } from './fold.jsx'
import * as L from './logic.js'

// Scrive la posizione del telefono finché "Condividi la mia posizione" è attivo e l'app è aperta
export function useShareLocation(store, uid, s) {
  const on = !!s?.locations?.find(l => l.id === uid)?.on
  useEffect(() => {
    if (!on || !navigator.geolocation) return
    let last = 0, prev = null
    const send = pos => {
      const { latitude: lat, longitude: lng } = pos.coords, t = Date.now()
      if (prev && t - last < 120000 && L.metersBetween(prev.lat, prev.lng, lat, lng) < 30) return
      last = t; prev = { lat, lng }
      store.write([{ op: 'set', col: 'locations', id: uid, data: { on: true, lat, lng, at: t, by: uid } }]).catch(() => {})
    }
    const w = navigator.geolocation.watchPosition(send, () => {}, { enableHighAccuracy: false, maximumAge: 60000, timeout: 20000 })
    return () => navigator.geolocation.clearWatch(w)
  }, [on, uid])
}

const seen = (at, c) => { const d = L.ymd(new Date(at)); const hm = new Date(at).toTimeString().slice(0, 5); return (d === c.today ? 'Oggi' : L.dayLabel(d, c.today)) + ' alle ' + hm }

// Interruttore per accendere/spegnere la condivisione di una persona (sé stessi, o un figlio da parte di chi ha accesso completo)
export const condividi = (c, id, on) => c.write([{ op: 'set', col: 'locations', id, data: on ? { on: true, by: c.uid } : { on: false, by: c.uid } }])

export function DoveTutti({ c }) {
  const locs = c.s.locations || [], fam = c.s.family, mine = locs.find(l => l.id === c.uid)
  const vivi = c.s.members.map(m => ({ m, loc: locs.find(l => l.id === m.id) })).filter(x => x.loc?.on && x.loc.lat != null)
    .sort((a, b) => (b.loc.at || 0) - (a.loc.at || 0))
  const toggle = () => c.write([{ op: 'set', col: 'locations', id: c.uid, data: mine?.on ? { on: false, by: c.uid } : { on: true, by: c.uid } }],
    mine?.on ? 'Non condividi più la tua posizione' : 'Stai condividendo la tua posizione')
  return <Fold class="tint" id="dove" head={<><Icon n="pin" />Dove sono tutti{vivi.length > 0 && <span>{vivi.length}</span>}</>}>
    <label class="chk"><input type="checkbox" checked={!!mine?.on} onChange={toggle} />Condividi la mia posizione con la famiglia</label>
    {mine?.on && mine.lat == null && <p class="hint">Attendo la posizione: tieni l’app aperta e consenti l’accesso alla posizione al telefono.</p>}
    {vivi.length ? <ul class="rows dove">{vivi.map(({ m, loc }) => <li key={m.id}>
      <span class="tx"><strong>{m.name}{m.id === c.uid ? ' (tu)' : ''}</strong><span>{seen(loc.at, c)}{fam.lat != null ? ` · ${L.fmtDist(L.metersBetween(fam.lat, fam.lon, loc.lat, loc.lng))} da casa` : ''}</span></span>
      <a class="ico" href={`https://www.google.com/maps?q=${loc.lat},${loc.lng}`} target="_blank" rel="noreferrer" aria-label={`Apri la mappa di ${m.name}`}><Icon n="pin" /></a></li>)}</ul>
      : <p class="calm">Chi attiva “Condividi la mia posizione” compare qui, con l’ora e un tasto per aprire la mappa.</p>}
    <p class="hint">La posizione la vede tutta la famiglia. Puoi spegnerla quando vuoi: spegnendola, sparisce anche l’ultimo luogo. Si aggiorna mentre l’app è aperta.</p>
  </Fold>
}
