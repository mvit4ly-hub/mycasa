// Schede salute: elenco nella pagina Famiglia, scheda da leggere e modulo.
import { useState, useEffect } from 'preact/hooks'
import { Icon, Ti, Avatar, Sheet, Field, Chips, Confirm } from './ui.jsx'
import { Fold, setFold } from './fold.jsx'
import { useKeep } from './hot.js'
import { newId } from './app.jsx'
import { callNow } from './calls.js'
import * as L from './logic.js'

const find = (c, key) => L.healthPeople(c.s).find(p => p.key === key || p.h?.id === key)
export function Salute({ c }) {
  const all = L.healthPeople(c.s), list = c.can.edit ? all : all.filter(p => L.filled(p.h))
  if (!list.length) return null
  return <Fold class="tint" id="salute" head={<><Icon n="cross" />Schede salute<span>{all.filter(p => L.filled(p.h)).length}</span></>}>
    <ul class="fam">{list.map(p => { const ok = L.filled(p.h), age = L.ageText(p.h?.born, c.today)
      return <li key={p.key}><button class="main" onClick={() => c.open(ok ? 'salute' : 'editSalute', p.key)}><Avatar m={p.m || { name: p.name }} /><span class="tx"><strong>{p.name}</strong><span>{ok ? [age, p.h.blood && `gruppo ${p.h.blood}`].filter(Boolean).join(', ') || 'Scheda compilata' : 'Da compilare'}</span>{p.h?.allergies && <span class="alg">Allergie: {p.h.allergies}</span>}</span></button></li> })}</ul>
    {c.can.edit && <div class="mb"><button class="btn" onClick={() => c.open('editSalute')}><Icon n="plus" s={18} />Aggiungi persona</button></div>}</Fold>
}
const Call = ({ name, phone, sub }) => <li><span class="main"><Ti n="phone" /><span class="tx"><strong>{name || phone}</strong><span>{[sub, name && phone].filter(Boolean).join(', ')}</span></span></span>{phone && <a class="ico" href={L.tel(phone)} onClick={callNow(phone)} aria-label={`Chiama ${name || phone}`}><Icon n="phone" /></a>}</li>
export function SaluteSheet({ c, data: key }) {
  const p = find(c, key), gone = !p || !L.filled(p.h)
  useEffect(() => { if (gone) c.close() }, [gone])
  if (gone) return null
  const { h, name } = p, f = L.healthFacts(c.s, name, c.today), age = L.ageText(h.born, c.today)
  const copy = () => navigator.clipboard.writeText(L.healthText(p, f, c.today)).then(() => c.say('Scheda copiata: ora incollala in un messaggio'), () => c.say('Copia non riuscita. Riprova.'))
  const date = d => L.fmtDate(d, { day: 'numeric', month: 'long', year: 'numeric' })
  return <Sheet title={`Salute di ${name}`} onClose={c.close} foot={c.can.edit && <button class="btn prim" onClick={() => c.open('editSalute', p.key)}><Icon n="edit" s={18} />Modifica</button>}>
    <div class="sgr"><div><span>Gruppo sanguigno</span><strong>{h.blood || 'Non indicato'}</strong></div><div><span>Età</span><strong>{age || 'Non indicata'}</strong></div></div>
    {(h.born || h.cf) && <dl>{h.born && <><dt>Nascita</dt><dd>{date(h.born)}</dd></>}{h.cf && <><dt>Codice fiscale</dt><dd class="sel">{h.cf}</dd></>}</dl>}
    {(h.doctor || h.doctorPhone || h.contact || h.contactPhone) && <ul class="rows tels">{(h.doctor || h.doctorPhone) && <Call name={h.doctor} phone={h.doctorPhone} sub="Medico" />}{(h.contact || h.contactPhone) && <Call name={h.contact} phone={h.contactPhone} sub="In emergenza" />}</ul>}
    <h3>Allergie e intolleranze</h3>
    <div class={'alb' + (h.allergies ? ' si' : h.noAllergies ? ' no' : '')}><span>Allergie</span><strong>{L.allergyText(h)}</strong></div>
    {(h.conditions || h.history) && <><h3>Patologie in corso e pregresse</h3><dl>{h.conditions && <><dt>In corso</dt><dd>{h.conditions}</dd></>}{h.history && <><dt>Pregresse e interventi</dt><dd>{h.history}</dd></>}</dl></>}
    {(h.therapies || f.meds.length > 0) && <><h3>Terapie farmacologiche attuali</h3>{h.therapies && <p class="sfree">{h.therapies}</p>}{f.meds.length > 0 && <ul class="hist">{f.meds.map(m => <li key={m.id}><span class="tx"><strong>{m.name}</strong><span>{L.medLine({ ...m, name: '' })}</span></span></li>)}</ul>}</>}
    {h.vaccines && <><h3>Vaccinazioni e dispositivi medici</h3><p class="sfree">{h.vaccines}</p></>}
    {f.next.length > 0 && <><h3>Prossime visite</h3><ul class="hist">{f.next.map(x => <li key={x.e.id}><span class="tx"><strong>{x.e.title}</strong><span>{L.evWhen(x, c.today)}{x.e.time ? `, ${x.e.time}` : ''}</span></span></li>)}</ul></>}
    {f.past.length > 0 && <><h3>Ultime visite e spese mediche</h3><ul class="hist">{f.past.map(l => <li key={l.id}><span class="tx"><strong>{l.name}</strong><span>{date(l.date)}</span></span></li>)}</ul></>}
    {h.note && <><h3>Altre note</h3><p class="sfree">{h.note}</p></>}
    <p class="hint">Farmaci e visite arrivano dalle altre pagine, se sono segnati a nome di {name}.</p>
    <button class="btn wide ed" onClick={copy}>Copia la scheda per il medico</button>
  </Sheet>
}
const KEYS = { born: '', blood: '', allergies: '', noAllergies: false, conditions: '', history: '', therapies: '', vaccines: '', doctor: '', doctorPhone: '', contact: '', contactPhone: '', cf: '', note: '' }
export function EditSalute({ c, data: key }) {
  const p = key ? find(c, key) : null, old = p?.h || null, nums = (c.s.family.numbers || []).filter(n => n.phone), people = c.s.members.filter(m => m.phone && m.id !== p?.m?.id)
  const [v, set] = useKeep(c.slot + '.salute', () => ({ ...KEYS, ...old, name: p?.name || '' })), [err, setErr] = useState({}), up = x => { set({ ...v, ...x }); setErr({}) }
  const txt = (k, label, ph, o = {}) => <Field label={label} error={err[k]} hint={o.hint}>{id => <input id={id} placeholder={ph} maxLength={o.max || 200} value={v[k]} {...(o.tel ? { type: 'tel', inputMode: 'tel' } : {})} onInput={e => up({ [k]: e.target.value })} />}</Field>
  const save = e => {
    e.preventDefault(); const bad = {}, t = k => v[k].trim(), name = v.name.trim(), cf = t('cf').replace(/\s/g, '').toUpperCase()
    if (!name) bad.name = 'Scrivi il nome.'
    else if (!p && L.healthPeople(c.s).some(x => L.sameWho(x.name, name))) bad.name = `${name} c’è già: apri la sua scheda.`
    if (v.born && v.born > c.today) bad.born = 'Questa data deve ancora arrivare.'
    for (const k of ['doctorPhone', 'contactPhone']) if (t(k) && !L.cleanPhone(v[k])) bad[k] = 'Scrivi solo il numero.'
    if (cf && !/^[A-Z0-9]{16}$/.test(cf)) bad.cf = 'Sono 16 caratteri tra lettere e numeri.'
    const d = { name, member: p?.m?.id || null, born: v.born, blood: v.blood, allergies: v.noAllergies ? '' : t('allergies'), noAllergies: !!v.noAllergies, conditions: t('conditions'), history: t('history'), therapies: t('therapies'), vaccines: t('vaccines'), doctor: t('doctor'), doctorPhone: t('doctorPhone'), contact: t('contact'), contactPhone: t('contactPhone'), cf, note: t('note'), by: c.uid, at: Date.now() }
    if (!Object.keys(bad).length && !L.filled(d)) bad.all = 'Scrivi almeno una cosa, per esempio le allergie.'
    setErr(bad); if (Object.keys(bad).length) return
    const id = old?.id || newId(); c.close(); setFold('salute', true)
    c.write([{ op: 'set', col: 'health', id, data: d }], `Scheda salute di ${name}: salvata`, [old ? { op: 'set', col: 'health', id, data: old } : { op: 'del', col: 'health', id }])
  }
  return <Sheet title={p ? `Salute di ${p.name}` : 'Nuova scheda salute'} onClose={c.close}><form onSubmit={save} noValidate>
    <fieldset class="duo"><legend>Dati anagrafici e contatti di emergenza</legend>
      {!p?.m && <Field label="Nome" error={err.name} hint={p ? '' : 'Per chi non usa l’app, per esempio i bambini.'}>{id => <input id={id} value={v.name} maxLength={40} onInput={e => up({ name: e.target.value })} />}</Field>}
      <div class="two"><Field label="Data di nascita" error={err.born}>{id => <input id={id} type="date" max={c.today} value={v.born} onInput={e => up({ born: e.target.value })} />}</Field>
        <Field label="Gruppo sanguigno">{id => <select id={id} value={v.blood} onChange={e => up({ blood: e.target.value })}><option value="">Non lo so</option>{L.BLOOD.map(b => <option key={b}>{b}</option>)}</select>}</Field></div>
      <p class="hint nx-h">Metti il gruppo solo se lo leggi su un documento o su un’analisi.</p>
      {txt('cf', 'Codice fiscale', 'Facoltativo', { max: 20 })}
      {nums.length > 0 && <Chips label="Medico, dai numeri salvati" value={nums.find(n => n.phone === v.doctorPhone)?.id} onChange={id => { const n = nums.find(x => x.id === id); up({ doctor: n.name, doctorPhone: n.phone }) }} options={nums.map(n => [n.id, n.name])} />}
      <div class="two">{txt('doctor', 'Medico', 'Nome', { max: 40 })}{txt('doctorPhone', 'Telefono del medico', 'Numero', { tel: true, max: 20 })}</div>
      {people.length > 0 && <Chips label="In emergenza, un familiare" value={people.find(m => m.phone === v.contactPhone)?.id} onChange={id => { const m = people.find(x => x.id === id); up({ contact: m.name, contactPhone: m.phone }) }} options={people.map(m => [m.id, m.name])} />}
      <div class="two">{txt('contact', 'In emergenza chiamare', 'Nome', { max: 40 })}{txt('contactPhone', 'Telefono', 'Numero', { tel: true, max: 20 })}</div></fieldset>
    <fieldset class="duo"><legend>Allergie e intolleranze</legend>
      {!v.noAllergies && <div class="field"><input placeholder="Penicillina, arachidi, lattosio" maxLength={200} value={v.allergies} onInput={e => up({ allergies: e.target.value })} /></div>}
      <label class="chk"><input type="checkbox" checked={v.noAllergies} onChange={e => up({ noAllergies: e.target.checked })} />Nessuna allergia conosciuta</label></fieldset>
    <fieldset class="duo"><legend>Patologie in corso e pregresse</legend>
      <div class="field"><input placeholder="Diabete, ipertensione" maxLength={400} value={v.conditions} onInput={e => up({ conditions: e.target.value })} /></div>
      {txt('history', 'Pregresse e interventi', 'Appendicectomia 2019', { max: 400 })}</fieldset>
    <fieldset class="duo"><legend>Terapie farmacologiche attuali</legend>
      <div class="field"><input placeholder="Metformina 500, due volte al dì" maxLength={400} value={v.therapies} onInput={e => up({ therapies: e.target.value })} /></div>
      <p class="hint">I farmaci con promemoria compaiono già da soli nella scheda.</p></fieldset>
    <fieldset class="duo"><legend>Vaccinazioni e dispositivi medici</legend>
      <div class="field"><input placeholder="Antitetanica 2021, pacemaker, protesi" maxLength={400} value={v.vaccines} onInput={e => up({ vaccines: e.target.value })} /></div></fieldset>
    {txt('note', 'Altre note', 'Esenzione ticket, occhiali', { max: 400 })}
    {err.all && <p class="err" role="alert">{err.all}</p>}
    <button class="btn prim wide">Salva scheda</button>
    {old && <Confirm class="btn danger wide" text="Elimina scheda" sure="Tocca ancora per eliminare" onYes={() => { c.close(); c.write([{ op: 'del', col: 'health', id: old.id }], `Scheda salute di ${p.name}: eliminata`, [{ op: 'set', col: 'health', id: old.id, data: old }]) }} />}
    <p class="hint">La scheda la vedono tutti i familiari che usano l’app; la cambia solo chi ha accesso completo.</p>
  </form></Sheet>
}
