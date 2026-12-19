import test from 'node:test'
import assert from 'node:assert/strict'
import * as L from '../src/logic.js'

test('mesi: fine mese non slitta', () => {
  assert.equal(L.addMonths('2026-01-31', 1), '2026-02-28')
  assert.equal(L.addMonths('2026-02-28', 1, 31), '2026-03-31')
  assert.equal(L.addMonths('2026-12-16', 24), '2028-12-16')
})
test('giorni attraverso il cambio ora', () => {
  assert.equal(L.daysBetween('2026-03-28', '2026-03-30'), 2)
  assert.equal(L.addDays('2026-10-24', 2), '2026-10-26')
})
test('importi italiani', () => {
  assert.equal(L.parseEuro('84,30'), 84.3)
  assert.equal(L.parseEuro('1.250,00 €'), 1250)
  assert.equal(L.parseEuro('1.250'), 1250)
  assert.equal(L.parseEuro('84.30'), 84.3)
  assert.equal(L.parseEuro(''), null)
  assert.ok(Number.isNaN(L.parseEuro('abc')))
})
test('pagamento ricorrente crea la prossima una sola volta, e si annulla', () => {
  const d = { id: 'a', type: 'bollo', title: 'Bollo', due: '2026-12-31', repeat: 12, amount: 180, acks: { x: 1 }, done: null }
  const a = L.completeOps(d, 'u'), b = L.completeOps(d, 'v')
  assert.equal(a[1].id, b[1].id)
  assert.equal(a[1].data.due, '2027-12-31')
  assert.deepEqual(a[1].data.acks, {})
  assert.equal(a[1].data.amount, 180)
  assert.equal(L.completeOps({ ...d, type: 'luce' }, 'u')[1].data.amount, null)
  assert.equal(L.completeOps({ ...d, repeat: 0 }, 'u').length, 1)
  assert.deepEqual(L.undoOps(a).map(o => o.op), ['patch', 'del'])
})
test('lista della spesa', () => {
  assert.deepEqual(L.parseItem('2 latte'), { name: 'Latte', qty: '2' })
  assert.deepEqual(L.parseItem('500 g di farina'), { name: 'Farina', qty: '500 g' })
  assert.deepEqual(L.parseItem('uova x6'), { name: 'Uova', qty: '6' })
  assert.deepEqual(L.parseItem('mele 1,5 kg'), { name: 'Mele', qty: '1,5 kg' })
  assert.deepEqual(L.parseItem('2 gelati'), { name: 'Gelati', qty: '2' })
  assert.deepEqual(L.splitItems('pane, mele 1,5 kg, uova'), ['pane', 'mele 1,5 kg', 'uova'])
  for (const [n, c] of Object.entries({ Mele: 'Frutta e verdura', Melanzane: 'Frutta e verdura', 'Passata di pomodoro': 'Sughi e conserve', Pane: 'Pane e forno', Panettone: 'Colazione e dolci', Sale: 'Dispensa', Salame: 'Salumi e formaggi', 'Acqua ossigenata': 'Farmacia', 'Olio di semi bio': 'Dispensa', 'Latte detergente': 'Igiene', Salmone: 'Carne e pesce', 'Carta igienica': 'Igiene', Latte: 'Latte e uova', Detersivo: 'Pulizia casa', Panna: 'Latte e uova', Boh: 'Altro' }))
    assert.equal(L.guessCat(n), c, n)
})
const med = { id: 'm', name: 'Pillola', who: 'Nonna', times: ['08:00', '20:00'], days: [], from: '2026-12-01', to: '', notify: ['u'] }
test('dosi del giorno', () => {
  const log = [{ id: 'm_2026-12-16_0800', by: 'u' }]
  const d = L.dosesFor([med], log, '2026-12-16')
  assert.equal(d.length, 2); assert.ok(d[0].log); assert.ok(!d[1].log)
  assert.equal(L.dosesFor([{ ...med, days: [1] }], [], '2026-12-16').length, 0)
  assert.equal(L.dosesFor([{ ...med, to: '2026-12-10' }], [], '2026-12-16').length, 0)
})
test('notifiche: solo future, solo destinatari, id unici', () => {
  const now = new Date(2026, 11, 16, 18, 0)
  const s = { meds: [med], medlog: [], deadlines: [{ id: 'd', title: 'Luce', due: '2026-12-26', remind: 7, acks: {}, amount: 84.3 }, { id: 'e', title: 'x', due: '2026-12-26', done: 1 }] }
  const n = L.planNotifications(s, 'u', now)
  assert.equal(n.filter(x => x.kind === 'deadline').length, 4)
  assert.equal(n.filter(x => x.kind === 'med').length, 59)
  assert.ok(n.every(x => x.at > now))
  assert.equal(new Set(n.map(x => x.id)).size, n.length)
  assert.equal(L.planNotifications(s, 'altro', now).filter(x => x.kind === 'med').length, 0)
  s.deadlines[0].acks = { u: 1 }
  assert.equal(L.planNotifications(s, 'u', now).filter(x => x.kind === 'deadline').length, 3)
})
test('avviso da confermare', () => {
  const d = { due: '2026-12-20', remind: 7, acks: {} }
  assert.ok(L.needsAck(d, 'u', '2026-12-16'))
  assert.ok(!L.needsAck({ ...d, acks: { u: 1 } }, 'u', '2026-12-16'))
  assert.ok(!L.needsAck(d, 'u', '2026-12-01'))
})
test('due ruoli, il vecchio spesa vale lettura', () => {
  assert.deepEqual(Object.keys(L.ROLES), ['completo', 'lettura', 'semplice'])
  assert.equal(L.levelOf({ role: 'completo', simple: true }), 'semplice'); assert.equal(L.levelOf({ role: 'spesa' }), 'lettura'); assert.deepEqual(L.levelData('semplice'), { role: 'lettura', simple: true }); assert.deepEqual(L.levelData('lettura'), { role: 'lettura', simple: false })
  assert.ok(L.can('completo').edit); assert.ok(!L.can('spesa').edit); assert.equal(L.roleOf('spesa'), 'lettura')
})
const pill = { ...med, left: 9, per: 1, low: 5 }
test('scorta: giorni, annullo e mezze pastiglie', () => {
  const day = '2026-12-16', s = L.stockInfo(pill, [{ id: 'm_2026-12-16_0800' }], day) // oggi 1 dose, poi 2 al giorno
  assert.equal(s.out, '2026-12-21'); assert.equal(s.days, 5); assert.ok(s.isLow); assert.match(s.text, /Ne restano 9, bastano fino al 20 dicembre/)
  assert.equal(L.stockInfo(med, [], day), null)
  assert.equal(L.stockInfo({ ...pill, left: 0 }, [], day).text, 'Finita')
  assert.ok(!L.stockInfo({ ...pill, left: 100 }, [], day).isLow)
  assert.ok(!L.stockInfo({ ...pill, left: 1, paused: true }, [], day).isLow)
  assert.ok(!L.stockInfo({ ...pill, left: 6, to: '2026-12-18' }, [], day).out)
  assert.equal(L.stockInfo({ ...pill, left: 2, per: 0.5 }, [], day).out, '2026-12-18')
  const take = L.takeOps({ ...pill, per: 0.5 }, { id: 'x', day, time: '08:00' }, 'u')
  assert.equal(take[1].by, -0.5); assert.equal(L.untakeOps(pill, { id: 'x', ...take[0].data })[1].by, 0.5)
  assert.equal(L.untakeOps(pill, { id: 'x' }).length, 1); assert.equal(L.takeOps(med, { id: 'x', day, time: '08:00' }, 'u').length, 1)
})
test('scorta: avvisi solo futuri', () => {
  const n = L.planNotifications({ meds: [{ ...pill, left: 30 }], medlog: [], deadlines: [] }, 'u', new Date(2026, 11, 16, 7)).filter(x => x.kind === 'stock')
  assert.deepEqual(n.map(x => L.ymd(x.at)), ['2026-12-26', '2026-12-30'])
})
test('sveglia che insiste: dosi non confermate', () => {
  const now = new Date(2026, 11, 16, 9), s = { meds: [med], medlog: [{ id: 'm_2026-12-15_2000' }] }
  const d = L.planDoses(s, 'u', now)
  assert.equal(d[0].id, 'm_2026-12-16_0800'); assert.equal(d.length, 120)
  assert.equal(L.planDoses({ ...s, medlog: [{ id: 'm_2026-12-16_0800' }] }, 'u', now)[0].id, 'm_2026-12-15_2000')
  assert.equal(L.planDoses(s, 'altro', now).length, 0)
})
test('registro: durata media della bombola', () => {
  const t = { id: 'g', name: 'Bombola' }, l = d => ({ thing: 'g', date: d, price: 30 }), day = '2026-12-17'
  assert.equal(L.thingInfo(t, [], day).when, 'Mai segnata')
  const one = L.thingInfo(t, [l('2026-12-07')], day); assert.equal(one.avg, null); assert.match(one.when, /10 giorni fa/)
  const i = L.thingInfo(t, [l('2026-10-08'), l('2026-12-07'), l('2026-08-09'), { thing: 'altro', date: '2026-12-16' }], day)
  assert.equal(i.avg, 60); assert.equal(i.next, '2027-02-05'); assert.equal(i.spent, 90); assert.ok(!i.soon)
  const n = L.planNotifications({ deadlines: [], meds: [], medlog: [], things: [t], thinglog: i.all }, 'u', new Date(2026, 11, 17))
  assert.equal(L.ymd(n[0].at), '2027-02-02')
})
test('meteo: codici e risposta', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../src/weather.jsx', import.meta.url), 'utf8')
  const pure = src.slice(src.indexOf('export const kindOf'), src.indexOf('const read =')) + src.slice(src.indexOf('export const parse'), src.indexOf('const sample'))
  const m = await import('data:text/javascript,' + encodeURIComponent(pure))
  for (const [c, k] of [[0, 'sole'], [2, 'poco'], [3, 'nuvole'], [45, 'nebbia'], [61, 'pioggia'], [75, 'neve'], [80, 'pioggia'], [86, 'neve'], [95, 'temporale']]) assert.equal(m.kindOf(c), k)
  const w = m.parse({ current: { temperature_2m: 8.6, weather_code: 61 }, daily: { time: ['2026-12-17'], weather_code: [61], temperature_2m_max: [11.4], temperature_2m_min: [-0.4], precipitation_probability_max: [80] } })
  assert.equal(w.temp, 9); assert.equal(String(w.days[0].min + 0), '0'); assert.equal(w.days[0].rain, 80)
})
test('cagnolino: prima le cose importanti', () => {
  const b = { doses: [], alerts: [], overdue: [], lows: [], things: [], miss: 0, rain: 0, hour: 10, hm: '10:00', me: 'Anna' }, d = (who, time, log) => ({ med: { name: 'Vitamina D', who }, time, log })
  assert.deepEqual(L.dogSays(b), [['Tutto a posto, bau!', 'oggi']]); assert.match(L.dogSays({ ...b, hour: 23 })[0][0], /buonanotte/)
  const s = L.dogSays({ ...b, doses: [d('anna', '08:00'), d('Nonna Pia', '09:00'), d('Anna', '13:00'), d('Anna', '07:00', {})], overdue: [{ title: 'Gas' }], alerts: [1, 2], rain: 80, miss: 3 })
  assert.deepEqual(s.map(x => x[0]), ['Devi prendere: Vitamina D!', 'Nonna Pia ha preso la medicina?', 'Gas: è scaduta!', 'Ci sono 2 avvisi da leggere', 'Oggi prendi l’ombrello!', 'Mancano 3 cose da comprare'])
})
test('carburante: consumo da pieno a pieno', () => {
  const car = { id: 'p', name: 'Panda', plate: 'AB 123 CD', fuel: 'benzina' }, f = (date, euro, liters, km, full = true) => ({ car: 'p', date, euro, liters, km, full, at: 0 }), T = '2026-12-17'
  const i = L.carInfo(car, [f('2026-12-10', 40, 20, 1800), f('2026-11-01', 50, 30, 1000), f('2026-11-20', 18, 10, null, false), { ...f(T, 99, 9, 9), car: 'x' }], T)
  assert.equal(Math.round(i.kmPer * 100), 2667) // 800 km con 10 + 20 litri
  assert.equal(i.month, 40); assert.equal(i.year, 108); assert.equal(i.price, 2); assert.equal(i.km, 1800); assert.deepEqual(i.months.map(m => m.sum), [0, 0, 0, 0, 68, 40])
  assert.equal(L.carInfo(car, [f('2026-11-01', 50, 30, 1000), f('2026-11-20', 18, null, null, false), f('2026-12-10', 40, 20, 1800)], T).kmPer, null) // manca un dato: non si inventa
  assert.equal(L.carInfo(car, [], T).last, undefined)
  const d = [{ type: 'bollo', title: 'Bollo', ref: 'ab123cd', due: '2027-01-31' }, { type: 'revisione', title: 'Revisione panda', due: '2026-12-29' }, { type: 'luce', title: 'Panda', due: T }, { type: 'bollo', title: 'Bollo Golf', due: T }]
  assert.deepEqual(L.carDeadlines(car, d).map(x => x.type), ['revisione', 'bollo'])
})
test('speso nel mese', () => {
  const done = new Date(2026, 11, 5).getTime(), s = { deadlines: [{ type: 'luce', amount: 80.1, done }, { type: 'bollo', amount: 100, done }, { type: 'gas', amount: 50, done: null }, { type: 'luce', amount: 9, done: new Date(2026, 10, 30, 23).getTime() }, { type: 'documento', amount: null, done }],
    fuel: [{ date: '2026-12-01', euro: 40.2 }, { date: '2026-11-30', euro: 30 }], thinglog: [{ date: '2026-12-09', price: 32 }, { date: '2026-12-10', price: null }] }
  const m = L.monthSpend(s, '2026-12'); assert.deepEqual(m.parts.map(p => [p.k, p.sum]), [['bollette', 80.1], ['auto', 100], ['fuel', 40.2], ['casa', 32]]); assert.equal(m.total, 252.3)
  assert.equal(L.monthSpend(s, '2026-11').total, 39); assert.equal(L.monthSpend(s, '2026-10').total, 0)
})
test('registro: spese singole', () => {
  const l = [{ thing: 'g', date: '2026-12-01', price: 30 }, { thing: null, name: 'Lavandino', note: 'bagno', date: '2026-12-02', price: 120, at: 1 }, { thing: null, name: 'Idraulico', date: '2026-12-09', price: 60, at: 2 }]
  assert.deepEqual(L.singles(l).map(x => x.name), ['Idraulico', 'Lavandino']); assert.deepEqual(L.singles(l, 'bagno').map(x => x.name), ['Lavandino'])
  assert.equal(L.entryIcon('Riparazione tetto'), 'tool'); assert.equal(L.entryIcon('Veterinario'), 'paw'); assert.equal(L.monthSpend({ deadlines: [], fuel: [], thinglog: l }, '2026-12').total, 210)
  assert.equal(L.thingInfo({ id: 'g' }, l, '2026-12-17').count, 1)
})
test('registro: categorie', () => {
  for (const [n, k] of Object.entries({ Parrucchiere: 'persona', Estetista: 'persona', Veterinario: 'animali', 'Cibo per cani': 'animali', 'Visita oculista': 'salute', Dentista: 'salute', Regalo: 'extra', Lavandino: 'casa', 'Bombola del gas': 'casa', Cancello: 'casa', Candele: 'casa' })) assert.equal(L.guessKind(n), k, n)
  const m = L.monthSpend({ deadlines: [], fuel: [], things: [{ id: 'p', name: 'Anna', cat: 'persona' }], thinglog: [{ thing: 'p', date: '2026-12-01', price: 30 }, { name: 'Dentista', date: '2026-12-01', price: 100 }, { name: 'X', cat: 'extra', date: '2026-12-01', price: 5 }, { name: 'X', date: '2026-12-01', price: 7 }] }, '2026-12')
  assert.deepEqual(m.parts.map(p => [p.k, p.sum]), [['casa', 7], ['salute', 100], ['persona', 30], ['altro', 5]])
  assert.match(L.thingInfo({ id: 'p', name: 'Parrucchiere' }, [{ thing: 'p', date: '2026-11-01' }, { thing: 'p', date: '2026-12-01' }], '2026-12-17').guess, /Ogni 30 giorni circa, la prossima verso il 31 dicembre/)
})
test('spese mediche per persona', () => {
  const thinglog = [{ name: 'Dentista', who: 'Anna', date: '2026-12-01', price: 90.1 }, { name: 'Analisi', who: 'anna ', date: '2026-03-01', price: 10.2 }, { thing: 'f', who: 'Pia', date: '2026-05-01', price: 200 }, { name: 'Ticket', date: '2026-05-01', price: 500 }, { name: 'Dentista', who: 'Pia', date: '2025-05-01', price: 7 }, { name: 'Dentista', who: 'Pia', date: '2026-06-01', price: null }, { name: 'Veterinario', date: '2026-05-01', price: 50 }]
  const h = L.healthYear({ things: [{ id: 'f', name: 'Ginnastica', cat: 'salute' }], thinglog }, '2026')
  assert.deepEqual(h.people.map(p => [p.who, p.sum, p.list.length]), [['Pia', 200, 1], ['Anna', 100.3, 2], ['', 500, 1]]); assert.equal(h.people[0].list[0].name, 'Ginnastica')
  assert.equal(h.total, 800.3); assert.deepEqual(h.years, ['2026', '2025']); assert.equal(L.healthYear({ thinglog }, '2025').total, 7)
  assert.deepEqual(L.peopleOf({ members: [{ name: 'Anna' }], meds: [{ who: 'Pia' }, { who: '' }], thinglog }), ['Anna', 'Pia'])
})
test('supermercato nel registro e nei totali', () => {
  assert.equal(L.guessKind('Supermercato'), 'spesa'); assert.equal(L.entryIcon('Macelleria'), 'cart')
  assert.deepEqual(L.monthSpend({ deadlines: [], fuel: [], thinglog: [{ cat: 'spesa', name: 'Supermercato', date: '2026-12-01', price: 50 }] }, '2026-12').parts.map(p => [p.k, p.sum]), [['spesa', 50]])
})
test('Otto: consigli per pagina', () => {
  const s = { members: [{ id: 'a', name: 'Anna' }, { id: 'p', name: 'Pia' }], things: [], thinglog: [], fuel: [], cars: [], shopper: null, medlog: [],
    deadlines: [{ id: 'g', type: 'gas', title: 'Gas', amount: 50, due: '2026-12-15', done: null, acks: { a: 1 } }, { id: 'l', type: 'luce', title: 'Luce', amount: 30, due: '2026-12-18', done: null, acks: { a: 1, p: 1 } }],
    meds: [{ id: 'm', name: 'Vitamina', who: 'Pia', times: ['08:00', '20:00'], from: '2026-12-01', left: 2, per: 1, low: 5 }], shopping: [{ name: 'Pane', status: 'manca', cat: 'Forno' }] }
  const say = (p, x = {}) => L.pageSays(p, { s: { ...s, ...x }, uid: 'a', me: 'Anna', today: '2026-12-17', hm: '13:00', edit: true }), t = p => say(p).map(m => m[0])
  assert.match(t('scadenze')[0], /Gas, 50,00\s€\. È in ritardo/); assert.match(t('scadenze')[1], /Luce scade domani/); assert.deepEqual(say('scadenze')[0].slice(1), ['deadline', 'g'])
  assert.equal(t('medicine')[0], 'Vitamina delle 08:00 per Pia: non è segnata'); assert.match(t('medicine')[1], /alle 20:00/); assert.match(t('medicine')[2], /ne restano 2, ricordati/)
  assert.equal(t('spesa')[0], 'Manca solo: Pane'); assert.ok(t('spesa').some(x => /Da pagare: Gas/.test(x))); assert.equal(t('famiglia')[0], 'Pia deve leggere un avviso')
  const none = { deadlines: [], meds: [], shopping: [], members: [s.members[0]] }; for (const p of ['scadenze', 'medicine', 'spesa', 'famiglia']) assert.equal(say(p, none).length, 1, p)
})
test('icone delle spese mediche', () => {
  for (const [n, i] of Object.entries({ 'Visita medica': 'steth', Dentista: 'tooth', 'Visita oculista': 'glasses', Farmacia: 'pill', Analisi: 'tube' })) assert.equal(L.entryIcon(n, 'salute'), i, n)
  assert.equal(L.entryIcon('Occhiali'), 'glasses'); assert.equal(L.KINDS.salute[1], 'cross')
})
test('elenco di un mese: stesse voci del totale', () => {
  const s = { things: [{ id: 'p', name: 'Parrucchiere', cat: 'persona' }], deadlines: [{ id: 1, type: 'luce', title: 'Luce', amount: 80, due: '2026-11-02', done: new Date(2026, 10, 5).getTime() }, { id: 2, type: 'bollo', title: 'Bollo', amount: 99, due: '2026-11-20', done: null }, { id: 3, type: 'gas', title: 'Gas', amount: 5, due: '2026-11-20', done: new Date(2026, 11, 1).getTime() }],
    fuel: [{ id: 'f', car: 'a', date: '2026-11-03', euro: 50 }, { id: 'g', car: 'a', date: '2026-12-03', euro: 40 }], thinglog: [{ id: 'a', thing: 'p', date: '2026-11-10', price: 30 }, { id: 'b', name: 'Dentista', date: '2026-11-11', price: 100 }, { id: 'c', name: 'Dentista', date: '2026-12-11', price: 7 }] }
  const x = L.monthList(s, '2026-11'), sum = x.paid.reduce((n, d) => n + d.amount, 0) + x.fuel.reduce((n, f) => n + f.euro, 0) + [...x.health, ...x.reg.flatMap(r => r.list)].reduce((n, l) => n + l.price, 0)
  assert.equal(sum, L.monthSpend(s, '2026-11').total); assert.deepEqual(x.open.map(d => d.id), [2]); assert.equal(x.reg[0].list[0].name, 'Parrucchiere')
  const a = L.monthList(s, '2026-11', 'auto'); assert.deepEqual([a.paid.length, a.open.length, a.fuel.length, a.health.length, a.reg.length], [0, 1, 1, 0, 0]); assert.equal(L.monthList(s, '2026-11', 'altro').health.length, 1)
})
test('versione semplice: dosi e numeri', () => {
  const mem = [{ id: 'p', name: 'Nonna Pia' }, { id: 'l', name: 'Luca' }], d = who => ({ med: { who } })
  assert.deepEqual(L.myDoses([d('nonna pia'), d('Luca'), d(''), d('Nonna')], mem, mem[0]).map(x => x.med.who), ['nonna pia', '', 'Nonna'])
  const st = (hm, log) => L.doseState({ time: '08:00', log }, hm)
  assert.deepEqual([st('06:59'), st('07:00'), st('08:00'), st('09:00'), st('09:01'), st('12:00', {})], ['dopo', 'ora', 'ora', 'ora', 'late', 'ok'])
  assert.equal(L.tel('+39 333-12 34'), 'tel:+393331234'); assert.equal(L.cleanPhone('casa'), ''); assert.equal(L.cleanPhone('06 12'), '0612')
})
test('versione semplice: suonano solo le proprie medicine', () => {
  const med = (id, who, notify = []) => ({ id, name: id, who, times: ['20:00'], from: '2026-12-01', notify, left: 1, per: 1, low: 5 }), now = new Date(2026, 11, 17, 12)
  const s = { members: [{ id: 'p', name: 'Pia', simple: true }, { id: 'l', name: 'Luca' }], medlog: [], meds: [med('sua', 'Pia', ['l']), med('altra', 'Luca')], deadlines: [{ id: 'd', type: 'gas', title: 'Gas', due: '2026-12-20', done: null }] }
  assert.deepEqual([...new Set(L.planDoses(s, 'p', now).map(x => x.med))], ['sua']); assert.deepEqual([...new Set(L.planNotifications(s, 'p', now).map(n => n.kind))], ['med'])
  assert.ok(L.planDoses(s, 'l', now).some(x => x.med === 'altra')); assert.ok(L.planNotifications(s, 'l', now).some(n => n.kind === 'deadline'))
})
test('ordine delle tabelle', async () => {
  const src = (await import('node:fs')).readFileSync('src/fold.jsx', 'utf8'), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b)).replace(/export /g, '')
  const { mergeOrder, applyOrder } = new Function(cut('export function mergeOrder', '// `shown`').replace('first = FIRST', 'first') + cut('export const applyOrder', 'let order') + 'return { mergeOrder, applyOrder }')()
  assert.deepEqual(mergeOrder(['c', 'a', 'zz', 'a'], ['a', 'b', 'c', 'd']), ['c', 'd', 'a', 'b']); assert.deepEqual(mergeOrder([], ['a', 'b']), ['a', 'b'])
  assert.deepEqual(applyOrder(['a', 'b', 'c', 'd'], ['d', 'b']), ['a', 'd', 'c', 'b'])
})
test('lista predefinita della spesa', () => {
  assert.ok(L.STAPLES.length > 350 && L.CATS.filter(k => !['Farmacia', 'Altro'].includes(k)).every(k => L.STAPLES.some(x => x.cat === k)) && L.STAPLES.every(x => L.CATS.includes(x.cat))); for (const x of L.STAPLES) assert.equal(L.STAPLES.filter(y => L.sameItem(x.name, y.name)).length, 1, x.name)
  for (const x of L.STAPLES) assert.equal(L.guessCat(x.name), x.cat, x.name)
  assert.ok(L.found('Caffè', 'caffe') && L.found('Tè', 'te')); assert.equal(L.missingOf([{ name: 'mele' }]).length, L.STAPLES.length - 1)
  assert.deepEqual(L.usualOf({ usual: [] }), []); assert.equal(L.usualOf({ usual: null }), L.STAPLES)
  const o = L.shopOps([{ id: 'a', name: 'Latte', status: 'dispensa' }], [{ name: 'latte', cat: 'x' }, { name: 'Pane', cat: 'Pane e forno' }], 'u', () => 'n', 5)
  assert.deepEqual(o.map(x => [x.op, x.id]), [['patch', 'a'], ['set', 'n']]); assert.equal(o[1].data.status, 'manca')
})
test('figurine dei prodotti', () => {
  for (const [n, e] of Object.entries({ Mele: '🍎', 'Petto di pollo': '🍗', 'Fette biscottate': '🍞', 'Verdure surgelate': '🥦', 'Carta igienica': '🧻', 'Detersivo piatti': '🍽️', Melanzane: '🍆', Pane: '🥖', Panna: '🥛', Croccantini: '🐶', Parmigiano: '🧀' })) assert.equal(L.emojiOf(n, L.guessCat(n)), e, n)
  for (const k of L.CATS) assert.ok(L.CAT_EMOJI[k], k)
  assert.ok(L.STAPLES.filter(x => L.emojiOf(x.name) === '🛒').length === 0, L.STAPLES.filter(x => L.emojiOf(x.name) === '🛒').map(x => x.name).join())
})
test('agenda: ripetizioni, viaggi, salti e avvisi', () => {
  const e = o => ({ id: 'e', kind: 'impegno', title: 'X', date: '2026-01-31', to: '', time: '', who: '', repeat: '', remind: 60, ...o })
  assert.deepEqual(L.occurrences(e({ repeat: 'm' }), '2026-02-01', '2026-04-30'), ['2026-02-28', '2026-03-31', '2026-04-30'])
  assert.deepEqual(L.occurrences(e({ date: '2026-12-01', repeat: 'w', skip: ['2026-12-15'], to: '2026-12-29' }), '2026-12-09', '2027-02-01'), ['2026-12-22', '2026-12-29'])
  assert.deepEqual(L.occurrences(e({ date: '2026-12-01', repeat: 'w2' }), '2026-12-15', '2026-12-29'), ['2026-12-15', '2026-12-29'])
  assert.deepEqual(L.occurrences(e({ date: '2024-02-29', repeat: 'y' }), '2027-01-01', '2028-12-31'), ['2027-02-28', '2028-02-29'])
  assert.deepEqual(L.occurrences(e({ date: '2026-12-20', repeat: 'y' }), '2026-12-01', '2027-12-31'), ['2026-12-20', '2027-12-20'])
  const trip = e({ date: '2026-12-16', to: '2026-12-20' })
  assert.equal(L.agendaOf([trip], '2026-12-18', '2026-12-25')[0].day, '2026-12-18'); assert.equal(L.agendaOf([trip], '2026-12-21', '2026-12-25').length, 0)
  assert.equal(L.evTitle({ kind: 'compleanno', title: 'Sara' }), 'Compleanno di Sara'); assert.equal(L.evAge({ kind: 'compleanno', born: 2017 }, '2026-12-21'), 9)
  const now = new Date(2026, 11, 18, 10), s = { deadlines: [], meds: [], medlog: [], members: [{ id: 'a', name: 'Anna' }, { id: 'b', name: 'Bea' }] }
  const n = L.planNotifications({ ...s, events: [e({ id: '1', date: '2026-12-18', time: '17:00' }), e({ id: '2', date: '2026-12-20', remind: 1440 }), e({ id: '3', date: '2026-12-20', remind: -1 }), e({ id: '4', date: '2026-12-19', time: '08:00', notify: ['b'] })] }, 'a', now)
  assert.deepEqual(n.map(x => [x.at.getDate(), x.at.getHours(), x.body]), [[18, 16, 'Alle 17:00'], [19, 9, 'Domani']])
  s.members[0].simple = true
  assert.deepEqual(L.planNotifications({ ...s, events: [e({ id: '1', date: '2026-12-19', who: 'Bea' }), e({ id: '2', date: '2026-12-19', who: 'anna' })] }, 'a', now).map(x => x.ref), ['2'])
})
test('faccende: giorni fissi, turni, annullo', () => {
  const ms = [{ id: 'a' }, { id: 'b' }, { id: 'c' }], t = '2026-12-18' // venerdì
  const ch = { id: 'x', name: 'Spazzatura', days: [1, 5], every: 0, due: t, turns: ['a', 'c'], turn: 'a', log: [], time: '20:00' }, after = { ...ch, ...L.doChore(ch, ms, 'b', t)[0].data }
  assert.deepEqual([after.due, after.turn, after.log[0].by], ['2026-12-21', 'c', 'b']); assert.ok(L.doneToday(after, t)); assert.equal(L.doneToday(after, '2026-12-19'), null)
  const back = { ...after, ...L.undoChore(after)[0].data }; assert.deepEqual([back.due, back.turn, back.log.length], [t, 'a', 0])
  assert.equal(L.nextDue({ ...ch, due: '2026-12-21' }, t), '2026-12-25') // fatta in anticipo: quel lunedì è già coperto
  assert.equal(L.nextDue({ every: 3, due: '2026-12-14' }, t), '2026-12-21'); assert.equal(L.nextDue({ every: 0, due: '' }, t), '')
  assert.equal(L.turnOf({ turns: ['z', 'c'], turn: 'z' }, ms), 'c'); assert.equal(L.turnOf({ turns: [] }, ms), '')
  assert.equal(L.choresFor([ch], ms, 'b', t).length, 0); assert.equal(L.choresFor([ch, { ...ch, turns: [] }], ms, 'b', t).length, 1)
  const st = { deadlines: [], meds: [], medlog: [], members: ms, chores: [ch] }, now = new Date(2026, 11, 18, 10)
  assert.equal(L.planNotifications(st, 'a', now).length, 1); assert.equal(L.planNotifications(st, 'b', now).length, 0)
  assert.deepEqual(L.choreWeek([after], t), [['b', 1]])
})
test('limite di spesa', () => {
  const s = p => ({ family: { limit: 100 }, deadlines: [{ due: '2026-12-30', amount: 20, done: null }], fuel: [], things: [], thinglog: [{ name: 'Pane', cat: 'spesa', price: p, date: '2026-12-02' }] })
  assert.deepEqual([50, 80, 100, 100.5].map(p => L.limitInfo(s(p), '2026-12').state), ['ok', 'near', 'near', 'over'])
  assert.equal(L.limitInfo(s(50), '2026-12').left, 50); assert.equal(L.limitInfo(s(50), '2026-12').due, 20); assert.equal(L.limitInfo({ ...s(1), family: {} }, '2026-12'), null)
})
test('carte fedeltà: tipo di codice e numero', async () => {
  const C = await import('../src/codes.js')
  assert.equal(C.guessFormat('8001234567897'), 'EAN13'); assert.equal(C.guessFormat('8001234567895'), 'Code128'); assert.equal(C.cleanCode(' 800 1234-567897 '), '8001234567897'); assert.equal(C.cleanCode('AB-12'), 'AB-12'); assert.equal(C.showCode('8001234567897'), '8 001234 567897')
})
test('altri negozi: ferramenta e ricambi', () => {
  const g = n => [n, L.guessCat(n)]
  for (const n of ['Viti da legno', 'Silicone', 'Carta vetrata', 'Guarnizioni']) assert.deepEqual(g(n), [n, 'Acquisti vari'])
  for (const n of ['Olio motore', 'Tergicristalli', 'Batteria auto', 'Filtro olio']) assert.deepEqual(g(n), [n, 'Acquisti vari'])
  for (const [n, c] of [['Olio', 'Dispensa'], ['Vitello', 'Carne e pesce'], ['Vino', 'Bevande'], ['Carta igienica', 'Igiene'], ['Dado', 'Dispensa']]) assert.equal(L.guessCat(n), c, n)
  assert.equal(L.usualOf({ usual: [{ name: 'Viti', cat: 'Ferramenta' }] })[0].cat, 'Acquisti vari')
  assert.equal(L.shopFold('Ferramenta'), 'altri'); assert.equal(L.shopFold('Altro'), 'negozio'); assert.equal(L.shopFold('Farmacia'), 'farmacia')
})
test('schede salute', () => {
  const t = '2026-12-18', s = { members: [{ id: 'a', name: 'Anna' }, { id: 'b', name: 'Bea' }], health: [{ id: 'h', member: 'b', name: 'Beatrice', allergies: 'Penicillina' }, { id: 'k', member: null, name: 'Sara', noAllergies: true }, { id: 'z', member: 'vecchio', name: 'anna', blood: 'A+' }], meds: [{ id: 'm', name: 'X', who: 'bea', times: ['08:00'] }, { id: 'n', name: 'Y', who: 'Bea', to: '2026-12-01' }, { id: 'o', name: 'Z', who: '' }], thinglog: [], events: [] }
  const l = L.healthPeople(s); assert.deepEqual(l.map(p => [p.name, p.h?.id]), [['Anna', 'z'], ['Bea', 'h'], ['Sara', 'k']])
  assert.deepEqual(L.healthFacts(s, 'Bea', t).meds.map(m => m.id), ['m'])
  assert.deepEqual([{}, { noAllergies: true }, { allergies: 'Noci' }, null].map(L.allergyText), ['Non indicate', 'Nessuna conosciuta', 'Noci', 'Non indicate'])
  assert.deepEqual(['2016-12-18', '2016-12-19', '2027-01-01', ''].map(b => L.ageOn(b, t)), [10, 9, null, null])
  assert.match(L.healthText(l[1], L.healthFacts(s, 'Bea', t), t), /Allergie: Penicillina\nMedicine segnate nell’app:\n- X, alle 08:00/)
  assert.equal(L.filled({ name: 'X', by: 'a', at: 1 }), false)
})

test('blocco note', () => {
  let k = 0; const id = () => 'n' + ++k, old = [{ id: 'a', text: 'Guanti' }, { id: 'b', text: 'Sci' }]
  assert.deepEqual(L.linesToItems('- Sci\n\n  Guanti \nGuanti', old, id), [{ id: 'b', text: 'Sci' }, { id: 'a', text: 'Guanti' }, { id: 'n1', text: 'Guanti' }])
  assert.deepEqual(L.sortNotes([{ id: 1, at: 1 }, { id: 2, at: 3 }, { id: 3, at: 2, pin: true }]).map(n => n.id), [3, 2, 1])
  assert.equal(L.noteText({ title: 'T', list: true, items: old, done: { a: 'x' } }), 'T\n✓ Guanti\n- Sci')
})

test('lista medicine', () => {
  const l = L.usualMedsOf({}); assert.ok(l.length > 220 && L.MED_CATS.slice(0, -1).every(k => l.some(x => x.cat === k)) && l.every(x => L.medEmoji(x.name) && x.name.length < 26) && l.every(x => L.MED_CATS.includes(x.cat))); assert.equal(new Set(l.map(x => x.name)).size, l.length)
  for (const x of l) assert.equal(L.guessMedCat(x.name), x.cat, x.name)
  assert.equal(L.guessCat('Paracetamolo'), 'Farmacia'); assert.equal(L.guessMedCat('Sciroppo tosse bambini'), 'Bambini'); assert.equal(L.missingOf([], l).length, l.length); assert.equal(L.guessMedCat('Pippo'), 'Altre medicine'); assert.deepEqual(L.usualMedsOf({ usualMeds: [] }), [])
})

test('spazio per le barre del telefono', async () => {
  const { giaDentro } = await import('../src/bordi.js')
  assert.equal(giaDentro(825, 754, 71), true) // Redmi: pagina già in mezzo alle barre
  assert.equal(giaDentro(915, 915, 48), false) // pagina a tutto schermo
  assert.equal(giaDentro(825, 754, 0), false); assert.equal(giaDentro(915, 890, 72), false)
})

test('lista costi', () => {
  const l = L.usualCostsOf({}); assert.ok(l.length > 380 && l.every(x => x.name.length < 26) && L.COST_CATS.every(k => l.some(x => x.cat === k) && L.KINDS[L.COST_KIND[k]] && L.COST_EMOJI[k])); assert.equal(new Set(l.map(x => x.name.toLowerCase())).size, l.length)
  for (const x of l) { assert.equal(L.guessCostCat(x.name), x.cat); assert.ok(L.costEmoji(x.name, x.cat), x.name) }
  for (const [n, k] of [['Pizzeria da Mario', 'Svago e sport'], ['Veterinario notturno', 'Animali'], ['Pippo', 'Altri costi'], ['Benzina moto', 'Auto e trasporti'], ['Viaggio a Parigi', 'Viaggi e vacanze'], ['Rata divano', 'Bollette e tasse'], ['Visita oculista', 'Spese mediche']]) assert.equal(L.guessCostCat(n), k, n)
})

test('categoria automatica delle spese', () => {
  for (const [n, k] of [['Dentista', 'salute'], ['Supermercato', 'spesa'], ['Cinema', 'extra'], ['Idraulico', 'casa'], ['Crocchette cane', 'animali'], ['Parrucchiera', 'persona'], ['Pippo', 'extra']]) assert.equal(L.autoKind(n), k, n)
  assert.equal(L.autoKind('Ausilio', { name: 'ausilio', cat: 'salute' }), 'salute'); assert.equal(L.autoKind('Cinema', { name: 'Ausilio', cat: 'salute' }), 'extra')
})

test('tipo di impegno dal titolo', () => {
  for (const [n, k] of [['Compleanno di Sara', 'compleanno'], ['Festa di compleanno di Leo', 'impegno'], ['Dentista', 'visita'], ['Visita cardiologo', 'visita'], ['Visita ai nonni', 'impegno'], ['Colloqui', 'scuola'], ['Partita di Luca', 'sport'], ['Weekend al mare', 'viaggio'], ['Cena dai nonni', 'impegno'], ['', 'impegno']]) assert.equal(L.guessEvent(n), k, n)
})

test('prima pagina: la giornata, la settimana e i mesi', () => {
  const t = '2026-12-19', s = { ...L.blank(), family: { limit: 100 }, members: [{ id: 'u', name: 'Anna' }, { id: 'v', name: 'Bea' }],
    deadlines: [{ id: 'd', type: 'gas', title: 'Gas', due: '2026-12-18', amount: 10, acks: {} }, { id: 'f', type: 'luce', title: 'Luce', due: '2026-12-24', amount: 5, remind: 1 }],
    meds: [{ id: 'm', name: 'Pillola', who: 'Bea', times: ['08:00', '20:00'], days: [], from: '2026-12-01', to: '' }], medlog: [],
    events: [{ id: 'e', kind: 'impegno', title: 'Cena', date: t, time: '19:30', to: '', repeat: '' }, { id: 'w', kind: 'viaggio', title: 'Viaggio', date: '2026-12-21', to: '2026-12-23', time: '', repeat: '' }],
    chores: [{ id: 'c', name: 'Piante', every: 7, due: t, log: [] }] }
  const b = L.dayBoard(s, 'u', t, '12:00')
  assert.deepEqual(b.items.map(x => x.title + (x.time || '')), ['Gas', 'Pillola08:00', 'Cena19:30', 'Pillola20:00', 'Piante']); assert.deepEqual([b.done, b.total, b.items[0].ack, b.items[1].late], [0, 3, true, true])
  const c = L.dayBoard({ ...s, medlog: [{ id: 'm_2026-12-19_0800', by: 'u' }] }, 'u', t, '21:00'); assert.equal(c.done, 1); assert.equal(c.items.at(-1).done, true); assert.equal(c.items.find(x => x.k === 'evento').past, true)
  assert.deepEqual(L.weekBoard(s, t).map(x => x.items.length), [2, 0, 1, 1, 1, 1, 0])
  assert.deepEqual(L.lastMonths(s, '2027-02-10').map(x => x.key), ['2026-09', '2026-10', '2026-11', '2026-12', '2027-01', '2027-02'])
  assert.equal(L.dayPart('06:00'), 0); assert.equal(L.dayPart('15:00'), .5); assert.equal(L.dayPart('02:00'), 0)
})

test('prodotti più comprati', () => {
  const t = '2026-12-19', at = new Date('2026-12-10T10:00').getTime(), l = L.bought([{ id: 'a', name: 'Latte', status: 'manca', buys: ['2026-12-18', '2026-12-01', '2025-01-01'] }, { id: 'b', name: 'Pane', status: 'dispensa', at }, { id: 'c', name: 'Sale', status: 'manca', at }, { id: 'd', name: 'Olio', status: 'carrello', buys: ['2026-12-01', '2026-11-01', '2026-10-01'] }], t)
  assert.deepEqual(l.map(x => [x.name, x.n, x.last]), [['Olio', 3, '2026-12-01'], ['Latte', 2, '2026-12-18'], ['Pane', 1, '2026-12-10']])
  assert.deepEqual(L.addBuy({ buys: ['x'] }, t), [t, 'x']); assert.equal(L.addBuy({ buys: Array(100).fill('x') }, t).length, 100)
})

test('medicine più usate', () => {
  const meds = [{ id: 'a', name: 'Ferro', who: 'Anna' }, { id: 'b', name: 'ferro ', who: 'Bea' }, { id: 'c', name: 'Zinco' }, { id: 'd', name: 'Mai' }], log = [['a', '2026-12-18'], ['b', '2026-12-18'], ['b', '2026-12-17'], ['c', '2026-12-01'], ['c', '2026-10-01']].map(([med, date]) => ({ med, date }))
  assert.deepEqual(L.mostTaken(meds, log, '2026-12-19').map(x => [x.name, x.n, x.who.join()]), [['Ferro', 3, 'Anna,Bea'], ['Zinco', 1, '']])
})

test('titolo della famiglia', () => { for (const [a, b] of [['Vacca', 'Famiglia Vacca'], ['Casa Rossi', 'Casa Rossi'], ['famiglia Bo', 'famiglia Bo'], ['Casa', 'Famiglia Casa'], ['Casagrande', 'Famiglia Casagrande']]) assert.equal(L.familyTitle(a), b) })

test('promemoria delle note', () => {
  const t = '2026-12-19', now = new Date('2026-12-19T12:00'), n = (id, rem, x) => ({ id, title: id, text: '', list: false, items: [], rem: { days: [], notify: [], to: '', ...rem }, ...x })
  const a = n('Una', { once: true, from: t, to: t, times: ['08:00', '18:00'] }, { fatto: { '2026-12-19_0800': { by: 'u', at: 1 } } }), b = n('Lun', { from: '2026-12-01', days: [1], times: ['09:00'] }), v = n('Vecchia', { once: true, from: '2026-12-17', to: '2026-12-17', times: ['10:00'] }), z = n('Altri', { once: true, from: t, to: t, times: ['19:00'], notify: ['v'] })
  const s = { ...L.blank(), members: [{ id: 'u', name: 'Anna' }, { id: 'v', name: 'Bea' }], notes: [a, b, v, z] }
  const p = L.planDoses(s, 'u', now); assert.deepEqual(p.slice(0, 2).map(x => [x.title, x.day, x.time, x.med, x.button]), [['Una', t, '18:00', 'nota:Una', 'Fatto'], ['Lun', '2026-12-21', '09:00', 'nota:Lun', 'Fatto']]); assert.ok(L.planDoses(s, 'v', now).some(x => x.title === 'Altri'))
  assert.deepEqual(L.notesDue(s.notes, t).map(x => x.n.id + x.time), ['Vecchia10:00', 'Una08:00', 'Una18:00', 'Altri19:00'])
  const o = L.confirmOps(s, p[0], 'u', 5); assert.deepEqual(o, [{ op: 'patch', col: 'notes', id: 'Una', data: { 'fatto.2026-12-19_1800': { by: 'u', at: 5 } } }])
  assert.equal(L.confirmOps(s, { med: 'nota:Una', day: t, time: '08:00' }, 'u'), null); assert.equal(L.confirmOps(s, { med: 'nota:boh', day: t, time: '08:00' }, 'u'), null)
  assert.deepEqual(L.noteDoneOps({ id: 'q', fatto: { '2026-11-01_0800': {} } }, { day: t, time: '08:00' }, 'u', true, 1)[0].data['fatto.2026-11-01_0800'], null)
  const d = L.dayBoard(s, 'u', t, '12:00'); assert.deepEqual([d.done, d.total], [1, 4]); assert.equal(d.items[0].title, 'Vecchia')
  assert.deepEqual(L.notesFor([n('R', { from: t, times: ['08:00', '20:00'], dopo: '12:00' })], t).map(x => x.time), ['20:00']); assert.equal(L.notesFor([n('R', { from: t, times: ['08:00'], dopo: '12:00' })], '2026-12-20').length, 1)
  assert.equal(L.noteWhen(b, t), 'Lun, 09:00'); assert.equal(L.weekBoard(s, t)[2].items.length, 1)
})
