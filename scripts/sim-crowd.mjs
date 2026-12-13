const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? '1']))
const RELAY = `ws://${args.releu ?? 'localhost'}:${args.port ?? 7790}`
const PEOPLE = Math.max(20, Number(args.oameni ?? 180))
const HISTORY = args['fara-istoric'] ? 0 : 62
const HOME = 'promenade'
const ZONES = ['arena', 'beer', 'promenade', 'fool']
const MIN = 60_000
const AGE_W = [0.07, 0.45, 0.31, 0.12, 0.05]
const COME = { mine: 0.24, radius: 0.2, all: 0.08 }
const FROM_STAND = { promenade: [15, 140], fool: [40, 160], arena: [120, 260], beer: [280, 460] }
const BANDS = [10, 20, 50, 100, 200, 300, 400, 500]
const OTHER_BRANDS = ['Lidl', 'Coca-Cola', 'Orange', 'Heineken']

const rnd = (a, b) => a + Math.random() * (b - a)
const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('')
const pick = w => { let r = Math.random() * w.reduce((s, x) => s + x, 0); for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) return i; return w.length - 1 }
const expo = mean => -Math.log(1 - Math.random()) * mean
const hhmm = t => new Date(t).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })
const band = m => BANDS.find(b => m <= b) ?? null
const spendBand = lei => (lei < 50 ? 0 : lei < 150 ? 1 : lei < 300 ? 2 : 3)
const timeBand = min => (min < 60 ? 0 : min < 180 ? 1 : min < 360 ? 2 : 3)

function weights(t) {
  const wave = Math.sin((t / (24 * MIN)) * 2 * Math.PI)
  const home = 0.24 + 0.07 * wave + 0.03 * Math.sin(t / (7 * MIN))
  return { arena: 0.36 - 0.05 * wave, beer: 0.2, promenade: home, fool: 0.2 - 0.02 * wave }
}
function zoneAt(t) {
  const w = weights(t)
  return ZONES[pick(ZONES.map(z => w[z]))]
}

const phones = Array.from({ length: PEOPLE }, () => ({
  sid: hex(6),
  sx: Math.random() < 0.53 ? 'f' : 'm',
  ab: pick(AGE_W),
  sb: spendBand(Math.random() < 0.2 ? rnd(0, 45) : rnd(40, 420)),
  arrived: Date.now() - rnd(10, 480) * MIN,
  ov: Math.random() < 0.35 ? [OTHER_BRANDS[Math.floor(Math.random() * OTHER_BRANDS.length)]] : [],
  m: null,
  zone: null,
  until: 0,
  homeAt: 0,
  offersOn: Math.random() > 0.03,
  busy: false,
}))

let ws = null
let sent = 0
function send(body, ts = Date.now()) {
  if (ws?.readyState !== WebSocket.OPEN) return
  ws.send(JSON.stringify({ v: 1, id: hex(7), k: 'evt', from: `anon-${hex(6)}`, nick: '', ts, ttl: 1, ch: 'public', hops: 0, body }))
  sent++
}

function move(p, t) {
  if (p.busy || t < p.until) return
  p.zone = zoneAt(t)
  p.until = t + expo(7 * MIN) + 60_000
  const [a, b] = FROM_STAND[p.zone]
  p.m = p.zone === HOME && Math.random() < 0.22 ? rnd(2, 10) : rnd(a, b)
  if (p.zone === HOME) p.homeAt = t
}
const profile = (p, t) => ({ sx: p.sx, ab: p.ab, db: band(p.m), sb: p.sb, tb: timeBand((t - p.arrived) / MIN), ov: p.ov })
const past = []
function here(p, t) {
  const body = { t: 'here', zone: p.zone, sid: p.sid, ...profile(p, t) }
  send(body, t)
  if (body.db != null) past.push({ body, t })
  while (past.length && past[0].t < Date.now() - 64 * MIN) past.shift()
}
async function replay() {
  const list = past.filter(x => x.t > Date.now() - 64 * MIN)
  for (let i = 0; i < list.length; i++) { send(list[i].body, list[i].t); if (i % 50 === 49) await new Promise(r => setTimeout(r, 15)) }
  console.log(`am retrimis ${list.length} prezențe din ultima oră`)
}

async function history() {
  const start = Date.now() - HISTORY * MIN
  for (const p of phones) { p.until = 0; move(p, start) }
  let n = 0
  for (let t = start; t < Date.now() - 20_000; t += 45_000) {
    for (const p of phones) {
      move(p, t)
      if (band(p.m) != null && band(p.m) <= 200) { here(p, t + rnd(0, 15_000)); n++ }
    }
    await new Promise(r => setTimeout(r, 80))
  }
  console.log(`istoric: ${n} prezențe din ultima oră trimise. Ai deschis adminul după? Apasă Enter și le retrimit.`)
}

const seen = new Set()
function onOffer(o) {
  if (!o || typeof o.id !== 'string' || seen.has(o.id) || o.status !== 'active') return
  seen.add(o.id)
  const now = Date.now()
  if (now - o.sentAt > 3 * MIN) return
  const fits = (p, list, v, n) => !list?.length || list.length >= n || list.includes(v)
  const pool = phones.filter(p => p.offersOn && p.zone && (o.audience === 'all' || (o.audience === 'mine' && p.zone === o.zone) || (o.audience === 'radius' && band(p.m) != null && band(p.m) <= o.radius)))
  const who = pool.filter(p => {
    const pr = profile(p, now)
    const others = pr.ov.some(b => b !== o.brand)
    return (o.sex === 'all' || o.sex === p.sx) && fits(p, o.ages, p.ab, 5) && fits(p, o.spend, pr.sb, 4) && fits(p, o.time, pr.tb, 4) && (!o.other || o.other === 'any' || (o.other === 'yes' ? others : !others))
  })
  const lure = Math.min(1.7, Math.max(0.6, 0.9 + (o.prize ? o.prize.length : 0) / 200))
  const speed = o.speed || 60
  let coming = 0
  for (const p of who) {
    setTimeout(() => send({ t: 'received', offer: o.id }), rnd(800, 20_000))
    if (p.busy) continue
    const k = (COME[o.audience] ?? 0) * lure * (p.ab === 1 ? 1.15 : p.ab === 4 ? 0.7 : 1) * (p.zone === o.zone ? 1 : 0.7)
    if (Math.random() > k) continue
    coming++
    const decide = expo(70_000) + 3000
    const walk = p.zone === o.zone ? rnd(5_000, 25_000) : rnd(30_000, 90_000)
    const dwell = (o.minutes * MIN) / speed
    const quits = Math.random() < 0.14
    setTimeout(() => { p.busy = true; p.zone = o.zone; p.m = rnd(2, 15); p.homeAt = Date.now() }, decide + walk)
    setTimeout(() => {
      p.busy = false
      p.until = Date.now() + expo(3 * MIN)
      const gone = offers.get(o.id)
      if (quits || !gone || gone.status !== 'active' || (o.until && Date.now() > o.until)) return
      send({ t: 'visit', offer: o.id, min: o.minutes, sid: p.sid })
      if (!p.ov.includes(o.brand)) p.ov = [...p.ov, o.brand]
    }, decide + walk + dwell * (quits ? rnd(0.3, 0.8) : 1) + rnd(500, 4000))
  }
  console.log(`${hhmm(now)} activare ${o.id} „${o.title}”: ${who.length} o primesc, ${coming} pornesc spre stand`)
}

const offers = new Map()
function connect() {
  ws = new WebSocket(RELAY)
  ws.onopen = async () => {
    console.log(`conectat la ${RELAY} · ${PEOPLE} telefoane simulate`)
    if (HISTORY && !connect.didHistory) { connect.didHistory = true; await history() }
  }
  ws.onmessage = e => {
    let env
    try { env = JSON.parse(typeof e.data === 'string' ? e.data : '') } catch { return }
    if (env?.k !== 'offer' || !env.body) return
    const o = env.body
    if (o.id === 'roster') return
    const prev = offers.get(o.id)
    if (!prev || (o.rev ?? 0) >= (prev.rev ?? 0)) offers.set(o.id, o)
    onOffer(o)
  }
  ws.onclose = () => { ws = null; setTimeout(connect, 3000) }
  ws.onerror = () => {}
}
connect()
process.stdin.on('data', () => void replay())

for (const p of phones) setTimeout(function ping() {
  const t = Date.now()
  move(p, t)
  if (p.zone) here(p, t)
  setTimeout(ping, rnd(18_000, 22_000))
}, rnd(0, 20_000))

setInterval(() => {
  const home = phones.filter(p => p.zone === HOME).length
  const near = phones.filter(p => band(p.m) === 10).length
  console.log(`${hhmm(Date.now())} · în zona standului: ${home} · la ≤10 m: ${near} · pachete trimise: ${sent}`)
}, 60_000)
