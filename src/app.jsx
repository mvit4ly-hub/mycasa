import { useState, useEffect, useRef } from 'preact/hooks'
import { Icon, Ti, Iniz, Avatar, Sheet, Field, Chips, Confirm, Empty } from './ui.jsx'
import { Scene, greet } from './scene.jsx'
import { Simple } from './simple.jsx'
import { callNow } from './calls.js'
import { Fold, setFold } from './fold.jsx'
import { PayArt, ShopArt, MedArt } from './cards.jsx'
import { TRY, tryWeather, useWeather, kindOf, wordOf, Wx } from './weather.jsx'
import { Comune } from './comune.jsx'
import { useKeep } from './hot.js'
import * as L from './logic.js'
import { Salute, SaluteSheet, EditSalute } from './salute.jsx'
import { HomeNote, Note, NoteSheet, EditNote } from './note.jsx'
import { Carte, CardSheet, EditCard } from './carte.jsx'
import { Cruscotto } from './cruscotto.jsx'
import { PiuComprati } from './piucomprati.jsx'
import { PiuUsati } from './piuusati.jsx'
import { Agenda, EventSheet, EditEvent, LimitSheet, Limite } from './house.jsx'
import { DoveTutti, useShareLocation, condividi } from './dove.jsx'

const TABS = [['oggi', 'Oggi', 'home'], ['scadenze', 'Costi', 'wallet'], ['medicine', 'Farmaci', 'pill'], ['spesa', 'Spesa', 'cart'], ['famiglia', 'Famiglia', 'users']]
// Il ruolo «Figli» vede solo tre sezioni: farmaci, spesa e le schede salute
const KIDTABS = [['medicine', 'Farmaci', 'pill'], ['spesa', 'Spesa', 'cart'], ['salute', 'Salute', 'cross']]
export const newId = () => crypto.randomUUID?.() ?? [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16)).join('')

export function App({ store, uid, start = 'oggi', back, extra, notice: Notice, slot = 'app' }) {
  const [s, setS] = useState(store.get?.() || null)
  const [tab, setTab] = useKeep(slot + '.tab', start), [sheet, setSheet] = useKeep(slot + '.sheet', null), [toast, setToast] = useState(null)
  const [tap, setTap] = useState(false), [now, setNow] = useState(() => new Date()), main = useRef(), alive = useRef(true)
  useEffect(() => store.subscribe(setS), [store])
  useEffect(() => {
    const tick = () => setNow(new Date()), t = setInterval(tick, 30000)
    document.addEventListener('visibilitychange', tick)
    return () => { alive.current = false; clearInterval(t); document.removeEventListener('visibilitychange', tick) }
  }, [])
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), toast.undo ? 7000 : 4000); return () => clearTimeout(t) } }, [toast])
  useEffect(() => { main.current?.scrollTo(0, 0) }, [tab])
  useShareLocation(store, uid, s)
  const weather = useWeather(s?.family, !!store.sample)

  if (!s) return <div class="app"><div class="wait" role="status">Carico i dati di casa…</div></div>
  const me = s.members.find(m => m.id === uid)
  if (!me) return <div class="app"><div class="wait">Questo familiare non c’è più.</div></div>
  const say = (text, undo) => setToast({ text, undo })
  // Niente messaggio di conferma dopo le azioni: compare solo in caso di errore
  const write = (ops) => store.write(ops).catch(() => alive.current && say('Modifica non salvata: non hai il permesso, o qualcuno ha già cambiato questa voce.'))
  const c = {
    // Dentro Claude la pagina non può chiamare altri siti: lì il meteo c'è solo di esempio
    s, me, uid, slot, weather, canWx: !window.claude && !store.sample, notice: Notice && (() => <Notice say={say} />), can: L.can(me.role), today: L.ymd(now), hm: now.toTimeString().slice(0, 5), store, extra,
    write, say, go: k => { if (['agenda', 'note'].includes(k)) { setFold(k, true); k = 'famiglia' } setTab(k) }, open: (kind, data) => setSheet({ kind, data }), close: () => setSheet(null),
    by: id => id === uid ? 'te' : c.name(id),
    name: id => id === uid ? 'Tu' : s.members.find(m => m.id === id)?.name || 'Ex familiare',
  }
  const todo = { oggi: s.deadlines.filter(d => L.needsAck(d, uid, c.today)).length, spesa: s.shopping.filter(i => i.status === 'manca').length, medicine: L.dosesFor(s.meds, s.medlog, c.today).filter(x => !x.log).length, famiglia: L.notesDue(s.notes, c.today).filter(x => !x.log && L.noteMine(x.n, uid)).length }
  // Le sezioni visibili dipendono dal ruolo; «Figli» ne vede solo tre
  const tabs = L.levelOf(me) === 'figli' ? KIDTABS : TABS, home = tabs[0][0], cur = tabs.some(t => t[0] === tab) ? tab : home
  const Page = { oggi: Oggi, scadenze: Scadenze, medicine: Medicine, spesa: Spesa, famiglia: Famiglia, salute: SalutePage }[cur]
  // Tasto indietro di Android: chiude la scheda aperta, poi torna alla prima sezione
  if (back) back.current = () => sheet ? (setSheet(null), true) : cur !== home ? (setTab(home), true) : false
  const S = sheet && { deadline: DeadlineSheet, editDeadline: EditDeadline, editMed: EditMed, refill: RefillSheet, close: CloseSheet, usual: UsualSheet, item: ItemSheet, newItem: NewItem, other: OtherSheet, member: MemberSheet, invite: InviteSheet, rename: RenameSheet, number: NumberSheet, thing: ThingSheet, entry: EntrySheet, health: HealthSheet, weather: WeatherSheet, fuel: FuelSheet, car: CarSheet, editCar: EditCar, place: PlaceSheet, event: EventSheet, editEvent: EditEvent, limit: LimitSheet, card: CardSheet, editCard: EditCard, salute: SaluteSheet, editSalute: EditSalute, note: NoteSheet, editNote: EditNote }[sheet.kind]
  if (me.simple) return <div class="app is-simple"><div class="shell"><Simple c={c} toggle={x => toggleDose(c, x)} /></div>
    <div class="toasts" role="status">{toast && <div class="toast"><span>{toast.text}</span>{toast.undo && <button onClick={toast.undo}>Annulla</button>}</div>}</div></div>
  return <div class={'app tab-' + cur + (tabs === KIDTABS ? ' kid' : '')}><div class="shell" inert={!!sheet}>
    <main ref={main} key={cur}><Page c={c} /></main>
    <nav aria-label="Sezioni" class={tap ? 'tap' : ''}>{tabs.map(([id, label, icon]) =>
      <button key={id} aria-current={cur === id ? 'page' : undefined} onClick={() => { setTap(true); setTab(id) }}>
        <span class="ni"><Icon n={icon} />{todo[id] > 0 && <b class={id === 'oggi' ? 'hot' : ''} aria-label={`${todo[id]} ${{ oggi: 'avvisi da confermare', spesa: 'da comprare', medicine: 'da prendere oggi', famiglia: 'note da ricordare' }[id]}`}>{todo[id]}</b>}</span>{label}
      </button>)}</nav>
  </div>
    {S && <S key={sheet.kind} c={c} data={sheet.data} />}
    <div class={'toasts' + (sheet ? ' up' : '')} role="status">{toast && <div class="toast"><span>{toast.text}</span>{toast.undo && <button onClick={toast.undo}>Annulla</button>}</div>}</div>
  </div>
}

// Otto: toccandolo si apre la cosa di cui parla
const Head = ({ c, k, title, sub, action, children }) => <Scene k={k} slot={c.slot} go={c.go} hour={+c.hm.slice(0, 2)} wx={c.weather && !c.weather.down && kindOf(c.weather.code)} says={L.pageSays(k, { s: c.s, uid: c.uid, me: c.me.name, today: c.today, hm: c.hm, edit: c.can.edit })}
  onTap={(to, data) => to && (TABS.some(t => t[0] === to) ? c.go(to) : c.open(to, data))}><header class="hi"><div class="hd"><h1>{title}</h1>
  {action && <button class="add" aria-label={action[3]} onClick={action[1]}><Icon n={action[2] || 'plus'} s={20} />{action[0]}</button>}</div>{sub && <p>{sub}</p>}{children}</header></Scene>

// ---------- Oggi ----------
function Oggi({ c }) {
  const { s, uid, today } = c
  const open = s.deadlines.filter(d => !d.done).sort((a, b) => a.due.localeCompare(b.due))
  const alerts = open.filter(d => L.needsAck(d, uid, today))
  const doses = L.dosesFor(s.meds, s.medlog, today)
  const month = open.filter(d => L.daysBetween(today, d.due) <= 30), sum = month.reduce((t, d) => t + (d.amount || 0), 0)
  const miss = s.shopping.filter(i => i.status === 'manca').length
  const day = L.fmtDate(today, { weekday: 'long', day: 'numeric', month: 'long' })
  const hour = +c.hm.slice(0, 2), next = open[0], taken = doses.filter(x => x.log).length
  const w = c.weather
  const lows = s.meds.map(m => [m, L.stockInfo(m, s.medlog, today)]).filter(([, st]) => st?.isLow).sort((a, b) => a[1].days - b[1].days)
  const rainy = w && !w.down ? w.days.find(d => d.date === today)?.rain ?? 0 : 0
  const says = L.dogSays({ doses, alerts, overdue: open.filter(d => d.due < today), lows: lows.map(x => x[0]), things: s.things.filter(t => L.thingInfo(t, s.thinglog, today).soon), miss, rain: rainy, snow: w && !w.down && kindOf(w.code) === 'neve', hour, hm: c.hm, me: c.me.name,
    events: L.agendaOf(s.events, today, today).filter(x => !x.e.time || x.e.time >= c.hm), notes: L.notesDue(s.notes, today).filter(x => !x.log && L.noteMine(x.n, uid)), limit: L.limitInfo(s, today.slice(0, 7)) })
  const names = s.shopping.filter(i => i.status === 'manca').sort((a, b) => b.at - a.at).slice(0, 2).map(i => i.name).join(', ')
  return <>
    <Scene slot={c.slot} go={c.go} hour={hour} name={c.me.name.length < 10 ? c.me.name : ''} says={says} onTap={to => to === 'meteo' ? c.open('weather') : to !== 'oggi' && c.go(to)} wx={w && !w.down && kindOf(w.code)}><header class="hi"><div class="hd"><h1 aria-label={`${greet(hour)}, ${c.me.name}`}>{greet(hour)},</h1>
      {w?.down ? <button class="wx" onClick={() => c.open('weather')} aria-label="Meteo non disponibile"><Wx code={3} /><b>–</b></button> : w ? <button class="wx" onClick={() => c.open('weather')} aria-label={`Meteo: ${wordOf(w.code)}, ${w.temp} gradi. Apri le previsioni`}><Wx code={w.code} night={hour < 6 || hour >= 19} /><b>{w.temp}°</b></button>
        : c.canWx && c.can.edit && s.family.lat == null && <button class="wx add" onClick={() => c.open('place')}><Icon n="plus" s={17} />Meteo</button>}</div><span class="nm" aria-hidden="true">{c.me.name}</span><p>{day[0].toUpperCase() + day.slice(1)}</p></header></Scene>
    <div class="over">
    {c.notice?.()}
    <div class="tiles">
      <button class="t-pay" onClick={() => c.go('scadenze')}><PayArt /><span class="tk"><Icon n="cal" s={20} />Da pagare in 30 giorni</span><strong class={sum >= 1000 ? 'lg' : ''}>{L.euro(sum)}</strong>
        <span>{next ? `${next.due < today ? 'In ritardo' : 'Prossima'}: ${next.title}, ${L.whenLabel(next.due, today).toLowerCase()}` : 'Nessuna scadenza aperta'}</span></button>
      <button class="t-shop" onClick={() => c.go('spesa')}><ShopArt /><span class="tk"><Icon n="cart" s={20} />Spesa</span><strong>{miss}</strong><span class="cut">{miss ? names : 'Non manca niente'}</span></button>
      <button class="t-med" onClick={() => c.go('medicine')}><MedArt /><span class="tk"><Icon n="pill" s={20} />Farmaci</span>{doses.length ? <><strong>{taken}<small> di {doses.length}</small></strong><span class="seg">{doses.map(x => <i key={x.id} class={x.log ? 'on' : ''} />)}</span></> : <><strong>0</strong><span>Oggi niente</span></>}</button>
    </div>
    <Cruscotto c={c} /><HomeNote c={c} />
    </div>
  </>
}

export const toggleDose = (c, x) => {
  const take = L.takeOps(x.med, { id: x.id, day: c.today, time: x.time }, c.uid)
  if (!x.log) c.write(take, `${x.med.name}: presa`, L.untakeOps(x.med, { id: x.id, ...take[0].data }))
  else if (c.can.edit || x.log.by === c.uid) { const { id, ...data } = x.log; c.write(L.untakeOps(x.med, x.log), 'Segnata come non presa', [{ op: 'set', col: 'medlog', id, data }, ...(data.q && L.hasStock(x.med) ? [{ op: 'inc', col: 'meds', id: x.med.id, field: 'left', by: -data.q }] : [])]) }
  else c.say(`Confermata da ${c.by(x.log.by)}: può toglierla solo chi l’ha messa o chi ha accesso completo.`)
}
function Doses({ c, doses }) {
  const toggle = x => toggleDose(c, x)
  return <ul class="doses">{doses.map(x => {
    const late = !x.log && x.time < c.hm
    return <li key={x.id} class={x.log ? 'ok' : late ? 'late' : ''}>
      <button class="tick" role="checkbox" aria-checked={!!x.log} aria-label={`${x.med.name} delle ${x.time} presa`} onClick={() => toggle(x)}><Icon n="check" /></button>
      <span class="tx"><strong>{x.med.name}</strong><span>{[x.med.who, x.med.dose].filter(Boolean).join(', ')}</span>
        {x.log ? <small>Confermata da {c.by(x.log.by)}</small> : late && <small>Non ancora confermata</small>}</span>
      <time>{x.time}</time>
    </li>
  })}</ul>
}

// ---------- Scadenze ----------
const DeadlineRow = ({ d, c }) => {
  const n = L.daysBetween(c.today, d.due)
  return <li class={`s-${L.typeOf(d).g} ` + (d.done ? 'done' : 'scad' + (n < 0 ? ' late' : n <= 7 ? ' soon' : ''))}>
    <button class="main" onClick={() => c.open('deadline', d.id)}><Ti n={L.typeOf(d).icon} />
      <span class="tx"><strong>{d.title}</strong><span>{d.done ? `Fatta il ${L.fmtDate(L.ymd(new Date(d.done)))} da ${c.by(d.doneBy)}` : `${L.whenLabel(d.due, c.today)}, ${L.fmtDate(d.due)}`}</span></span>
      {d.amount != null && <b>{L.euro(d.amount)}</b>}</button></li>
}
const SPI = { bollette: 'bolt', auto: 'car', fuel: 'pump', casa: 'home', spesa: 'cart', salute: 'cross', animali: 'paw', persona: 'cut', altro: 'star' }
// Catena di montagne: una cima per categoria, alta quanto la spesa; la più alta sta in mezzo e le basse davanti
function Monti({ parts, sel, onPick }) {
  const W = 320, B = 158, n = parts.length, step = Math.min(64, (W - 98) / Math.max(1, n - 1)), w = Math.min(78, Math.max(44, step * 1.6), W / 2 - 5 - (n - 1) / 2 * step), top = parts[0]?.sum || 1
  const peaks = parts.map((p, i) => ({ p, i, x: W / 2 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * step + (n % 2 ? 0 : step / 2), h: Math.max(13, p.sum / top * 128) }))
  return <svg class="monti" viewBox={`0 0 ${W} 176`} aria-hidden="true">
    <circle class="m-sun" cx="46" cy="40" r="17" /><g class="m-cloud"><path d="M246 44a9 9 0 0 1 1-18 14 14 0 0 1 26 2 8 8 0 0 1 2 16z" /></g>
    {peaks.map(({ p, i, x, h }) => {
      const y = B - h, k = w / h, at = d => [x - k * d, x + k * d], c = Math.min(26, h * .3), [l, r] = at(c), q = Math.min(5, h * .12), [a, b] = at(q)
      return <g key={p.k} class={`peak s-${p.k}${sel ? sel === p ? ' hi' : ' lo' : ''}`} style={{ animationDelay: (n - i) * 60 + 'ms' }} onClick={() => onPick(p.k)}>
        <path class="m-a" d={`M${x - w} ${B + 4}L${a} ${y + q}Q${x} ${y - q * .6} ${b} ${y + q}L${x + w} ${B + 4}z`} />
        <path class="m-b" d={`M${x} ${y + q * .2}Q${x + k * q * .5} ${y + q * .2} ${b} ${y + q}L${x + w} ${B + 4}H${x + w * .12}L${x - w * .1} ${y + h * .62}L${x + w * .08} ${y + h * .4}z`} />
        {h > 30 && <path class="m-c" d={`M${a} ${y + q}Q${x} ${y - q * .6} ${b} ${y + q}L${r} ${y + c}L${x + (r - x) * .45} ${y + c * .72}L${x + (r - x) * .05} ${y + c * 1.15}L${x - (r - x) * .45} ${y + c * .75}L${l} ${y + c}z`} />}
        {i === 0 && <g class="m-flag"><path d={`M${x} ${y + 1}V${y - 19}`} /><path d={`M${x} ${y - 19}l13 4.5-13 4.5z`} /></g>}
      </g>
    })}
    <path class="m-land" d="M0 158C50 144 92 163 150 155S262 146 320 157V166a10 10 0 0 1-10 10H10a10 10 0 0 1-10-10z" />
  </svg>
}
// Speso nel mese: il totale, le montagne e una tessera per categoria. Toccando una cima o una tessera si vede la sua parte.
// Senza `setBack` (nella home) mostra solo il mese corrente
function Speso({ c, back = 0, setBack }) {
  const [pick, setPick] = useState(null), [y, m] = c.today.split('-').map(Number)
  const key = n => L.ymd(new Date(y, m - 1 - n, 1)).slice(0, 7), x = L.monthSpend(c.s, key(back))
  const name = L.fmtDate(key(back) + '-01', { month: 'long', ...(key(back).slice(0, 4) !== c.today.slice(0, 4) ? { year: 'numeric' } : {}) })
  const parts = [...x.parts].sort((a, b) => b.sum - a.sum), sel = parts.find(p => p.k === pick)
  const move = n => { setBack(back + n); setPick(null) }, pct = n => { const v = n / x.total * 100; return v < 1 ? 'meno dell’1%' : Math.round(v) + '%' }
  return <section class="tint az speso">{!setBack ? <div class="sph solo"><h2>Mese corrente</h2></div> : <div class="sph"><button class="ico" aria-label="Mese precedente" disabled={back >= 23} onClick={() => move(1)}><Icon n="prev" /></button>
    <h2 aria-live="polite">{name[0].toUpperCase() + name.slice(1)}</h2><button class="ico" aria-label="Mese successivo" disabled={!back} onClick={() => move(-1)}><Icon n="next" /></button></div>}
    <div class="mid">{sel ? <><span>{sel.label}</span><strong>{L.euro(sel.sum)}</strong><span>{pct(sel.sum)} del mese</span></> : <><span>In tutto</span><strong>{L.euro(x.total)}</strong><span>{parts.length > 1 ? `La cima più alta: ${parts[0].label}` : '\u00a0'}</span></>}</div>
    <Limite c={c} month={key(back)} now={!back} ask={!!setBack} />
    <Monti key={back} parts={parts} sel={sel} onPick={k => setPick(pick === k ? null : k)} />
    {x.total > 0 ? <div class="cats">{parts.map(p => <button key={p.k} class={`s-${p.k}`} aria-pressed={sel === p} onClick={() => setPick(sel === p ? null : p.k)}><i><Icon n={SPI[p.k]} s={21} /></i><span>{p.label}<b>{L.euro(p.sum)}</b></span></button>)}</div>
      : <p class="calm">Niente di segnato in questo mese.</p>}
  </section>
}
// Dalla lista costi alla scheda da riempire: resta solo da scrivere quanto. Il carburante ha la sua scheda, con litri e km
// Le bollette diventano scadenze, così l'app avvisa in tempo
const segnaCosto = (c, x, when) => x.cat === L.BILLS && c.can.edit ? c.open('editDeadline', { name: x.name }) : x.name === 'Carburante' && c.s.cars.length ? c.open('fuel', when) : c.open('entry', { ...when, name: x.name, cat: L.COST_KIND[x.cat] || null })
function Scadenze({ c }) {
  const [q, setQ] = useState(''), [back, setBack] = useState(0)
  const { today } = c, f = q.trim(), cap = f.replace(/^./, x => x.toUpperCase()), when = back ? { date: dayIn(c, back) } : {}
  const list = c.s.deadlines.filter(d => !f || L.found(`${d.title} ${d.ref || ''} ${d.note || ''} ${L.typeOf(d).label}`, f))
  const open = list.filter(d => !d.done).sort((a, b) => a.due.localeCompare(b.due)), done = list.filter(d => d.done).sort((a, b) => b.done - a.done)
  const groups = [['Scadute', d => d < 0], ['Entro 30 giorni', d => d >= 0 && d <= 30], ['Più avanti', d => d > 30]]
    .map(([t, fn]) => [t, open.filter(d => fn(L.daysBetween(today, d.due)))]).filter(x => x[1].length)
  const every = c.s.deadlines.filter(d => !d.done), late = every.filter(d => d.due < today).length
  const sub = !every.length ? 'Niente in sospeso' : `${every.length} ${every.length === 1 ? 'aperta' : 'aperte'}${late ? `, ${late} in ritardo` : ''}`
  const found = f ? L.monthList(c.s, '').entries.filter(l => L.found(`${l.name} ${l.note || ''} ${l.who || ''}`, f)) : []
  // Se la ricerca non trova niente, quello che c'è scritto diventa il nome della voce nuova
  const nuovo = f && !list.length && !found.length ? { name: cap } : null
  const piuScadenza = c.can.edit && <div class="mb"><button class="btn" onClick={() => c.open('editDeadline', nuovo || undefined)}><Icon n="plus" s={18} />Aggiungi scadenza</button></div>
  // Dopo due lettere: le voci della lista costi, da segnare con un tocco
  const hints = f.length < 2 ? [] : L.usualCostsOf(c.s.family).filter(x => L.found(x.name, f) && (c.can.edit || x.cat !== L.BILLS)).sort((a, b) => L.byStart(f)(a, b) || a.name.localeCompare(b.name)).slice(0, 12)
  return <>
    <Head c={c} k="scadenze" title="Costi e scadenze" sub={sub} />
    <div class="over">
    <div class="quick lunga"><input type="search" placeholder="Cerca costi e scadenze" aria-label="Cerca tra costi e scadenze" value={q} maxLength={60} onInput={e => setQ(e.target.value)} /><button class="btn prim" aria-label="Aggiungi costo" onClick={() => c.open('entry', { ...when, ...(nuovo || {}) })}><Icon n="plus" s={20} />Aggiungi</button></div>
    {hints.length > 0 && <div class="again"><p class="hint">Tocca per segnare il costo</p><div class="chips scroll">{hints.map(x => <button key={x.name} onClick={() => segnaCosto(c, x, when)}><Icon n="plus" s={16} />{x.name}</button>)}</div></div>}
    {/* Le scadenze aperte in un solo elenco, per data: quelle scadute vengono prima e sono in rosso */}
    {!f && back === 0 && <section class="tint"><h2><Icon n="cal" />{open.length ? 'Scadenze aperte' : 'Nessuna scadenza aperta'}{open.length > 0 && <span>{L.euro(open.reduce((a, d) => a + (d.amount || 0), 0))}</span>}</h2>
        {open.length > 0 && <ul class="rows">{open.map(d => <DeadlineRow key={d.id} d={d} c={c} />)}</ul>}
        {!open.length && <p class="calm">{c.can.edit ? 'Bollette, bollo, revisione: l’app avvisa tutti in anticipo.' : 'Quando qualcuno ne aggiunge una, la vedi qui.'}</p>}
        {piuScadenza}</section>}
    {!f && <Speso c={c} back={back} setBack={setBack} />}
    {f && groups.map(([t, l]) => <Fold key={t} class={'tint' + (t === 'Scadute' ? ' hot' : '')} id={t} force={!!f} head={<><Icon n={{ Scadute: 'bell', 'Entro 30 giorni': 'cal' }[t] || 'clock'} />{t}<span>{L.euro(l.reduce((a, d) => a + (d.amount || 0), 0))}</span></>}><ul class="rows">{l.map(d => <DeadlineRow key={d.id} d={d} c={c} />)}</ul></Fold>)}
    {!f ? <>
      <Mese c={c} back={back} onBack={() => setBack(0)} /></> : <>
      {found.length > 0 && <section class="tint"><h2><Icon n="book" />Spese trovate<span>{found.length}</span></h2><ul class="rows">{found.map(l => <EntryRow key={l.id} c={c} l={l} />)}</ul></section>}
      {done.length > 0 && <section class="tint"><h2><Icon n="check" />Già pagate<span>{done.length}</span></h2><ul class="rows">{done.map(d => <DeadlineRow key={d.id} d={d} c={c} />)}</ul></section>}
      {!open.length && !found.length && !done.length && <Empty icon="cal" title="Non trovo niente">Prova un’altra parola.</Empty>}
      {nuovo && piuScadenza}</>}
    </div>
  </>
}
// Guardando un mese passato, le nuove spese partono con una data di quel mese (l'ultimo giorno)
const dayIn = (c, back) => { const [y, m] = c.today.split('-').map(Number); return back ? L.ymd(new Date(y, m - back, 0)) : c.today }
// Le spese di un mese, solo di quello: le stesse schede con le stesse funzioni in ogni mese
function Mese({ c, back, onBack }) {
  const [y, m] = c.today.split('-').map(Number), key = L.ymd(new Date(y, m - 1 - back, 1)).slice(0, 7), x = L.monthList(c.s, key), mon = t => L.fmtDate(t + '-01', { month: 'long' }), now = back === 0
  const a = t => `${/^[ao]/.test(mon(t)) ? 'ad' : 'a'} ${mon(t)}`, sum = (l, k) => l.reduce((n, e) => n + (e[k] || 0), 0), Tot = ({ n }) => n > 0 && <span class="tot">{L.euro(n)}<small>{a(key)}</small></span>
  const day = dayIn(c, back)
  return <>
    {!now && x.open.length > 0 && <Fold class="tint hot" id="sospeso" head={<><Icon n="bell" />Ancora da pagare<span>{L.euro(sum(x.open, 'amount'))}</span></>}><ul class="rows">{x.open.map(d => <DeadlineRow key={d.id} d={d} c={c} />)}</ul></Fold>}
    <Fold class="tint" id="pagate" head={<><Icon n="check" />Scadenze pagate<Tot n={sum(x.paid, 'amount')} /></>}>{x.paid.length ? <ul class="rows">{x.paid.map(d => <DeadlineRow key={d.id} d={d} c={c} />)}</ul> : <p class="calm">Niente di pagato {a(key)}.</p>}</Fold>
    <Fold class="tint" id="registro" head={<><Icon n="book" />Uscite mensili<Tot n={x.reg.reduce((n, r) => n + sum(r.list, 'price'), 0)} /></>}>
      {x.reg.length > 0 && <ul class="rows">{x.entries.filter(l => l.cat !== 'salute').map(l => <EntryRow key={l.id} c={c} l={l} />)}</ul>}
      {!x.reg.length && <p class="calm">Nessuna spesa segnata {a(key)}.</p>}</Fold>
    <Autos c={c} month={key} at={a(key)} day={day} />
    <Fold class="tint" id="mediche" head={<><Icon n="cross" />Spese mediche<Tot n={sum(x.health, 'price')} /></>}>{x.health.length ? <ul class="rows">{x.health.map(l => <EntryRow key={l.id} c={c} l={l} />)}</ul> : <p class="calm">Nessuna {a(key)}.</p>}
      <div class="mb"><button class="btn" onClick={() => c.open('health', key.slice(0, 4))}><Icon n="users" s={18} />Riepilogo per persona</button></div></Fold>
    {!now && <div class="torna"><button class="btn" onClick={onBack}>Torna {a(c.today.slice(0, 7))}</button></div>}</>
}
// ---------- Auto e carburante ----------
const kml = (x, u) => `${x.toLocaleString('it-IT', { maximumFractionDigits: 1 })} km/${u}`
// `month`: il mese da mostrare, `at`: "a dicembre"
function Autos({ c, month, at, day }) {
  const l = [...c.s.cars].sort((a, b) => a.name.localeCompare(b.name))
  if (!l.length && !c.can.edit) return null
  const cars = new Set(l.map(a => a.id)), mine = c.s.fuel.filter(f => f.date.startsWith(month)), total = mine.reduce((n, f) => n + (cars.has(f.car) ? f.euro : 0), 0)
  return <Fold class="tint" id="auto" head={<><Icon n="pump" />Costi carburante{total > 0 && <span class="tot">{L.euro(total)}<small>{at}</small></span>}</>}>
    {l.length > 0 ? <ul class="alerts">{l.map(a => {
      const x = L.carInfo(a, c.s.fuel, c.today), own = mine.filter(f => f.car === a.id), n = own.length, sum = own.reduce((t, f) => t + f.euro, 0), last = x.all.find(f => f.date.startsWith(month))
      return <li key={a.id} class="reg"><button class="main" onClick={() => c.open('car', a.id)}><Ti n="car" /><span class="tx"><strong>{a.name}</strong>
        <span>{!x.last ? 'Nessun rifornimento segnato' : last ? `Ultimo: ${L.euro(last.euro)} il ${L.fmtDate(last.date)}` : `Nessun rifornimento ${at}`}</span>{x.kmPer && <span>Fa {kml(x.kmPer, L.unitOf(a))}</span>}</span>{sum > 0 && <b>{L.euro(sum)}</b>}</button>
        <div class="rb">{n > 0 && <p>{n === 1 ? '1 volta' : `${n} volte`} {at}</p>}<button class="read-ok" onClick={() => c.open('fuel', { car: a.id, date: day })}><Icon n="plus" s={18} />Rifornimento</button></div></li>
    })}</ul> : <p class="calm">Aggiungi la tua auto e segna ogni rifornimento: l’app calcola spesa e consumi.</p>}
    {c.can.edit && <div class="mb"><button class="btn" onClick={() => c.open('editCar')}><Icon n="plus" s={18} />Aggiungi un’auto</button></div>}
  </Fold>
}
function EditCar({ c, data: old }) {
  const [v, set] = useKeep(c.slot + '.form', () => old ? { ...old } : { name: '', plate: '', fuel: 'benzina' }), [err, setErr] = useState(''), up = p => set({ ...v, ...p })
  const save = e => {
    e.preventDefault(); if (!v.name.trim()) return setErr('Scrivi come chiami l’auto.')
    const data = { name: v.name.trim(), plate: v.plate.trim().toUpperCase(), fuel: v.fuel }
    c.write([{ op: old ? 'patch' : 'set', col: 'cars', id: old?.id || newId(), data }], old ? 'Auto aggiornata' : `${data.name} aggiunta`); c.close()
  }
  const logs = old ? c.s.fuel.filter(f => f.car === old.id) : []
  return <Sheet title={old ? 'Modifica auto' : 'Nuova auto'} onClose={c.close}><form onSubmit={save} noValidate>
    <Field label="Nome" error={err}>{id => <input id={id} placeholder="Panda" value={v.name} maxLength={30} onInput={e => { up({ name: e.target.value }); setErr('') }} />}</Field>
    <Field label="Targa" hint="Facoltativa. Serve a collegare bollo, revisione e assicurazione.">{id => <input id={id} value={v.plate} maxLength={12} autocapitalize="characters" onInput={e => up({ plate: e.target.value })} />}</Field>
    <fieldset><legend>Alimentazione</legend><Chips label="Alimentazione" value={v.fuel} onChange={fuel => up({ fuel })} options={Object.entries(L.FUELS).map(([k, x]) => [k, x[0]])} /></fieldset>
    <button class="btn prim wide">{old ? 'Salva modifiche' : 'Aggiungi auto'}</button>
    {old && <Confirm class="btn danger wide" text="Elimina auto" sure="Tocca ancora: si perdono i rifornimenti" onYes={() => { c.close(); c.write([{ op: 'del', col: 'cars', id: old.id }, ...logs.map(l => ({ op: 'del', col: 'fuel', id: l.id }))], `${old.name} eliminata`, [{ op: 'set', col: 'cars', id: old.id, data: old }, ...logs.map(l => ({ op: 'set', col: 'fuel', id: l.id, data: l }))]) }} />}
  </form></Sheet>
}
function FuelSheet({ c, data }) {
  const cars = c.s.cars, [v, set] = useKeep(c.slot + '.form', () => ({ car: data?.car || (c.s.fuel.filter(f => f.by === c.uid).sort((a, b) => b.at - a.at)[0] || {}).car || cars[0]?.id, euro: '', liters: '', km: '', date: data?.date || c.today, full: true })), [err, setErr] = useState({})
  const car = cars.find(x => x.id === v.car) || cars[0], up = p => { set({ ...v, ...p }); setErr({}) }
  useEffect(() => { if (!car) c.close() }, [!car])
  if (!car) return null
  const u = L.unitOf(car), x = L.carInfo(car, c.s.fuel, c.today), n = s => { const t = String(s).trim().replace(',', '.'); return t === '' ? null : /^\d+(\.\d{1,3})?$/.test(t) ? Number(t) : NaN }
  const euro = L.parseEuro(v.euro), liters = n(v.liters), km = v.km.trim() ? (/^[\d.\s]+$/.test(v.km) ? +v.km.replace(/[.\s]/g, '') : NaN) : null
  const save = e => {
    e.preventDefault(); const bad = {}, before = x.all.find(f => f.km && f.date < v.date), after = [...x.all].reverse().find(f => f.km && f.date > v.date)
    if (!(euro > 0)) bad.euro = 'Scrivi quanto hai speso, per esempio 45,00.'
    if (liters != null && !(liters > 0 && liters < 500)) bad.liters = 'Scrivi un numero, per esempio 25,4.'
    if (km != null && !(km > 0)) bad.km = 'Scrivi solo il numero dei km.'
    else if (km && before && km <= before.km) bad.km = `L’ultima volta erano ${before.km.toLocaleString('it-IT')}.`
    else if (km && after && km >= after.km) bad.km = `Dopo, il ${L.fmtDate(after.date)}, erano ${after.km.toLocaleString('it-IT')}.`
    if (!v.date || v.date > c.today) bad.date = 'Scegli oggi o un giorno passato.'
    setErr(bad); if (Object.keys(bad).length) return
    const id = newId(); c.close()
    c.write([{ op: 'set', col: 'fuel', id, data: { car: car.id, date: v.date, euro, liters, km, full: v.full, by: c.uid, at: Date.now() } }], `${car.name}: ${L.euro(euro)} segnati`, [{ op: 'del', col: 'fuel', id }])
  }
  return <Sheet title="Rifornimento" onClose={c.close}><form onSubmit={save} noValidate>
    {cars.length > 1 && <Chips label="Auto" value={car.id} onChange={id => up({ car: id })} options={cars.map(a => [a.id, a.name])} />}
    <div class="two"><Field label="Quanto hai speso" error={err.euro}>{id => <input id={id} data-focus inputMode="decimal" placeholder="45,00" value={v.euro} onInput={e => up({ euro: e.target.value })} />}</Field>
      <Field label={u === 'l' ? 'Litri' : u} error={err.liters}>{id => <input id={id} inputMode="decimal" placeholder="Facoltativo" value={v.liters} onInput={e => up({ liters: e.target.value })} />}</Field></div>
    {euro > 0 && liters > 0 && <p class="sumup">{(euro / liters).toLocaleString('it-IT', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} € al {u === 'l' ? 'litro' : u}</p>}
    <div class="two"><Field label="Km dell’auto" error={err.km} hint={x.km ? `Ultimi: ${x.km.toLocaleString('it-IT')}` : 'Facoltativi'}>{id => <input id={id} inputMode="numeric" value={v.km} maxLength={9} onInput={e => up({ km: e.target.value })} />}</Field>
      <Field label="Giorno" error={err.date}>{id => <input id={id} type="date" max={c.today} value={v.date} onInput={e => up({ date: e.target.value })} />}</Field></div>
    <label class="sw"><input type="checkbox" checked={v.full} onChange={e => up({ full: e.target.checked })} />Ho fatto il pieno</label>
    <p class="hint">Per sapere i consumi servono {u === 'l' ? 'litri' : u} e km, da un pieno all’altro.</p>
    <button class="btn prim wide">Segna rifornimento</button></form></Sheet>
}
function CarSheet({ c, data: id }) {
  const a = c.s.cars.find(x => x.id === id)
  useEffect(() => { if (!a) c.close() }, [!a])
  if (!a) return null
  const x = L.carInfo(a, c.s.fuel, c.today), u = L.unitOf(a), dl = L.carDeadlines(a, c.s.deadlines), top = Math.max(...x.months.map(m => m.sum), 1)
  return <Sheet title={a.name} onClose={c.close} foot={<button class="btn prim" onClick={() => c.open('fuel', { car: id })}><Icon n="plus" s={18} />Rifornimento</button>}>
    <p class="hint plate">{[a.plate, (L.FUELS[a.fuel] || L.FUELS.benzina)[0], x.km && `${x.km.toLocaleString('it-IT')} km`].filter(Boolean).join(', ')}</p>
    <div class="facts"><div><strong>{L.euro(x.year)}</strong><span>carburante quest’anno</span></div><div><strong>{x.kmPer ? kml(x.kmPer, u) : '–'}</strong><span>{x.kmPer ? 'consumo medio' : 'consumo: servono due pieni con km'}</span></div>
      {x.perKm && <div><strong>{L.euro(x.perKm * 100)}</strong><span>ogni 100 km</span></div>}{x.price && <div><strong>{x.price.toLocaleString('it-IT', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} €</strong><span>ultimo prezzo al {u === 'l' ? 'litro' : u}</span></div>}</div>
    {x.last && <><h3>Spesa per mese</h3><ol class="mbars">{x.months.map(m => <li key={m.m} aria-label={`${L.fmtDate(m.m + '-01', { month: 'long' })}: ${L.euro(m.sum)}`}><b>{m.sum ? Math.round(m.sum) + ' €' : ''}</b><i style={{ height: m.sum / top * 84 + 'px' }} /><span>{L.fmtDate(m.m + '-01', { month: 'short' })}</span></li>)}</ol></>}
    {dl.length > 0 && <><h3>Prossime scadenze</h3><ul class="hist">{dl.map(d => <li key={d.id}><button class="main" onClick={() => c.open('deadline', d.id)}><span class="tx"><strong>{d.title}</strong><span>{L.whenLabel(d.due, c.today)}, {L.fmtDate(d.due)}</span></span>{d.amount != null && <b>{L.euro(d.amount)}</b>}</button></li>)}</ul></>}
    {x.all.length > 0 && <><h3>Rifornimenti</h3><ul class="hist">{x.all.slice(0, 30).map(f => <li key={f.id}><span class="tx"><strong>{L.euro(f.euro)}</strong><span>{[L.fmtDate(f.date, { day: 'numeric', month: 'short', year: 'numeric' }), f.liters && `${L.num(f.liters)} ${u}`, f.km && `${f.km.toLocaleString('it-IT')} km`, !f.full && 'non pieno', `da ${c.by(f.by)}`].filter(Boolean).join(', ')}</span></span>
      {(c.can.edit || f.by === c.uid) && <button class="ico" aria-label={`Togli rifornimento del ${L.fmtDate(f.date)}`} onClick={() => c.write([{ op: 'del', col: 'fuel', id: f.id }], 'Rifornimento tolto', [{ op: 'set', col: 'fuel', id: f.id, data: f }])}><Icon n="bin" s={19} /></button>}</li>)}</ul></>}
    {c.can.edit && <button class="btn wide" onClick={() => c.open('editCar', a)}><Icon n="edit" s={18} />Modifica auto</button>}
  </Sheet>
}

// ---------- Registro (bombola del gas…) ----------
const EntryRow = ({ c, l }) => <li><button class="main" onClick={() => c.open('entry', { log: l.id })}><Ti n={L.entryIcon(l.name, l.cat)} />
  <span class="tx"><strong>{l.name}</strong><span>{L.fmtDate(l.date, l.date.startsWith(c.today.slice(0, 4)) ? undefined : { day: 'numeric', month: 'long', year: 'numeric' })}, {l.who ? `per ${l.who}` : `da ${c.by(l.by)}`}</span>{l.note && <span>{l.note}</span>}</span>{l.price != null && <b>{L.euro(l.price)}</b>}</button></li>
// Spese mediche dell'anno divise per persona
function HealthSheet({ c, data }) {
  const now = c.today.slice(0, 4), [y, setY] = useKeep(c.slot + '.anno', data || now), h = L.healthYear(c.s, y), years = [...new Set([now, ...h.years])].sort().reverse()
  return <Sheet title="Spese mediche" onClose={c.close}>
    {years.length > 1 && <Chips label="Anno" value={y} onChange={setY} options={years.map(x => [x, x])} />}
    <div class="fig"><strong>{L.euro(h.total)}</strong><span>in tutto nel {y}</span></div>
    {h.people.map(g => <div class="who" key={g.who}><h3>{g.who || 'Senza nome'}<b>{L.euro(g.sum)}</b></h3>
      {!g.who && <p class="hint">Tocca una spesa per scrivere per chi era.</p>}
      <ul class="hist">{g.list.map(l => <li key={l.id}><button class="main" onClick={() => c.open('entry', { log: l.id })}><span class="tx"><strong>{l.name}</strong><span>{L.fmtDate(l.date)}{l.note && `, ${l.note}`}</span></span><b>{L.euro(l.price)}</b></button></li>)}</ul></div>)}
    {!h.people.length && <p class="calm">Nessuna spesa medica con il costo nel {y}.</p>}
    <p class="hint">Qui c’è tutto quello che avete segnato. Cosa si può detrarre lo dice il CAF o il commercialista: conserva scontrini e fatture.</p>
  </Sheet>
}
export const Who = ({ c, value, onChange, ro }) => <div class="whof"><Field label="Per chi">{id => <input id={id} value={value} maxLength={40} readOnly={ro} placeholder="Nome" onInput={e => onChange(e.target.value)} />}</Field>
  {!ro && <Chips label="Persone" value={L.peopleOf(c.s).find(n => L.sameWho(n, value))} onChange={onChange} options={L.peopleOf(c.s).map(n => [n, n])} />}</div>
// Una scheda sola per tutto: cosa, data, costo. Se è una cosa che si ricompra, calcola anche quanto dura.
function EntrySheet({ c, data }) {
  const log = data?.log && c.s.thinglog.find(l => l.id === data.log), start = data?.thing && c.s.things.find(t => t.id === data.thing), own = log?.thing && c.s.things.find(t => t.id === log.thing)
  const [v, set] = useKeep(c.slot + '.form', () => log ? { cat: L.kindOfEntry(own || log), name: own?.name || log.name, who: log.who || '', date: log.date, price: log.price == null ? '' : String(log.price).replace('.', ','), note: log.note || '', again: false } : { cat: data?.cat || null, name: start?.name || data?.name || '', date: data?.date || c.today, price: '', note: '', again: null, who: null })
  const [err, setErr] = useState({}), up = p => { set({ ...v, ...p }); setErr({}) }, gone = data?.log && !log
  useEffect(() => { if (gone) c.close() }, [gone])
  if (gone) return null
  const mine = !log || c.can.edit || log.by === c.uid, name = v.name.trim()
  const match = !log && c.s.things.find(t => L.sameItem(t.name, name)), known = L.THINGS.find(t => L.sameItem(t[0], name)), again = v.again ?? (!!known || /crocchett|antiparass/i.test(name)), cat = match ? L.kindOfEntry(match) : log ? v.cat : L.autoKind(name, data)
  const last = match && L.thingInfo(match, c.s.thinglog, c.today).all.find(l => l.price != null)
  const who = v.who ?? (match && L.thingInfo(match, c.s.thinglog, c.today).all.find(l => l.who)?.who) ?? c.me.name
  // Mentre si scrive, propone solo le cose già nel registro che si ripetono: così restano unite
  const typed = name.toLowerCase(), ideas = log || match || typed.length < 2 ? [] : c.s.things.filter(t => t.name.toLowerCase().includes(typed)).map(t => t.name).slice(0, 4)
  const save = e => {
    e.preventDefault(); const price = L.parseEuro(v.price), bad = {}
    if (!name) bad.name = 'Scrivi che cos’è.'
    if (!v.date || v.date > c.today) bad.date = 'Scegli oggi o un giorno passato.'
    if (Number.isNaN(price)) bad.price = 'Scrivi così: 32,50'
    const tid = match?.id || (again && c.can.edit && !log ? newId() : null), per = cat === 'salute' ? who.trim() : ''
    const same = tid && c.s.thinglog.find(l => l.thing === tid && l.date === v.date && (cat !== 'salute' || L.sameWho(l.who, per))), key = `${tid}_${v.date}`
    const id = log ? log.id : same ? same.id : tid && !c.s.thinglog.some(l => l.id === key) ? key : newId(), old = c.s.thinglog.find(l => l.id === id)
    if (!log && old && old.by !== c.uid && !c.can.edit) bad.date = `L’ha già segnata ${c.name(old.by)}.`
    setErr(bad); if (Object.keys(bad).length) return
    const entry = { thing: log ? log.thing || null : tid, cat, name, who: per, date: v.date, price, note: v.note.trim(), by: log?.by || old?.by || c.uid, at: old?.at || Date.now() }, ops = [{ op: 'set', col: 'thinglog', id, data: entry }]
    if (tid && !match) ops.unshift({ op: 'set', col: 'things', id: tid, data: { name, cat, icon: known?.[1] || L.entryIcon(name, cat), at: Date.now() } })
    const undo = ops.map(o => o.col === 'thinglog' && old ? { ...o, data: old } : { op: 'del', col: o.col, id: o.id })
    c.close(); c.write(ops, log ? 'Spesa aggiornata' : `${name}${price ? `, ${L.euro(price)}` : ''}: segnata`, undo)
  }
  return <Sheet title={log ? (mine ? 'Modifica spesa' : log.name) : 'Segna una spesa'} onClose={c.close}><form onSubmit={save} noValidate>
    <Field label="Cosa" error={err.name}>{id => <input id={id} placeholder="Cinema, idraulico, regalo" value={v.name} maxLength={50} readOnly={!mine || !!own} onInput={e => up({ name: e.target.value })} />}</Field>
    {!start && ideas.length > 0 && <Chips label="Già segnate" value={v.name} onChange={n => up({ name: n })} options={ideas.map(n => [n, n])} />}
    {cat === 'salute' && <Who c={c} value={who} ro={!mine} onChange={who => up({ who })} />}
    <div class="two"><Field label="Data" error={err.date}>{id => <input id={id} type="date" max={c.today} value={v.date} readOnly={!mine} onInput={e => up({ date: e.target.value })} />}</Field>
      <Field label="Costo in euro" error={err.price} hint={last ? `L’ultima volta ${L.euro(last.price)}` : ''}>{id => <input id={id} data-focus={start || data?.name ? true : undefined} inputMode="decimal" placeholder="Facoltativo" value={v.price} readOnly={!mine} onInput={e => up({ price: e.target.value })} />}</Field></div>
    <Field label="Nota">{id => <input id={id} placeholder="Negozio, garanzia, chi è venuto" value={v.note} maxLength={200} readOnly={!mine} onInput={e => up({ note: e.target.value })} />}</Field>
    {!log && !match && c.can.edit && <label class="sw"><input type="checkbox" checked={again} onChange={e => up({ again: e.target.checked })} /><span>Si ripete ogni tanto<small class="hint">L’app calcola ogni quanto e ti avvisa.</small></span></label>}
    {mine && <button class="btn prim wide">{log ? 'Salva modifiche' : 'Segna'}</button>}
    {own && <button type="button" class="btn wide" onClick={() => c.open('thing', own.id)}>Vedi tutte le volte</button>}
    {log && mine && <Confirm class="btn danger wide" text="Elimina" sure="Tocca ancora per eliminare" onYes={() => { c.close(); c.write([{ op: 'del', col: 'thinglog', id: log.id }], `${log.name} eliminata`, [{ op: 'set', col: 'thinglog', id: log.id, data: log }]) }} />}
  </form></Sheet>
}
function ThingSheet({ c, data: id }) {
  const t = c.s.things.find(x => x.id === id), [v, set] = useKeep(c.slot + '.volta', { date: c.today, price: '' }), [err, setErr] = useState({})
  useEffect(() => { if (!t) c.close() }, [!t])
  if (!t) return null
  const x = L.thingInfo(t, c.s.thinglog, c.today), med = L.kindOfEntry(t) === 'salute', who = v.who ?? x.all.find(l => l.who)?.who ?? c.me.name, dup = x.all.find(l => l.date === v.date && (!med || L.sameWho(l.who, who)))
  const save = e => {
    e.preventDefault()
    const price = L.parseEuro(v.price), bad = {}
    if (!v.date || v.date > c.today) bad.date = 'Scegli oggi o un giorno passato.'
    if (Number.isNaN(price)) bad.price = 'Scrivi così: 32,50'
    if (dup && dup.by !== c.uid && !c.can.edit) bad.date = `L’ha già segnata ${c.name(dup.by)}.`
    setErr(bad); if (Object.keys(bad).length) return
    const k0 = `${id}_${v.date}`, k = dup?.id || (c.s.thinglog.some(l => l.id === k0) ? newId() : k0)
    c.write([{ op: 'set', col: 'thinglog', id: k, data: { ...(dup ? (({ id: _, ...o }) => o)(dup) : {}), thing: id, who: med ? who.trim() : '', date: v.date, price: price ?? dup?.price ?? null, by: dup?.by || c.uid, at: Date.now() } }], dup ? 'Aggiornata' : `Segnata il ${L.fmtDate(v.date)}`, [dup ? { op: 'set', col: 'thinglog', id: k, data: dup } : { op: 'del', col: 'thinglog', id: k }])
    set({ date: c.today, price: '' })
  }
  return <Sheet title={t.name} onClose={c.close}>
    <div class="facts"><div><strong>{x.avg ? `${x.avg} giorni` : '–'}</strong><span>{x.avg ? (L.isService(t) ? 'ogni quanto, in media' : 'durata media') : 'ogni quanto: servono due date'}</span></div><div><strong>{x.count}</strong><span>quest’anno{x.spent ? `, ${L.euro(x.spent)}` : ''}</span></div></div>
    {x.next && <p class="hint">{x.guess}.</p>}
    <form onSubmit={save} noValidate class="markit">{med && <Who c={c} value={who} onChange={who => set({ ...v, who })} />}<div class="two"><Field label="Data" error={err.date}>{f => <input id={f} type="date" max={c.today} value={v.date} onInput={e => set({ ...v, date: e.target.value })} />}</Field>
      <Field label="Prezzo" error={err.price}>{f => <input id={f} inputMode="decimal" placeholder="Facoltativo" value={v.price} onInput={e => set({ ...v, price: e.target.value })} />}</Field></div>
      <button class="btn prim wide">{dup ? 'Aggiorna quel giorno' : 'Segna'}</button></form>
    {x.all.length > 0 && <><h3>Le volte precedenti</h3><ul class="hist">{x.all.slice(0, 24).map((l, i) => <li key={l.id}><span class="tx"><strong>{L.fmtDate(l.date, { day: 'numeric', month: 'long', year: 'numeric' })}</strong><span>{[l.price != null && L.euro(l.price), x.all[i + 1] && x.all[i + 1].date !== l.date && `dopo ${L.daysBetween(x.all[i + 1].date, l.date)} giorni`, l.who ? `per ${l.who}` : `da ${c.by(l.by)}`].filter(Boolean).join(', ')}</span></span>
      {(c.can.edit || l.by === c.uid) && <button class="ico" aria-label={`Togli ${L.fmtDate(l.date)}`} onClick={() => c.write([{ op: 'del', col: 'thinglog', id: l.id }], 'Data tolta', [{ op: 'set', col: 'thinglog', id: l.id, data: l }])}><Icon n="bin" s={19} /></button>}</li>)}</ul></>}
    {c.can.edit && <Confirm class="btn danger wide" text="Togli dai costi" sure="Tocca ancora: si perdono le date" onYes={() => { c.close(); c.write([{ op: 'del', col: 'things', id }, ...x.all.map(l => ({ op: 'del', col: 'thinglog', id: l.id }))], `${t.name} tolta dai costi`, [{ op: 'set', col: 'things', id, data: t }, ...x.all.map(l => ({ op: 'set', col: 'thinglog', id: l.id, data: l }))]) }} />}
  </Sheet>
}

function DeadlineSheet({ c, data: id }) {
  const d = c.s.deadlines.find(x => x.id === id)
  useEffect(() => { if (!d) c.close() }, [!d])
  if (!d) return null
  const t = L.typeOf(d), pay = d.amount != null || t.g === 'bollette', mine = d.acks?.[c.uid]
  const done = () => { const ops = L.completeOps(d, c.uid); c.close(); c.write(ops, ops[1] ? `Fatta. La prossima è il ${L.fmtDate(ops[1].data.due, { day: 'numeric', month: 'long', year: 'numeric' })}` : 'Segnata come fatta', L.undoOps(ops)) }
  return <Sheet title={d.title} onClose={c.close} foot={<>
    {!d.done && !mine && <button class="btn" onClick={() => c.write([{ op: 'patch', col: 'deadlines', id, data: { ['acks.' + c.uid]: Date.now() } }], 'Lettura confermata')}>Ho letto</button>}
    {c.can.edit && !d.done && <button class="btn prim" onClick={done}><Icon n="check" s={18} />{pay ? 'Segna pagata' : 'Segna fatta'}</button>}
    {c.can.edit && d.done && <button class="btn" onClick={() => { c.close(); c.write([{ op: 'patch', col: 'deadlines', id, data: { done: null, doneBy: null } }], 'Di nuovo tra le scadenze aperte') }}>Riapri</button>}
  </>}>
    <div class="fig">{d.amount != null && <strong>{L.euro(d.amount)}</strong>}<span class={!d.done && d.due < c.today ? 'late' : ''}>{d.done ? `Fatta da ${c.by(d.doneBy)}` : L.whenLabel(d.due, c.today)}</span></div>
    <dl><dt>Tipo</dt><dd>{t.label}</dd><dt>Scadenza</dt><dd>{L.fmtDate(d.due, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</dd>
      <dt>Ripetizione</dt><dd>{L.REPEATS[d.repeat || 0]}</dd><dt>Avviso</dt><dd>{d.remind ? `${d.remind} giorni prima` : 'Il giorno stesso'}</dd>
      {d.ref && <><dt>Riferimento</dt><dd>{d.ref}</dd></>}{d.note && <><dt>Nota</dt><dd>{d.note}</dd></>}</dl>
    <h3>Chi ha letto</h3>
    <ul class="read">{c.s.members.map(m => { const a = d.acks?.[m.id]; return <li key={m.id} class={a ? 'yes' : ''}><Avatar m={m} /><span>{c.name(m.id)}</span><span>{a ? new Date(a).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Non ancora'}</span></li> })}</ul>
    {c.can.edit && <div class="two"><button class="btn" onClick={() => c.open('editDeadline', d)}><Icon n="edit" s={18} />Modifica</button>
      <Confirm text="Elimina" sure="Tocca ancora per eliminare" onYes={() => { c.close(); c.write([{ op: 'del', col: 'deadlines', id }], `${d.title} eliminata`, [{ op: 'set', col: 'deadlines', id, data: d }]) }} /></div>}
  </Sheet>
}
function EditDeadline({ c, data }) {
  // `data`: una scadenza da modificare, oppure { name } scritto nella ricerca
  const old = data?.id ? data : null, name = data?.name, kind = name && (Object.keys(L.TYPES).find(k => L.found(L.TYPES[k].label, name)) || 'promemoria')
  const [v, set] = useKeep(c.slot + '.form', () => old ? { ...old, amount: old.amount == null ? '' : String(old.amount).replace('.', ',') } : { type: kind || 'luce', title: name || 'Luce', due: '', amount: '', repeat: kind ? L.TYPES[kind].repeat : 2, remind: kind && kind !== 'promemoria' ? L.TYPES[kind].remind : 7, ref: '', note: '' })
  const [err, setErr] = useState({}), [touched, setTouched] = useState(!!data)
  const up = p => set({ ...v, ...p }), t = L.TYPES[v.type]
  const pick = type => { const n = L.TYPES[type]; up(touched ? { type } : { type, title: n.label, repeat: n.repeat, remind: n.remind }) }
  const save = e => {
    e.preventDefault()
    const amount = L.parseEuro(v.amount), bad = {}
    if (!v.title.trim()) bad.title = 'Scrivi un nome.'
    if (!v.due) bad.due = 'Scegli la data di scadenza.'
    if (Number.isNaN(amount)) bad.amount = 'Scrivi l’importo così: 84,30'
    setErr(bad); if (Object.keys(bad).length) return
    const base = { type: v.type, title: v.title.trim(), due: v.due, amount, repeat: +v.repeat, remind: +v.remind, ref: v.ref.trim(), note: v.note.trim() }
    if (old) c.write([{ op: 'patch', col: 'deadlines', id: old.id, data: { ...base, ...(old.due !== v.due ? { day: +v.due.slice(8), acks: {} } : {}) } }], 'Scadenza aggiornata')
    else c.write([{ op: 'set', col: 'deadlines', id: newId(), data: { ...base, done: null, acks: { [c.uid]: Date.now() }, createdAt: Date.now() } }], `${base.title} aggiunta`)
    c.close()
  }
  return <Sheet title={old ? 'Modifica scadenza' : 'Nuova scadenza'} onClose={c.close}><form onSubmit={save} noValidate>
    <Field label="Tipo" hint={t.hint}>{id => <select id={id} value={v.type} onChange={e => pick(e.target.value)}>{Object.entries(L.GROUPS).map(([g, gl]) => <optgroup label={gl} key={g}>{Object.entries(L.TYPES).filter(([, x]) => x.g === g).map(([k, x]) => <option value={k} key={k}>{x.label}</option>)}</optgroup>)}</select>}</Field>
    <Field label="Nome" error={err.title}>{id => <input id={id} value={v.title} maxLength={80} onInput={e => { setTouched(true); up({ title: e.target.value }) }} />}</Field>
    <div class="two"><Field label="Scade il" error={err.due}>{id => <input id={id} type="date" value={v.due} onInput={e => up({ due: e.target.value })} />}</Field>
      <Field label="Importo in euro" error={err.amount}>{id => <input id={id} inputMode="decimal" placeholder="Facoltativo" value={v.amount} onInput={e => up({ amount: e.target.value })} />}</Field></div>
    <div class="two"><Field label="Si ripete">{id => <select id={id} value={String(v.repeat)} onChange={e => up({ repeat: e.target.value })}>{Object.entries(L.REPEATS).map(([k, x]) => <option value={k} key={k}>{x}</option>)}</select>}</Field>
      <Field label="Avvisa prima di">{id => <select id={id} value={String(v.remind)} onChange={e => up({ remind: e.target.value })}>{[0, 1, 3, 5, 7, 10, 15, 20, 30, 60, 90].map(n => <option value={String(n)} key={n}>{n === 0 ? 'Il giorno stesso' : n === 1 ? '1 giorno' : n + ' giorni'}</option>)}</select>}</Field></div>
    <Field label={t.g === 'auto' ? 'Auto e targa' : 'Riferimento'} hint={t.g === 'bollette' ? 'Per esempio il codice cliente.' : ''}>{id => <input id={id} value={v.ref} maxLength={120} onInput={e => up({ ref: e.target.value })} />}</Field>
    <Field label="Nota">{id => <textarea id={id} rows={2} value={v.note} maxLength={500} onInput={e => up({ note: e.target.value })} />}</Field>
    <button class="btn prim wide">{old ? 'Salva modifiche' : 'Aggiungi scadenza'}</button>
  </form></Sheet>
}

// ---------- Medicine ----------
export function buyMed(c, m) {
  const { s } = c
  const old = s.shopping.find(i => L.sameItem(i.name, m.name))
  if (old?.status === 'manca' || old?.status === 'carrello') return c.say(`${m.name} è già nella lista della spesa.`)
  const id = old?.id || newId()
  c.write([{ op: 'set', col: 'shopping', id, data: { name: m.name, qty: '', cat: 'Farmacia', note: '', status: 'manca', by: c.uid, at: Date.now(), ...(old?.buys ? { buys: old.buys } : {}) } }], `${m.name}: nella spesa, in Farmacia`, [old ? { op: 'set', col: 'shopping', id, data: old } : { op: 'del', col: 'shopping', id }])
}
export const inList = (c, m) => c.s.shopping.some(i => i.status !== 'dispensa' && L.sameItem(i.name, m.name))
const daysText = m => !m.days?.length || m.days.length === 7 ? 'ogni giorno' : [1, 2, 3, 4, 5, 6, 0].filter(d => m.days.includes(d)).map(d => L.DAYS[d].toLowerCase()).join(', ')
function Medicine({ c }) {
  const { s, today } = c, doses = L.dosesFor(s.meds, s.medlog, today), [q, setQ] = useKeep(c.slot + '.cerca', ''), f = q.trim().toLowerCase()
  const found = s.meds.filter(m => !f || `${m.name} ${m.who || ''} ${m.note || ''}`.toLowerCase().includes(f))
  // Dopo due lettere: le medicine inserite da voi (promemoria, farmaci inseriti, cose messe nella spesa in Farmacia)
  const hints = c.can.edit && f.length > 1 ? [...new Map([...s.meds, ...L.usualMedsOf(s.family), ...s.shopping.filter(i => i.cat === 'Farmacia')].filter(i => L.found(i.name, f)).map(i => [i.name.toLowerCase(), { name: i.name }])).values()].sort((a, b) => L.byStart(f)(a, b) || a.name.localeCompare(b.name)).slice(0, 12) : []
  const week = [...Array(7)].map((_, i) => L.addDays(today, i - 6))
  return <>
    <Head c={c} k="medicine" title="Promemoria farmaci" sub={!doses.length ? 'Oggi niente da prendere' : `Oggi ${doses.filter(x => x.log).length} di ${doses.length} prese`} />
    <div class="over">
    {<div class="quick"><input type="search" placeholder="Cerca medicina" aria-label="Cerca una medicina" value={q} maxLength={60} onInput={e => setQ(e.target.value)} />{c.can.edit && <button class="btn prim" onClick={() => { c.open('editMed', f && !s.meds.some(m => L.sameItem(m.name, f)) ? { name: q.trim().replace(/^./, x => x.toUpperCase()) } : undefined); setQ('') }}><Icon n="plus" s={20} />Aggiungi</button>}</div>}
    {hints.length > 0 && <div class="again"><div class="chips scroll">{hints.map(m => <button key={m.name} disabled={inList(c, m)} aria-label={`${m.name}: metti nella spesa, in Farmacia`} onClick={() => { buyMed(c, m); setFold('farmacia', true); setQ('') }}><Icon n={inList(c, m) ? 'check' : 'plus'} s={16} />{m.name}</button>)}</div></div>}
    {c.can.edit && !f && <FilaBtn c={c} k="medicine" />}
    {c.notice?.()}
    {/* Le tabelle ci sono sempre, anche vuote: così la pagina è uguale su tutti i telefoni */}
    {!f && <Fold class="tint" id="dosi" stay head={<><Icon n="clock" />Oggi{doses.length > 0 && <span>{doses.filter(x => x.log).length} di {doses.length}</span>}</>}>{doses.length ? <Doses c={c} doses={doses} /> : <p class="calm">{s.meds.length ? 'Nessuna medicina prevista per oggi.' : c.can.edit ? 'Non c’è ancora nessuna medicina. Tocca “Aggiungi” e metti nome, dose e orari come indicati dal medico: il telefono suona all’ora giusta.' : 'Quando qualcuno aggiunge una medicina, la vedi qui.'}</p>}</Fold>}
    {!f && <PiuUsati c={c} />}
      <Fold class="tint" id="medicine" force={!!f} head={<><Icon n="pill" />{f ? 'Promemoria trovati' : 'Promemoria'}<span>{found.length}</span></>}>{!found.length && <p class="calm">{f ? 'Nessun promemoria con questo nome.' : 'Ancora nessun promemoria.'}</p>}<ul class="meds">{found.map(m => {
        const ended = m.to && m.to < today, st = L.stockInfo(m, s.medlog, today)
        return <li key={m.id} class={m.paused || ended ? 'off' : ''}>
          <div class="mh"><span class="tx"><strong>{m.name}</strong><span>{[m.who, m.dose].filter(Boolean).join(', ')}</span></span>{c.can.edit && <button class="ico" aria-label={`Modifica ${m.name}`} onClick={() => c.open('editMed', m)}><Icon n="edit" /></button>}</div>
          <p>{m.paused ? 'In pausa. ' : ended ? `Terminata il ${L.fmtDate(m.to)}. ` : ''}Alle {m.times.join(' e ')}, {daysText(m)}{m.to && !ended ? `, fino al ${L.fmtDate(m.to)}` : ''}.{m.note ? ` ${m.note}.` : ''}</p>
          {doses.some(x => x.med.id === m.id) && <div class="prese">{doses.filter(x => x.med.id === m.id).map(x => <button key={x.id} aria-pressed={!!x.log} class={!x.log && x.time < c.hm ? 'tardi' : ''} aria-label={`${m.name} delle ${x.time}: ${x.log ? 'presa' : 'segna come presa'}`} onClick={() => toggleDose(c, x)}><i><Icon n="check" s={17} /></i><span>{x.log ? 'Già presa' : 'Presa'}<small>ore {x.time}</small></span></button>)}</div>}
          <div class="mw"><ol aria-label="Ultimi 7 giorni">{week.map(d => {
            const x = L.dosesFor([m], s.medlog, d), k = x.filter(y => y.log).length
            return <li key={d} aria-label={`${L.fmtDate(d)}: ${x.length ? `${k} su ${x.length}` : 'non prevista'}`}><i style={{ '--p': x.length ? k / x.length : 0 }} class={x.length ? '' : 'no'} /><span>{L.DAYS[L.toDate(d).getDay()][0]}</span></li>
          })}</ol></div>
          {st && <div class={'stock' + (st.isLow ? ' low' : '')}><Icon n="box" s={20} /><span>{st.text}</span></div>}
          {c.can.edit && <div class="mb">{st && <button class="btn" onClick={() => c.open('refill', m.id)}><Icon n="plus" s={18} />Ricarica</button>}<button class="btn" disabled={inList(c, m)} onClick={() => buyMed(c, m)}><Icon n={inList(c, m) ? 'check' : 'cart'} s={18} />{inList(c, m) ? 'In lista' : 'Da Comprare'}</button></div>}
        </li>
      })}</ul></Fold>
    </div>
  </>
}
function EditMed({ c, data }) {
  const old = data?.id ? data : null // senza id è solo il nome scelto dalla lista medicine
  const left0 = L.hasStock(old) ? L.num(Math.max(0, old.left)) : ''
  const [v, set] = useKeep(c.slot + '.form', () => old ? { ...old, days: old.days || [], notify: old.notify || [], leftS: left0, perS: L.num(old.per || 1), low: old.low ?? 5 } : { name: data?.name || '', dose: '', who: c.me.name, times: ['08:00'], days: [], from: c.today, to: '', notify: [], note: '', paused: false, leftS: '', perS: '1', low: 5 })
  const [err, setErr] = useState({}), up = p => set({ ...v, ...p })
  // Il reparto sta nei farmaci inseriti, non nella medicina: si legge e si scrive lì
  const usate = L.usualMedsOf(c.s.family), [rep, setRep] = useState(() => usate.find(u => L.sameItem(u.name, v.name))?.cat || L.SENZA), [nuovoRep, setNuovoRep] = useState('')
  const save = e => {
    e.preventDefault()
    const times = [...new Set(v.times.filter(Boolean))].sort(), bad = {}
    if (!v.name.trim()) bad.name = 'Scrivi il nome della medicina.'
    if (!times.length) bad.times = 'Aggiungi almeno un orario.'
    const left = qty(v.leftS), per = qty(v.perS)
    if (Number.isNaN(left)) bad.left = 'Scrivi un numero, per esempio 28.'
    if (!(per > 0 && per <= 10)) bad.per = 'Da 0,25 a 10.'
    if (v.to && v.from && v.to < v.from) bad.to = 'La fine viene prima dell’inizio.'
    if (rep === NUOVO && !nuovoRep.trim()) bad.rep = 'Scrivi il nome del reparto.'
    setErr(bad); if (Object.keys(bad).length) return
    const { id: _, leftS, perS, left: __, ...rest } = v
    const data = { ...rest, name: v.name.trim(), dose: v.dose.trim(), who: v.who.trim(), note: v.note.trim().replace(/\.$/, ''), times, per, low: +v.low }
    // La scorta si riscrive solo se cambiata qui: intanto qualcuno può aver confermato una dose
    if (!old || leftS !== left0) data.left = left
    // Una medicina nuova resta nei farmaci inseriti, nel suo reparto, insieme alle altre
    const cat = rep === NUOVO ? nuovoRep.trim().replace(/^./, x => x.toUpperCase()) : rep, gia = usate.find(u => L.sameItem(u.name, data.name)), nuova = !gia, cambia = nuova || gia.cat !== cat
    const lista = nuova ? [...usate, { name: data.name, cat }] : usate.map(u => u === gia ? { ...u, cat } : u)
    c.write([{ op: old ? 'patch' : 'set', col: 'meds', id: old?.id || newId(), data }, ...(cambia ? [{ op: 'patch', col: 'family', data: { usualMeds: lista.map(x => ({ ...x, mine: true })) } }] : [])],
      old ? 'Medicina aggiornata' : `${data.name} aggiunta${nuova ? ' ai farmaci inseriti' : ''}`, cambia ? [{ op: 'patch', col: 'family', data: { usualMeds: c.s.family.usualMeds || null } }] : undefined)
    c.close()
  }
  return <Sheet title={old ? 'Modifica medicina' : 'Nuova medicina'} onClose={c.close}><form onSubmit={save} noValidate>
    <Field label="Nome" error={err.name}>{id => <input id={id} value={v.name} maxLength={80} onInput={e => up({ name: e.target.value })} />}</Field>
    <Field label="Reparto">{id => <select id={id} value={rep} onChange={e => setRep(e.target.value)}>{L.repartiMedOf(usate).map(x => <option key={x}>{x}</option>)}<option value={NUOVO}>+ Nuovo reparto…</option></select>}</Field>
    {rep === NUOVO && <Field label="Nome del reparto nuovo" error={err.rep}>{id => <input id={id} data-focus value={nuovoRep} maxLength={30} placeholder="Per esempio: Pressione" onInput={e => setNuovoRep(e.target.value)} />}</Field>}
    <div class="two"><Field label="Dose">{id => <input id={id} placeholder="Come da ricetta" value={v.dose} maxLength={60} onInput={e => up({ dose: e.target.value })} />}</Field>
      <Field label="Chi la prende">{id => <input id={id} value={v.who} maxLength={40} onInput={e => up({ who: e.target.value })} />}</Field></div>
    <fieldset><legend>Orari</legend><div class="times">{v.times.map((t, i) => <span key={i}><input type="time" aria-label={`Orario ${i + 1}`} value={t} onInput={e => up({ times: v.times.map((x, j) => j === i ? e.target.value : x) })} />{v.times.length > 1 && <button type="button" class="ico" aria-label={`Togli orario ${i + 1}`} onClick={() => up({ times: v.times.filter((_, j) => j !== i) })}><Icon n="x" s={18} /></button>}</span>)}
      {v.times.length < 8 && <button type="button" class="btn" onClick={() => up({ times: [...v.times, '20:00'] })}><Icon n="plus" s={18} />Orario</button>}</div>{err.times && <p class="err" role="alert">{err.times}</p>}</fieldset>
    <fieldset class="wk"><legend>Giorni</legend><Chips multi label="Giorni" value={v.days} onChange={days => up({ days })} options={[1, 2, 3, 4, 5, 6, 0].map(d => [d, L.DAYS[d]])} /><p class="hint">Nessuno selezionato vuol dire ogni giorno.</p></fieldset>
    <div class="two"><Field label="Dal">{id => <input id={id} type="date" value={v.from} onInput={e => up({ from: e.target.value })} />}</Field><Field label="Al (facoltativo)" error={err.to}>{id => <input id={id} type="date" value={v.to} onInput={e => up({ to: e.target.value })} />}</Field></div>
    <fieldset><legend>Chi riceve il promemoria</legend><Chips multi label="Chi riceve il promemoria" value={v.notify} onChange={notify => up({ notify })} options={c.s.members.map(m => [m.id, m.name])} /><p class="hint">Nessuno selezionato vuol dire tutti.</p></fieldset>
    <fieldset class="sbox"><legend>Scorta</legend><div class="two"><Field label="Quante ne hai" error={err.left}>{id => <input id={id} inputMode="decimal" placeholder="Facoltativo" value={v.leftS} maxLength={6} onInput={e => up({ leftS: e.target.value })} />}</Field>
      <Field label="Quante per volta" error={err.per}>{id => <input id={id} inputMode="decimal" value={v.perS} maxLength={4} onInput={e => up({ perS: e.target.value })} />}</Field></div>
      {v.leftS.trim() && <Field label="Avvisa quando bastano per">{id => <select id={id} value={String(v.low)} onChange={e => up({ low: e.target.value })}>{[2, 3, 5, 7, 10, 14].map(n => <option value={String(n)} key={n}>{n} giorni</option>)}</select>}</Field>}
      <p class="hint">Lascia vuoto per gocce o sciroppi. A ogni “Presa” il numero scende da solo.</p></fieldset>
    <Field label="Nota">{id => <input id={id} placeholder="Per esempio: dopo i pasti" value={v.note} maxLength={200} onInput={e => up({ note: e.target.value })} />}</Field>
    <label class="sw"><input type="checkbox" checked={!!v.paused} onChange={e => up({ paused: e.target.checked })} />In pausa, senza promemoria</label>
    <button class="btn prim wide">{old ? 'Salva modifiche' : 'Aggiungi medicina'}</button>
    {old && <Confirm class="btn danger wide" text="Elimina medicina" sure="Tocca ancora per eliminare" onYes={() => { c.close(); c.write([{ op: 'del', col: 'meds', id: old.id }], `${old.name} eliminata`, [{ op: 'set', col: 'meds', id: old.id, data: old }]) }} />}
  </form></Sheet>
}

const qty = s => { const t = String(s ?? '').trim().replace(',', '.'); return t === '' ? null : /^\d+(\.\d{1,2})?$/.test(t) ? Number(t) : NaN }
function RefillSheet({ c, data: id }) {
  const m = c.s.meds.find(x => x.id === id), [v, set] = useKeep(c.slot + '.form', ''), [err, setErr] = useState('')
  useEffect(() => { if (!m) c.close() }, [!m])
  if (!m) return null
  const st = L.stockInfo(m, c.s.medlog, c.today), n = qty(v)
  const save = e => {
    e.preventDefault()
    if (!(n > 0)) return setErr('Scrivi quante ne hai aggiunte, per esempio 28.')
    c.write([m.left < 0 ? { op: 'patch', col: 'meds', id, data: { left: n } } : { op: 'inc', col: 'meds', id, field: 'left', by: n }], `${m.name}: ora ne hai ${L.num(st.left + n)}`, [{ op: 'inc', col: 'meds', id, field: 'left', by: -n }]); c.close()
  }
  return <Sheet title="Ricarica scorta" onClose={c.close}><form onSubmit={save}>
    <p>{m.name}: {st.left ? `ora ne hai ${L.num(st.left)}` : 'finita'}.</p>
    <Field label="Quante ne aggiungi" error={err}>{f => <input id={f} data-focus inputMode="decimal" value={v} maxLength={6} onInput={e => { set(e.target.value); setErr('') }} />}</Field>
    <Chips label="Quantità comuni" value={v} onChange={set} options={['10', '14', '20', '28', '30', '60'].map(x => [x, '+' + x])} />
    {n > 0 && <p class="sumup">Totale <strong>{L.num(st.left + n)}</strong></p>}
    <button class="btn prim wide">Aggiungi alla scorta</button></form></Sheet>
}

// ---------- Spesa ----------
// Una tabella per tipo di negozio, con sotto il suo carrello: ognuno si chiude con il suo scontrino
const SHOPS = [['farmacia', 'pill', 'Farmacia', 'Niente da prendere in farmacia.'], ['negozio', 'store', 'Alimentari', 'Niente da comprare al supermercato.'], ['altri', 'tool', 'Acquisti vari', 'Qui va tutto quello che non si trova al supermercato.']]
function Spesa({ c }) {
  const { s, uid } = c, [text, setText] = useKeep(c.slot + '.spesa', ''), ref = useRef()
  const miss = s.shopping.filter(i => i.status === 'manca'), cart = s.shopping.filter(i => i.status === 'carrello')
  const old = s.shopping.filter(i => i.status === 'dispensa').sort((a, b) => b.at - a.at)
  const f = text.trim().toLowerCase(), busy = n => s.shopping.some(i => i.status !== 'dispensa' && L.sameItem(i.name, n))
  // Mentre si scrive: suggerimenti da quello già comprato e dalla lista prodotti inseriti
  const again = f.length < 2 ? [] : [...old, ...L.usualOf(s.family).filter(u => !old.some(i => L.sameItem(i.name, u.name)))].filter(i => L.found(i.name, f) && !busy(i.name)).sort(L.byStart(f)).slice(0, 12)
  const total = miss.length + cart.length
  const fresh = s.shopper && Date.now() - s.shopper.at < 6 * 36e5 ? s.shopper : null
  const patch = (i, data, msg) => c.write([{ op: 'patch', col: 'shopping', id: i.id, data }], msg)
  const add = e => {
    e.preventDefault()
    // A campo vuoto il pulsante apre la scheda di un prodotto nuovo
    if (!text.trim()) return c.open('newItem')
    // Una cosa sola che non c'è né nella lista prodotti inseriti né nella spesa: si apre la scheda col nome già scritto, e salvandola entra nella lista
    const parti = L.splitItems(text)
    if (parti.length === 1) { const { name, qty } = L.parseItem(parti[0]); if (name && !L.usualOf(s.family).some(u => L.sameItem(u.name, name)) && !s.shopping.some(i => L.sameItem(i.name, name))) { setText(''); return c.open('newItem', { name: name.replace(/^./, x => x.toUpperCase()), qty: qty || '' }) } }
    const ops = [], dup = [], now = Date.now(), seen = []
    for (const raw of L.splitItems(text)) {
      const { name, qty } = L.parseItem(raw), ex = s.shopping.find(i => L.sameItem(i.name, name))
      if (seen.some(n => L.sameItem(n, name))) continue
      seen.push(name)
      if (ex?.status === 'manca' && !qty) dup.push(ex.name)
      else if (ex) ops.push({ op: 'patch', col: 'shopping', id: ex.id, data: { status: 'manca', by: uid, at: now, qty: qty || '' } })
      else ops.push({ op: 'set', col: 'shopping', id: newId(), data: { name: name.slice(0, 80), qty: qty.slice(0, 20), cat: L.guessCat(name), note: '', status: 'manca', by: uid, at: now } })
    }
    if (ops.length) { c.write(ops); for (const o of ops) setFold(L.shopFold((o.data.cat || s.shopping.find(i => i.id === o.id)?.cat)), true) }
    if (dup.length) c.say(`Già in lista: ${dup.join(', ')}`)
    setText(''); ref.current.focus()
  }
  const tick = i => patch(i, { status: i.status === 'manca' ? 'carrello' : 'manca', at: Date.now(), ...(i.status === 'manca' ? { took: uid } : {}) })
  const Row = i => <li key={i.id} class={(i.status === 'carrello' ? 'in' : '') + (i.cat === 'Farmacia' ? ' ph' : '')}>
    <button class="tick" role="checkbox" aria-checked={i.status === 'carrello'} aria-label={`${i.name} nel carrello`} onClick={() => tick(i)}><Icon n="check" /></button>
    <button class="main" onClick={() => c.can.edit ? c.open('item', i.id) : tick(i)}><span class="tx"><strong>{i.name}</strong>{i.status === 'carrello' ? <span>Preso da {c.by(i.took || i.by)}</span> : <><span>{i.cat === 'Farmacia' || L.ELSEWHERE.includes(i.cat) ? `Aggiunto da ${c.by(i.by)}` : i.cat}</span>{i.note && <span class="nt">{i.note}</span>}</>}</span>{i.qty && <b>{i.qty}</b>}</button></li>
  return <>
    <Head c={c} k="spesa" title="Lista della spesa" sub={!total ? 'Lista vuota' : `${!fresh ? 'Nel carrello' : fresh.by === uid ? 'Stai facendo la spesa:' : `${c.name(fresh.by)} fa la spesa:`} ${cart.length} di ${total}`}>
      {total > 0 && <div class="bar"><i style={{ width: `${cart.length / total * 100}%` }} /></div>}
      {fresh?.by === uid ? <button class="add" onClick={() => c.write([{ op: 'set', col: 'shopper', data: null }])}><Icon n="x" s={20} />Smetti</button>
        : !fresh && total > 0 && <button class="add" aria-label="Vado io a fare la spesa" onClick={() => c.write([{ op: 'set', col: 'shopper', data: { by: uid, at: Date.now() } }], 'Gli altri vedono che stai andando tu')}><Icon n="bag" s={20} />Vado io</button>}
    </Head>
    <div class="over">
    {c.can.edit && <form class="quick" onSubmit={add}><input ref={ref} aria-label="Aggiungi alla spesa" placeholder="Cerca prodotto" value={text} maxLength={300} onInput={e => setText(e.target.value)} enterkeyhint="done" /><button class="btn prim"><Icon n="plus" s={20} />Aggiungi</button></form>}
    {c.can.edit && again.length > 0 && <div class="again"><div class="chips scroll">{again.map(i => <button key={i.name} onClick={() => { c.write(L.shopOps(s.shopping, [i], uid, newId)); setText(''); setFold(L.shopFold(i.cat), true) }}><Icon n="plus" s={16} />{i.name}</button>)}</div></div>}
    {c.can.edit && <FilaBtn c={c} k="spesa" />}
    <PiuComprati c={c} />
    {SHOPS.map(([k, icon, title, vuoto]) => {
      const inK = l => l.filter(i => L.shopFold(i.cat) === k), todo = inK(miss).sort((a, b) => (k !== 'altri' && L.catIdx(a.cat) - L.catIdx(b.cat)) || a.name.localeCompare(b.name)), got = inK(cart).sort((a, b) => b.at - a.at), add = (k === 'altri' || k === 'farmacia') && c.can.edit
      return <Fold key={k} class={'incart todo' + (k === 'farmacia' ? ' pharm' : '')} id={k} head={<><Icon n={icon} />{title}{todo.length > 0 && <span>{todo.length}</span>}</>}>
        {todo.length > 0 ? <ul class="shopl">{todo.map(Row)}</ul> : <p class="calm">{got.length ? 'Preso tutto.' : vuoto}</p>}
        {add && <button class="btn wide" onClick={() => c.open('other', k)}><Icon n="plus" s={18} />Aggiungi qui</button>}
        {got.length > 0 && <div class="got"><h3><Icon n="cart" s={19} />Nel carrello<span>{got.length}</span></h3><ul class="shopl">{got.map(Row)}</ul><button class="btn prim wide" aria-label={`Inserisci totale scontrino: ${title.toLowerCase()}`} onClick={() => c.open('close', k)}>Inserisci totale scontrino</button></div>}
      </Fold> })}
    {!miss.length && cart.length > 0 && <p class="calm">Preso tutto. Quando hai pagato, tocca “Inserisci totale scontrino”.</p>}
    <Carte c={c} />
    </div>
  </>
}
// Liste pronte: si toccano le voci che servono e si aggiungono tutte insieme. Sono della famiglia e si possono cambiare.
const LISTE = {
  spesa: { title: 'Lista prodotti inseriti', nome: 'Lista prodotti inseriti', uno: 'prodotto', tanti: 'prodotti', reparto: 'Reparto', key: 'usual', of: L.usualOf, cats: [], guess: L.guessReparto, pre: 'l-', hint: 'Apri un reparto e tocca quello che serve. Quelli con la spunta grigia sono già in lista. Tieni premuto un prodotto per cambiarlo o toglierlo.', done: 'alla spesa' },
  medicine: { title: 'Farmaci inseriti', nome: 'Farmaci inseriti', uno: 'medicina', tanti: 'medicine', reparto: 'Reparto', key: 'usualMeds', of: L.usualMedsOf, cats: [], guess: () => L.SENZA, pre: 'm-', hint: 'Tocca quello che serve e mettilo nella spesa, in Farmacia. Se ne scegli una sola puoi anche creare il suo promemoria. Tieni premuta una medicina per cambiarla o toglierla.', done: 'nella spesa, in Farmacia' },
  costi: { title: 'Lista costi', nome: 'Lista costi', uno: 'costo', tanti: 'costi', reparto: 'Tabella', key: 'usualCosts', of: L.usualCostsOf, start: L.startCosts, cats: L.COST_CATS, guess: L.guessCostCat, pre: 'c-', hint: 'Apri una tabella e tocca il costo: resta solo da scrivere quanto hai speso. Tieni premuto un costo per cambiarlo o toglierlo.' },
}
// Lista prodotti e Lista medicine: niente scritte, solo figurine che scorrono e saltellano. La fila è ripetuta due volte per non avere interruzioni
const FILE = {
  spesa: ['🍎', '🥖', '🥛', '🧀', '🍝', '🥕', '🍌', '🐟', '🍪', '🥚', '🍅', '☕', '🧻', '🍇', '🧼', '🍕'],
  medicine: ['💊', '🩹', '🌡️', '🍊', '🧴', '🍯', '💧', '🦷', '🍵', '💉', '🌼', '🩺', '😷', '🍬', '👓', '🌙'],
  costi: ['🏠', '🩺', '🚗', '🎁', '💡', '🍕', '🎒', '🐶', '💇', '✈️', '🛒', '🔧', '🎂', '⛽', '👟', '🍿'],
}
const FilaBtn = ({ c, k, data }) => <div class="usual"><button class="fila" aria-label={LISTE[k].nome} onClick={() => c.open('usual', data || k)}><span class="fi-c"><span class="fi-t">{LISTE[k].nome}</span><span class="fi-v" aria-hidden="true"><span class="fi-n">{[...FILE[k], ...FILE[k]].map((x, i) => <i key={i} style={{ animationDelay: -(i * 7 % 16) * .23 + 's' }}>{x}</i>)}</span></span></span><Icon n="next" s={20} /></button></div>
function UsualSheet({ c, data }) {
  const { k: kind, ...when } = data?.k ? data : { k: data || 'spesa' }
  const K = LISTE[kind], med = kind === 'medicine', costi = kind === 'costi', primo = costi ? 'Si ripetono' : 'In uso', list = K.of(c.s.family).filter(x => c.can.edit || x.cat !== L.BILLS), [sel, setSel] = useKeep(c.slot + '.scelti.' + kind, []), [q, setQ] = useState(''), [edit, setEdit] = useState(false), [form, setForm] = useState(null), f = q.trim()
  const cats = costi ? K.cats : L.catsOf(list, K.cats)
  // Le medicine con un promemoria compaiono per prime, senza doverle riscrivere
  const mine = med || costi ? [...new Set((med ? c.s.meds : c.s.things).map(m => m.name))].map(name => ({ name, cat: primo })) : [], all = [...mine, ...list.filter(x => !mine.some(m => L.sameItem(m.name, x.name)))]
  const there = n => !costi && c.s.shopping.some(i => i.status !== 'dispensa' && L.sameItem(i.name, n)), picked = all.filter(x => sel.includes(x.name) && !there(x.name))
  const shown = (edit ? list : all).filter(x => !f || L.found(x.name, f)), groups = [primo, ...cats].map(k => [k, shown.filter(x => x.cat === k).sort((a, b) => a.name.localeCompare(b.name))]).filter(g => g[1].length)
  const put = (v, msg) => c.write([{ op: 'patch', col: 'family', data: { [K.key]: costi ? v : v.map(x => ({ ...x, mine: true })) } }], msg, [{ op: 'patch', col: 'family', data: { [K.key]: c.s.family[K.key] || null } }])
  const create = () => { const name = f[0].toUpperCase() + f.slice(1), cat = K.guess(name); put([...list, { name, cat }], `${name}: in “${cat}”`); setFold(K.pre + cat, true); if (!edit) setSel([...sel, name]); setQ('') }
  const add = () => {
    const ops = L.shopOps(c.s.shopping, med ? picked.map(x => ({ name: x.name, cat: 'Farmacia' })) : picked, c.uid, newId), back = ops.map(o => { const x = c.s.shopping.find(i => i.id === o.id); return x ? { op: 'set', col: 'shopping', id: o.id, data: x } : { op: 'del', col: 'shopping', id: o.id } })
    for (const x of picked) setFold(med ? 'farmacia' : L.shopFold(x.cat), true)
    setSel([]); c.close(); c.write(ops, `${picked.length === 1 ? picked[0].name : `${picked.length} ${K.tanti}`}: ${K.done}`, back)
  }
  const save = e => {
    e.preventDefault(); const name = form.name.trim(); if (!name) return setForm({ ...form, err: 'Scrivi il nome.' })
    if (list.some(x => x.name !== form.was && L.sameItem(x.name, name))) return setForm({ ...form, err: 'C’è già nella lista.' })
    const cat = form.cat === NUOVO ? form.nuovo.trim().replace(/^./, x => x.toUpperCase()) : form.cat
    if (!cat) return setForm({ ...form, errR: 'Scrivi il nome del reparto.' })
    put(list.map(x => x.name === form.was ? { name, cat } : x), `${name}: modifica salvata`); setFold(K.pre + cat, true); setSel(sel.map(n => n === form.was ? name : n)); setForm(null)
  }
  // Tenendo premuta una voce si apre la sua scheda per cambiarla o toglierla; un tocco normale fa quello di sempre
  const lungo = useRef({}), apri = x => { const g = list.find(y => y.name === x.name); if (!c.can.edit || !g) return false; navigator.vibrate?.(15); setForm({ was: g.name, name: g.name, cat: g.cat }); return true }
  const tieni = (x, tocco) => ({
    onPointerDown: e => { const t = lungo.current; clearTimeout(t.id); t.fatto = false; t.x = e.clientX; t.y = e.clientY; t.id = setTimeout(() => { t.fatto = apri(x) }, 550) },
    onPointerMove: e => { const t = lungo.current; if (Math.abs(e.clientX - t.x) + Math.abs(e.clientY - t.y) > 10) clearTimeout(t.id) },
    onPointerUp: () => clearTimeout(lungo.current.id), onPointerLeave: () => clearTimeout(lungo.current.id), onPointerCancel: () => clearTimeout(lungo.current.id),
    onContextMenu: e => { e.preventDefault(); const t = lungo.current; clearTimeout(t.id); if (!t.fatto) t.fatto = apri(x) },
    onClick: () => { const t = lungo.current; if (t.fatto) { t.fatto = false; return } tocco() },
  })
  if (form) return <Sheet title={`Modifica ${K.uno}`} onClose={() => setForm(null)}><form onSubmit={save} noValidate>
    <Field label="Nome" error={form.err}>{id => <input id={id} value={form.name} maxLength={60} onInput={e => setForm({ ...form, name: e.target.value, err: '' })} />}</Field>
    <Field label={K.reparto}>{id => <select id={id} value={form.cat} onChange={e => setForm({ ...form, cat: e.target.value })}>{(kind === 'spesa' ? L.repartiOf(list) : med ? L.repartiMedOf(list) : cats).map(x => <option key={x}>{x}</option>)}{!costi && <option value={NUOVO}>+ Nuovo reparto…</option>}</select>}</Field>
    {form.cat === NUOVO && <Field label="Nome del reparto nuovo" error={form.errR}>{id => <input id={id} data-focus value={form.nuovo || ''} maxLength={30} placeholder="Per esempio: Cose per il cane" onInput={e => setForm({ ...form, nuovo: e.target.value, errR: '' })} />}</Field>}
    <button class="btn prim wide">Salva</button>
    <Confirm class="btn danger wide" text={`Elimina ${med ? 'farmaco' : K.uno} inserito`} sure={`Tocca ancora per eliminare ${form.was}`} onYes={() => { put(list.filter(x => x.name !== form.was), `${form.was}: eliminato`); setForm(null) }} /></form></Sheet>
  // Chi ha già modificato la sua lista può prendere i prodotti nuovi senza perdere le modifiche
  // I farmaci inseriti sono solo quelli inseriti dalla famiglia: niente proposta di aggiungere l'elenco di partenza
  const extra = costi && c.s.family[K.key] ? L.missingOf(list, K.start) : []
  const barra = <div class="ust"><input type="search" aria-label={costi ? 'Cerca un costo' : `Cerca o aggiungi ${med ? 'una medicina' : 'un prodotto'}`} placeholder="Cerca o aggiungi" value={q} maxLength={60} onInput={e => setQ(e.target.value)} /></div>
  return <Sheet title={K.title} testa={barra} onClose={c.close} foot={edit ? <button class="btn prim" onClick={() => setEdit(false)}>Fatto</button> : costi ? <button class="btn prim" onClick={() => c.open('entry', when)}><Icon n="edit" s={20} />Scrivi un altro costo</button> : <>{med && picked.length === 1 && <button class="btn prim" onClick={() => { setSel([]); c.open('editMed', { name: picked[0].name }) }}><Icon n="bell" s={20} />Promemoria</button>}<button class="btn prim" disabled={!picked.length} onClick={add}><Icon n="cart" s={20} />{!picked.length ? 'Tocca cosa serve' : med ? picked.length === 1 ? 'Nella spesa' : 'Aggiungi farmaci alla spesa' : `Aggiungi ${picked.length === 1 ? `1 ${K.uno}` : `${picked.length} ${K.tanti}`}`}</button></>}>
    <p class="hint">{edit ? `Tocca ${med ? 'una medicina per cambiarla o toglierla. Per aggiungerne una, scrivila' : 'un prodotto per cambiarlo o toglierlo. Per aggiungerne uno, scrivilo'} qui sopra.` : K.hint}</p>
    {f && costi && !edit && !all.some(x => L.sameItem(x.name, f)) && <button class="btn wide" onClick={() => segnaCosto(c, { name: f[0].toUpperCase() + f.slice(1) }, when)}><Icon n="plus" s={18} />Segna “{f}”</button>}
    {f && c.can.edit && !all.some(x => L.sameItem(x.name, f)) && <button class="btn wide" onClick={create}><Icon n="plus" s={18} />Aggiungi “{f}” alla lista</button>}
    {extra.length > 0 && !f && (edit || list.length < 150) && <button class="btn wide" onClick={() => put([...list, ...extra], extra.length === 1 ? `${extra[0].name}: di nuovo nella lista` : `${extra.length} ${K.tanti} ${med ? 'aggiunte' : 'aggiunti'} alla lista`)}><Icon n="plus" s={18} />Aggiungi {extra.length === 1 ? `${med ? 'la medicina' : 'il prodotto'} che manca` : `${med ? 'le' : 'i'} ${extra.length} ${K.tanti} che mancano`}</button>}
    <div class="over usl">{groups.map(([k, l]) => { const n = l.filter(x => sel.includes(x.name) && !there(x.name)).length
      return <Fold key={k} class="tint" id={K.pre + k} force={!!f} head={<><Iniz class="cem" n={k} />{k}{n > 0 && !edit ? <em>{n}</em> : <span>{l.length}</span>}</>}>{k === L.BILLS && !edit && <p class="hint">Queste vanno tra le scadenze: l’app vi avvisa prima che scadano.</p>}<div class="ugr">{l.map(x => { const on = sel.includes(x.name), has = there(x.name), pic = <Iniz n={x.name} />
        return edit ? <button key={x.name} aria-label={`Modifica ${x.name}`} onClick={() => setForm({ was: x.name, name: x.name, cat: x.cat })}>{pic}<span>{x.name}</span><b><Icon n="edit" s={12} /></b></button>
          : costi ? <button key={x.name} {...tieni(x, () => segnaCosto(c, x, when))}>{pic}<span>{x.name}</span></button>
          : <button key={x.name} aria-pressed={on || has} aria-disabled={has || undefined} {...tieni(x, () => !has && setSel(on ? sel.filter(n => n !== x.name) : [...sel, x.name]))}>{pic}<span>{x.name}</span>{(on || has) && <b><Icon n="check" s={13} /></b>}</button> })}</div></Fold> })}</div>
    {med && !edit && <p class="hint">È un elenco per la spesa, non un consiglio: su cosa prendere e quanto, chiedi al medico o al farmacista. Per le medicine con ricetta, tieni premuta la voce e scrivi il nome esatto della tua.</p>}
    {edit && costi && c.s.family[K.key] && <Confirm class="btn danger wide" text="Rimetti la lista di partenza" sure="Tocca ancora: perdi le tue modifiche" onYes={() => put(null, 'Lista di partenza rimessa')} />}
  </Sheet>
}
// Chiudere un carrello: il totale dello scontrino è facoltativo e finisce nei Costi. Gli altri carrelli restano aperti
function CloseSheet({ c, data }) {
  const { s } = c, inCart = s.shopping.filter(i => i.status === 'carrello'), k = data || L.shopFold(inCart[0]?.cat), cart = inCart.filter(i => L.shopFold(i.cat) === k), left = s.shopping.filter(i => i.status === 'manca' && L.shopFold(i.cat) === k).length
  const [name, cat] = k === 'farmacia' ? ['Farmacia', 'salute'] : k === 'negozio' ? ['Supermercato', 'spesa'] : ['Acquisti vari', 'extra']
  const [v, set] = useKeep(c.slot + '.form', ''), [err, setErr] = useState('')
  useEffect(() => { if (!cart.length) c.close() }, [!cart.length])
  if (!cart.length) return null
  const finish = skip => {
    const now = Date.now(), price = skip ? null : L.parseEuro(v)
    if (Number.isNaN(price)) return setErr('Scrivi così: 32,50')
    const paid = price ? [{ op: 'set', col: 'thinglog', id: newId(), data: { thing: null, cat, name, who: '', date: c.today, price, note: k === 'altri' ? cart.map(i => i.name).join(', ').slice(0, 200) : '', by: c.uid, at: now } }] : []
    const last = cart.length === inCart.length, rest = left ? ` ${left === 1 ? 'Resta 1 cosa' : `Restano ${left} cose`} in lista.` : ''
    c.close()
    c.write([...cart.map(i => ({ op: 'patch', col: 'shopping', id: i.id, data: { status: 'dispensa', at: now, buys: L.addBuy(i, c.today) } })), ...(last ? [{ op: 'set', col: 'shopper', data: null }] : []), ...paid],
      (price ? `Spesa chiusa: ${L.euro(price)} nei Costi.` : left ? 'Spesa chiusa.' : 'Spesa chiusa, preso tutto.') + rest,
      [...cart.map(i => ({ op: 'patch', col: 'shopping', id: i.id, data: { status: 'carrello', at: i.at, buys: i.buys || null } })), ...(last ? [{ op: 'set', col: 'shopper', data: s.shopper }] : []), ...paid.map(o => ({ op: 'del', col: 'thinglog', id: o.id }))])
  }
  return <Sheet title={{ farmacia: 'Acquisti in farmacia', negozio: 'Acquisti alimentari', altri: 'Acquisti vari' }[k]} onClose={c.close}><form noValidate onSubmit={e => { e.preventDefault(); finish() }}>
    <p>Quanto hai pagato? Lo trovi in fondo allo scontrino.</p>
    <Field label="Totale in euro" error={err}>{id => <input id={id} data-focus inputMode="decimal" placeholder="0,00" value={v} maxLength={10} onInput={e => { set(e.target.value); setErr('') }} />}</Field>
    <button class="btn prim wide">Salva e chiudi</button>
    <button type="button" class="btn wide" onClick={() => finish(true)}>Chiudi senza totale</button></form></Sheet>
}
// Le voci salvate con un tipo di negozio si vedono come "Acquisti vari"
const reparto = cat => L.ELSEWHERE.includes(cat) ? 'Acquisti vari' : cat
const NUOVO = '\u0000nuovo'
// Cose da prendere fuori dal supermercato
// "Aggiungi qui" di Acquisti vari e di Farmacia: stessa scheda, cambia solo dove finisce la cosa
function OtherSheet({ c, data }) {
  const fa = data === 'farmacia', k = fa ? 'farmacia' : 'altri'
  const [v, set] = useKeep(c.slot + '.' + k, { name: '', qty: '', note: '', cat: '' }), [err, setErr] = useState(''), up = p => { set({ ...v, ...p }); setErr('') }
  const cat = fa ? 'Farmacia' : 'Acquisti vari'
  const save = e => {
    e.preventDefault(); const name = v.name.trim().replace(/^./, x => x.toUpperCase()); if (!name) return setErr('Scrivi che cosa serve.')
    const old = c.s.shopping.find(i => L.sameItem(i.name, name)), id = old?.id || newId()
    if (old && old.status !== 'dispensa') return setErr('È già nella lista della spesa.')
    setFold(k, true); c.close()
    const usate = L.usualMedsOf(c.s.family), nuova = fa && !usate.some(u => L.sameItem(u.name, name))
    c.write([{ op: 'set', col: 'shopping', id, data: { name, qty: v.qty.trim(), cat, note: v.note.trim(), status: 'manca', by: c.uid, at: Date.now(), ...(old?.buys ? { buys: old.buys } : {}) } }, ...(nuova ? [{ op: 'patch', col: 'family', data: { usualMeds: [...usate, { name, cat: L.SENZA }].map(x => ({ ...x, mine: true })) } }] : [])], fa ? `${name}: nella spesa, in Farmacia` : `${name}: in lista, acquisti vari`, [old ? { op: 'set', col: 'shopping', id, data: old } : { op: 'del', col: 'shopping', id }, ...(nuova ? [{ op: 'patch', col: 'family', data: { usualMeds: c.s.family.usualMeds || null } }] : [])])
  }
  return <Sheet title={fa ? 'Da prendere in farmacia' : 'Acquisti vari'} onClose={c.close}><form onSubmit={save} noValidate>
    <Field label="Cosa serve" error={err}>{f => <input id={f} placeholder={fa ? 'Tachipirina, cerotti' : 'Viti, tergicristalli'} value={v.name} maxLength={80} onInput={e => up({ name: e.target.value })} />}</Field>
    <div class="two"><Field label="Quantità">{f => <input id={f} placeholder="Facoltativo" value={v.qty} maxLength={20} onInput={e => up({ qty: e.target.value })} />}</Field><Field label="Nota">{f => <input id={f} placeholder={fa ? 'Dosaggio' : 'Misura, modello'} value={v.note} maxLength={200} onInput={e => up({ note: e.target.value })} />}</Field></div>
    <button class="btn prim wide">Aggiungi alla lista</button></form></Sheet>
}
function NewItem({ c, data }) {
  const [v, set] = useKeep(c.slot + '.nuovo', { name: data?.name || '', qty: data?.qty || '', note: '', cat: '' }), [err, setErr] = useState(''), [errR, setErrR] = useState(''), up = p => { set({ ...v, ...p }); setErr('') }, cat0 = v.cat || L.guessReparto(v.name)
  const cat = cat0
  const save = e => {
    e.preventDefault(); const name = v.name.trim().replace(/^./, x => x.toUpperCase()); if (!name) return setErr('Scrivi che cosa serve.')
    if (cat0 === NUOVO && !(v.nuovo || '').trim()) return setErrR('Scrivi il nome del reparto.')
    const cat = cat0 === NUOVO ? v.nuovo.trim().replace(/^./, x => x.toUpperCase()) : cat0
    const old = c.s.shopping.find(i => L.sameItem(i.name, name)), id = old?.id || newId()
    if (old && old.status !== 'dispensa') return setErr('È già nella lista della spesa.')
    setFold(L.shopFold(cat), true); c.close()
    // Quello che non c'era resta nella lista prodotti inseriti, nel suo reparto, insieme al resto
    const lista = L.usualOf(c.s.family), nuova = !lista.some(u => L.sameItem(u.name, name))
    c.write([{ op: 'set', col: 'shopping', id, data: { name, qty: v.qty.trim(), cat, note: v.note.trim(), status: 'manca', by: c.uid, at: Date.now(), ...(old?.buys ? { buys: old.buys } : {}) } }, ...(nuova ? [{ op: 'patch', col: 'family', data: { usual: [...lista, { name, cat }].map(x => ({ ...x, mine: true })) } }] : [])],
      `${name}: nella spesa${nuova ? ' e nella lista prodotti inseriti' : ''}`, [old ? { op: 'set', col: 'shopping', id, data: old } : { op: 'del', col: 'shopping', id }, ...(nuova ? [{ op: 'patch', col: 'family', data: { usual: c.s.family.usual || null } }] : [])])
  }
  return <Sheet title="Nuovo prodotto" onClose={c.close}><form onSubmit={save} noValidate>
    <div class="two"><Field label="Prodotto" error={err}>{f => <input id={f} data-focus value={v.name} placeholder="Pane, mele" maxLength={80} onInput={e => up({ name: e.target.value })} />}</Field><Field label="Quantità">{f => <input id={f} value={v.qty} placeholder="2, 500 g" maxLength={20} onInput={e => up({ qty: e.target.value })} />}</Field></div>
    <Field label="Reparto">{f => <select id={f} value={reparto(cat)} onChange={e => up({ cat: e.target.value })}>{L.repartiOf(L.usualOf(c.s.family)).map(x => <option key={x}>{x}</option>)}<option value={NUOVO}>+ Nuovo reparto…</option></select>}</Field>
    {cat === NUOVO && <Field label="Nome del reparto nuovo" error={errR}>{f => <input id={f} data-focus value={v.nuovo || ''} maxLength={30} placeholder="Per esempio: Cose per il cane" onInput={e => { up({ nuovo: e.target.value }); setErrR('') }} />}</Field>}
    <Field label="Nota">{f => <input id={f} value={v.note} placeholder="Marca, formato, alternativa" maxLength={200} onInput={e => up({ note: e.target.value })} />}</Field>
    <button class="btn prim wide">Aggiungi alla spesa</button></form></Sheet>
}
function ItemSheet({ c, data: id }) {
  const i = c.s.shopping.find(x => x.id === id), [v, set] = useKeep(c.slot + '.form', i || {}), up = p => set({ ...v, ...p })
  useEffect(() => { if (!i) c.close() }, [!i])
  if (!i) return null
  const save = e => { e.preventDefault(); if (!v.name.trim()) return; c.write([{ op: 'patch', col: 'shopping', id, data: { name: v.name.trim(), qty: v.qty.trim(), cat: v.cat, note: v.note.trim() } }], 'Prodotto aggiornato'); c.close() }
  return <Sheet title="Modifica prodotto" onClose={c.close}><form onSubmit={save}>
    <div class="two"><Field label="Prodotto">{f => <input id={f} value={v.name} required maxLength={80} onInput={e => up({ name: e.target.value })} />}</Field><Field label="Quantità">{f => <input id={f} value={v.qty} placeholder="2, 500 g" maxLength={20} onInput={e => up({ qty: e.target.value })} />}</Field></div>
    <Field label="Reparto">{f => <select id={f} value={reparto(v.cat)} onChange={e => up({ cat: e.target.value })}>{L.repartiOf([...L.usualOf(c.s.family), { cat: reparto(v.cat) }]).map(x => <option key={x}>{x}</option>)}</select>}</Field>
    <Field label="Nota">{f => <input id={f} value={v.note} placeholder="Marca, formato, alternativa" maxLength={200} onInput={e => up({ note: e.target.value })} />}</Field>
    <p class="hint">Aggiunto da {c.by(i.by)}</p>
    <button class="btn prim wide">Salva modifiche</button>
    <Confirm class="btn danger wide" text="Togli dalla lista" sure={`Tocca ancora per togliere ${i.name}`} onYes={() => { c.close(); c.write([{ op: 'del', col: 'shopping', id }], `${i.name} tolto dalla lista`, [{ op: 'set', col: 'shopping', id, data: i }]) }} />
  </form></Sheet>
}

// ---------- Famiglia ----------
const admins = c => c.s.members.filter(m => m.role === 'completo').length
function Famiglia({ c }) {
  const inv = c.s.family.invites || [], nums = c.s.family.numbers || []
  return <>
    <Head c={c} k="famiglia" title={L.familyTitle(c.s.family.name)} sub={`${c.s.members.length} ${c.s.members.length === 1 ? 'familiare' : 'familiari'}`} />
    <div class="over">
    {(c.can.edit || nums.length > 0) && <Fold class="tint" id="numeri" stay head={<><Icon n="phone" />Chiamate urgenti</>}>{nums.length > 0 ? <ul class="rows tels">{nums.map(m => <li key={m.id}><button class="main" disabled={!c.can.edit} onClick={() => c.open('number', m)}><Ti n="phone" /><span class="tx"><strong>{m.name}</strong><span>{m.phone}</span></span></button><a class="ico" href={L.tel(m.phone)} onClick={callNow(m.phone)} aria-label={`Chiama ${m.name}`}><Icon n="phone" /></a></li>)}</ul> : <p class="calm">Medico, farmacia, vicina di casa: compaiono anche nella versione semplice.</p>}
      {c.can.edit && <div class="mb"><button class="btn" onClick={() => c.open('number')}><Icon n="plus" s={18} />Aggiungi numero</button></div>}</Fold>}
    <Agenda c={c} /><Note c={c} />
    <DoveTutti c={c} />
    <Fold class="tint" id="famiglia" head={<><Icon n="users" />Ruoli familiari<span>{c.s.members.length}</span></>}><ul class="fam">{c.s.members.map(m => <li key={m.id}><button class="main" disabled={!c.can.edit && m.id !== c.uid} onClick={() => c.open('member', m.id)}><Avatar m={m} /><span class="tx"><strong>{m.name}{m.id === c.uid ? ' (tu)' : ''}</strong><span>{L.ROLES[L.levelOf(m)].label}</span></span></button>{m.phone && m.id !== c.uid && <a class="ico" href={L.tel(m.phone)} onClick={callNow(m.phone)} aria-label={`Chiama ${m.name}`}><Icon n="phone" /></a>}</li>)}</ul>{c.can.edit && <div class="mb"><button class="btn" onClick={() => c.open('invite')}><Icon n="plus" s={18} />Aggiungi familiare</button></div>}</Fold>
    {c.can.edit && inv.length > 0 && <Fold class="tint" id="inviti" head={<><Icon n="mail" />Inviti aperti<span>{inv.length}</span></>}><ul class="inv">{inv.map(i => <li key={i.id}><span class="tx"><strong class="code">{i.id}</strong><span>Accesso {L.ROLES[L.levelOf(i)].label.toLowerCase()}, vale una volta</span></span><button class="btn" onClick={() => c.store.revoke(i.id).then(() => c.say('Invito annullato'), () => c.say('Non riesco ad annullare l’invito. Controlla la connessione.'))}>Annulla</button></li>)}</ul></Fold>}
    <Salute c={c} />
    <section class="acts">{c.can.edit && <button class="btn" onClick={() => c.open('rename')}>Cambia nome alla famiglia</button>}{c.extra?.(c)}</section>
    </div>
  </>
}
// Pagina a sé per il ruolo «Figli»: mostra solo le schede salute, niente altro della Famiglia
function SalutePage({ c }) {
  const all = L.healthPeople(c.s).filter(p => L.filled(p.h))
  return <>
    <Head c={c} k="famiglia" title="Schede salute" sub={all.length ? `${all.length} ${all.length === 1 ? 'scheda' : 'schede'}` : 'Allergie, gruppo sanguigno e contatti'} />
    <div class="over">{all.length ? <Salute c={c} /> : <p class="calm">Quando un genitore compila una scheda salute, la vedi qui.</p>}</div>
  </>
}
function MemberSheet({ c, data: id }) {
  const m = c.s.members.find(x => x.id === id), [name, setName] = useState(m?.name || ''), [phone, setPhone] = useState(m?.phone || ''), [err, setErr] = useState('')
  useEffect(() => { if (!m) c.close() }, [!m])
  if (!m) return null
  const last = m.role === 'completo' && admins(c) === 1, self = id === c.uid
  const patch = (data, msg) => c.write([{ op: 'patch', col: 'members', id, data }], msg)
  return <Sheet title={m.name} onClose={c.close}>
    <form noValidate onSubmit={e => { e.preventDefault(); const p = L.cleanPhone(phone); if (phone.trim() && !p) return setErr('Scrivi solo il numero, per esempio 333 1234567.'); if (name.trim()) { patch({ name: name.trim(), phone: p ? phone.trim() : '' }, 'Salvato'); c.close() } }}><Field label="Nome">{f => <input id={f} value={name} maxLength={40} onInput={e => setName(e.target.value)} />}</Field>
      <Field label="Telefono" error={err}>{f => <input id={f} type="tel" inputMode="tel" placeholder="Facoltativo" value={phone} maxLength={20} onInput={e => { setPhone(e.target.value); setErr('') }} />}</Field>{name.trim() && (name.trim() !== m.name || phone.trim() !== (m.phone || '')) && <button class="btn prim wide">Salva</button>}</form>
    {c.can.edit && <fieldset class="rs"><legend>Accesso</legend>{Object.entries(L.ROLES).map(([k, r]) => <label key={k}><input type="radio" name={'role' + c.uid} checked={L.levelOf(m) === k} disabled={last && (k === 'lettura' || (k === 'semplice' && !c.store.local))} onChange={() => { if (self && k === 'semplice') c.close(); patch(L.levelData(k, last && 'completo'), self && k === 'semplice' ? 'Per tornare indietro, tieni premuto il pulsante in fondo' : `${m.name}: accesso ${r.label.toLowerCase()}`) }} /><span><strong>{r.label}</strong>{r.text}</span></label>)}
      {last && <p class="hint">È l’unica persona con accesso completo: prima danne uno a qualcun altro.</p>}</fieldset>}
    {c.can.edit && !self && (() => { const loc = c.s.locations?.find(l => l.id === id); return <label class="chk"><input type="checkbox" checked={!!loc?.on} onChange={() => condividi(c, id, !loc?.on)} />Condivide la posizione con la famiglia</label> })()}
    {!last && (c.can.edit || self) && <Confirm class="btn danger wide" text={self && !c.store.local ? 'Esci dalla famiglia' : 'Rimuovi dalla famiglia'} sure="Tocca ancora per confermare" onYes={() => { c.close(); c.write([{ op: 'del', col: 'members', id }], self ? '' : `${m.name} non vede più i dati di casa`) }} />}
  </Sheet>
}
function NumberSheet({ c, data: old }) {
  const [v, set] = useKeep(c.slot + '.form', { name: old?.name || '', phone: old?.phone || '' }), [err, setErr] = useState({}), nums = c.s.family.numbers || []
  const put = (numbers, msg) => { c.close(); c.write([{ op: 'patch', col: 'family', data: { numbers } }], msg, [{ op: 'patch', col: 'family', data: { numbers: nums } }]) }
  const save = e => {
    e.preventDefault(); const bad = {}, name = v.name.trim()
    if (!name) bad.name = 'Scrivi di chi è il numero.'
    if (!L.cleanPhone(v.phone)) bad.phone = 'Scrivi solo il numero, per esempio 06 1234567.'
    setErr(bad); if (Object.keys(bad).length) return
    const n = { id: old?.id || newId(), name, phone: v.phone.trim() }
    put(old ? nums.map(x => x.id === old.id ? n : x) : [...nums, n], `${name}: numero salvato`)
  }
  return <Sheet title={old ? 'Modifica numero' : 'Nuovo numero'} onClose={c.close}><form onSubmit={save} noValidate>
    <Field label="Di chi è" error={err.name}>{f => <input id={f} placeholder="Medico, farmacia, vicina" value={v.name} maxLength={30} onInput={e => set({ ...v, name: e.target.value })} />}</Field>
    <Field label="Telefono" error={err.phone}>{f => <input id={f} type="tel" inputMode="tel" value={v.phone} maxLength={20} onInput={e => set({ ...v, phone: e.target.value })} />}</Field>
    <button class="btn prim wide">Salva</button>
    {old && <Confirm class="btn danger wide" text="Elimina" sure="Tocca ancora per eliminare" onYes={() => put(nums.filter(x => x.id !== old.id), `${old.name} eliminato`)} />}</form></Sheet>
}
function InviteSheet({ c }) {
  const [role, setRole] = useState('lettura'), [code, setCode] = useState(''), [busy, setBusy] = useState(false), [name, setName] = useState('')
  const make = async () => { setBusy(true); try { setCode(await c.store.invite(role)) } catch { c.say('Non riesco a creare l’invito. Serve la connessione a Internet.') } setBusy(false) }
  const add = e => {
    e.preventDefault(); if (!name.trim()) return
    c.write([{ op: 'set', col: 'members', id: newId(), data: { name: name.trim(), ...L.levelData(role), at: Date.now() } }], `${name.trim()} aggiunto alla famiglia`); c.close()
  }
  const copy = () => navigator.clipboard.writeText(code).then(() => c.say('Codice copiato'), () => c.say('Copia non riuscita: tieni premuto sul codice per selezionarlo.'))
  const link = location.origin + location.pathname + '?c=' + code
  const copyLink = () => navigator.clipboard.writeText(link).then(() => c.say('Link copiato'), () => c.say('Copia non riuscita.'))
  const share = () => (navigator.share ? navigator.share({ text: `Entra nella nostra famiglia su MyCasa: ${link}` }).catch(() => {}) : copyLink())
  if (c.store.local) return <Sheet title="Aggiungi un familiare" onClose={c.close}><form onSubmit={add}>
    <Field label="Nome">{f => <input id={f} required maxLength={40} value={name} onInput={e => setName(e.target.value)} />}</Field>
    <fieldset class="rs"><legend>Che accesso gli dai?</legend>{Object.entries(L.ROLES).map(([k, r]) => <label key={k}><input type="radio" name={'inv' + c.slot} checked={role === k} onChange={() => setRole(k)} /><span><strong>{r.label}</strong>{r.text}</span></label>)}</fieldset>
    <button class="btn prim wide">Aggiungi familiare</button></form></Sheet>
  return <Sheet title="Aggiungi un familiare" onClose={c.close}>{code ? <div class="made"><p>Manda questo link a chi vuoi invitare: lo apre, crea il suo accesso e entra, senza dover scrivere il codice.</p><output class="code">{code}</output><p class="hint">Vale una volta sola, per 7 giorni.</p><button class="btn prim wide" onClick={share}>Manda il link d’invito</button><button class="btn plain wide" onClick={copyLink}>Copia il link</button><button class="btn plain wide" onClick={copy}>Copia solo il codice</button></div>
    : <><fieldset class="rs"><legend>Che accesso gli dai?</legend>{Object.entries(L.ROLES).map(([k, r]) => <label key={k}><input type="radio" name={'inv' + c.uid} checked={role === k} onChange={() => setRole(k)} /><span><strong>{r.label}</strong>{r.text}</span></label>)}</fieldset><button class="btn prim wide" disabled={busy} onClick={make}>Crea codice di invito</button></>}</Sheet>
}
const wday = (d, today) => d === today ? 'Oggi' : d === L.addDays(today, 1) ? 'Domani' : L.fmtDate(d, { weekday: 'long' }).replace(/^./, x => x.toUpperCase())
function WeatherSheet({ c }) {
  const w = c.weather, f = c.s.family
  useEffect(() => { if (!w) c.close() }, [!w])
  if (!w) return null
  if (w.down) return <Sheet title={f.place} onClose={c.close}><p>Il servizio meteo non risponde in questo momento. L’app riprova da sola tra poco.</p>
    <div class="two dn"><button class="btn" onClick={() => { dispatchEvent(new Event('mycasa-meteo')); c.close() }}>Riprova ora</button>{c.can.edit && <button class="btn" onClick={() => c.open('place')}>Cambia comune</button>}</div></Sheet>
  const days = w.days.filter(d => d.date >= c.today), t = days[0]
  return <Sheet title={w.sample ? 'Meteo di esempio' : f.place} onClose={c.close}>
    <div class="now"><Wx code={w.code} s={74} /><div><strong>{w.temp}°</strong><span>{wordOf(w.code)}{t && `, da ${t.min}° a ${t.max}°`}</span></div></div>
    {t?.rain >= 40 && <p class="umb">Oggi può piovere: probabilità {t.rain}%.</p>}
    {w.sample && <div class="wtry"><Chips label="Prova il tempo" value={w.code} onChange={n => { tryWeather(n); c.close() }} options={TRY} /></div>}
    <ul class="fore">{days.map(d => <li key={d.date}><span>{wday(d.date, c.today)}</span><Wx code={d.code} s={34} /><small>{d.rain >= 20 ? d.rain + '%' : ''}</small><span class="mm">{d.min}° <b>{d.max}°</b></span></li>)}</ul>
    <p class="hint">Dati <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo.com</a>. La percentuale è la probabilità di pioggia.</p>
    {c.can.edit && !w.sample && <button class="btn wide" onClick={() => c.open('place')}>Cambia comune</button>}
  </Sheet>
}
function PlaceSheet({ c }) {
  return <Sheet title="Meteo di casa" onClose={c.close}>
    <Comune hint="Lo vedono tutti i familiari. Non serve la posizione del telefono." onPick={p => { c.write([{ op: 'patch', col: 'family', data: p }], `Meteo di ${p.place}`); c.close() }} />
    {c.s.family.lat != null && <button class="btn danger wide" onClick={() => { c.write([{ op: 'patch', col: 'family', data: { place: null, lat: null, lon: null } }], 'Meteo tolto'); c.close() }}>Togli il meteo</button>}
  </Sheet>
}
function RenameSheet({ c }) {
  const [n, set] = useState(c.s.family.name)
  return <Sheet title="Nome della famiglia" onClose={c.close}><form onSubmit={e => { e.preventDefault(); if (n.trim()) { c.write([{ op: 'patch', col: 'family', data: { name: n.trim() } }], 'Nome aggiornato'); c.close() } }}><Field label="Nome">{f => <input id={f} value={n} maxLength={40} onInput={e => set(e.target.value)} />}</Field><button class="btn prim wide">Salva nome</button></form></Sheet>
}
