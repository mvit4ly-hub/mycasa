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
  for (const [n, c] of Object.entries({ Mele: 'Frutta e verdura', Melanzane: 'Frutta e verdura', 'Passata di pomodoro': 'Dispensa', Pane: 'Pane e forno', Panettone: 'Dispensa', Sale: 'Dispensa', Salame: 'Carne e pesce', Salmone: 'Carne e pesce', 'Carta igienica': 'Igiene', Latte: 'Latte e uova', Detersivo: 'Pulizia casa', Panna: 'Latte e uova', Boh: 'Altro' }))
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
  assert.deepEqual(Object.keys(L.ROLES), ['completo', 'lettura'])
  assert.ok(L.can('completo').edit); assert.ok(!L.can('spesa').edit); assert.equal(L.roleOf('spesa'), 'lettura')
})
