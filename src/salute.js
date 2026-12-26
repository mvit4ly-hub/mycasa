// Scheda salute di ogni persona di casa: cosa serve a un medico o in emergenza.
import { sameWho, fmtDate, agendaOf, addDays, ymd } from './logic.js'

export const BLOOD = ['0+', '0-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']
export const ageOn = (born, day) => { if (!born || born > day) return null; return +day.slice(0, 4) - +born.slice(0, 4) - (day.slice(5) < born.slice(5) ? 1 : 0) }
export const ageText = (born, day) => { const n = ageOn(born, day); return n == null ? '' : n === 1 ? '1 anno' : n === 0 ? 'meno di 1 anno' : `${n} anni` }
// Tutti i familiari, anche senza scheda, più le persone aggiunte a mano (per esempio i bambini)
export function healthPeople(s) {
  const left = [...(s.health || [])], take = f => { const i = left.findIndex(f); return i < 0 ? null : left.splice(i, 1)[0] }
  const own = s.members.map(m => [m, take(h => h.member === m.id)])
  return [...own.map(([m, h]) => ({ key: 'm:' + m.id, name: m.name, m, h: h || take(x => !s.members.some(y => y.id === x.member) && sameWho(x.name, m.name)) })), ...left.sort((a, b) => a.name.localeCompare(b.name)).map(h => ({ key: h.id, name: h.name, m: null, h }))]
}
// Quel che l'app sa già: medicine in corso, visite in agenda, spese mediche
export function healthFacts(s, name, today) {
  const mine = x => sameWho(x.who, name)
  return {
    meds: s.meds.filter(m => mine(m) && (!m.to || m.to >= today)),
    next: agendaOf((s.events || []).filter(e => e.kind === 'visita' && mine(e)), today, addDays(today, 365)).filter((x, i, l) => l.findIndex(y => y.e.id === x.e.id) === i).slice(0, 3),
    past: s.thinglog.filter(l => l.cat === 'salute' && mine(l) && l.date <= today).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3),
  }
}
// "Nessuna" e "non scritto" sono cose diverse: in emergenza non vanno confuse
export const allergyText = h => h?.allergies ? h.allergies : h?.noAllergies ? 'Nessuna conosciuta' : 'Non indicate'
export const medLine = m => [m.name, m.dose, m.times?.length ? `alle ${m.times.join(', ')}` : ''].filter(Boolean).join(', ')
export const filled = h => !!h && ['born', 'blood', 'allergies', 'noAllergies', 'conditions', 'history', 'therapies', 'vaccines', 'doctor', 'doctorPhone', 'contact', 'contactPhone', 'cf', 'note'].some(k => h[k])
const long = d => fmtDate(d, { day: 'numeric', month: 'long', year: 'numeric' })
// Testo da mandare al medico
export function healthText({ name, h }, facts, today) {
  const row = (k, v) => v && `${k}: ${v}`
  return [`Scheda salute di ${name}`, row('Nascita', h.born && `${long(h.born)} (${ageText(h.born, today)})`), row('Codice fiscale', h.cf), row('Gruppo sanguigno', h.blood || 'non indicato'), row('Allergie', allergyText(h).replace(/^N/, 'n')), row('Patologie in corso', h.conditions), row('Patologie pregresse e interventi', h.history), row('Terapie in corso', h.therapies),
    facts.meds.length ? `Farmaci segnati nell’app:\n${facts.meds.map(m => '- ' + medLine(m)).join('\n')}` : 'Farmaci segnati nell’app: nessuno', row('Vaccinazioni e dispositivi medici', h.vaccines), row('Medico', [h.doctor, h.doctorPhone].filter(Boolean).join(', ')), row('In emergenza chiamare', [h.contact, h.contactPhone].filter(Boolean).join(', ')), row('Altre note', h.note),
    `Dati scritti dalla famiglia${h.at ? `, scheda aggiornata il ${long(ymd(new Date(h.at)))}` : ''}.`].filter(Boolean).join('\n')
}
