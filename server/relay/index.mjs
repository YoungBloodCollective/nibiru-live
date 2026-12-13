import { createServer } from 'node:http'
import { WebSocketServer } from 'ws'
import { apnsFromEnv } from './apns.mjs'
import { pushRegistry } from './push.mjs'

const AGE_MS = 3 * 60 * 60 * 1000
const KEEP = 300
const MAX_BYTES = 600_000
const MAX_SUBS = 32
const RATE = 40
const CH = /^[0-9a-f]{16}$/
const FRESH_MS = 2 * 60_000

export function startRelay({ port = Number(process.env.PORT) || 8080, send = apnsFromEnv(), file = process.env.PUSH_FILE } = {}) {
  const push = pushRegistry({ file, send, log: m => console.log(m) })
  const chans = new Map()
  const chan = ch => {
    let c = chans.get(ch)
    if (!c) chans.set(ch, (c = { subs: new Set(), store: [] }))
    return c
  }
  const http = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/plain', 'cache-control': 'no-store' })
    res.end(`ok ${wss.clients.size} ${push.size()}${send ? '' : ' fara-apns'}`)
  })
  const wss = new WebSocketServer({ server: http, maxPayload: MAX_BYTES })
  wss.on('connection', ws => {
    ws.subs = new Set()
    ws.alive = true
    ws.budget = RATE
    ws.on('pong', () => { ws.alive = true })
    ws.on('message', (raw, binary) => {
      if (binary || --ws.budget < 0) return
      let m
      try { m = JSON.parse(raw.toString()) } catch { return }
      if (Array.isArray(m?.sub)) {
        const next = new Set(m.sub.filter(ch => typeof ch === 'string' && CH.test(ch)).slice(0, MAX_SUBS))
        for (const ch of ws.subs) if (!next.has(ch)) chans.get(ch)?.subs.delete(ws)
        const fresh = [...next].filter(ch => !ws.subs.has(ch))
        ws.subs = next
        const cutoff = Date.now() - AGE_MS
        for (const ch of next) chan(ch).subs.add(ws)
        for (const ch of fresh) for (const e of chan(ch).store) if (e.ts > cutoff) ws.send(e.data)
        push.register(ws, m.push, next)
        return
      }
      if (typeof m?.away === 'boolean') return push.away(ws, m.away)
      if (m?.v !== 1 || typeof m.id !== 'string' || typeof m.ch !== 'string' || !CH.test(m.ch) || !ws.subs.has(m.ch)) return
      if (typeof m.ts !== 'number' || Date.now() - m.ts > AGE_MS) return
      const c = chan(m.ch)
      if (c.store.some(e => e.id === m.id)) return
      const data = raw.toString()
      c.store.push({ id: m.id, ts: m.ts, data })
      if (c.store.length > KEEP) c.store.splice(0, c.store.length - KEEP)
      for (const peer of c.subs) if (peer !== ws && peer.readyState === 1) peer.send(data)
      if (Date.now() - m.ts < FRESH_MS) void push.notify(m)
    })
    ws.on('close', () => { for (const ch of ws.subs) chans.get(ch)?.subs.delete(ws); push.gone(ws) })
  })
  const timer = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.alive) { ws.terminate(); continue }
      ws.alive = false
      ws.budget = RATE
      ws.ping()
    }
    const cutoff = Date.now() - AGE_MS
    for (const [ch, c] of chans) {
      c.store = c.store.filter(e => e.ts > cutoff)
      if (!c.store.length && !c.subs.size) chans.delete(ch)
    }
  }, 30_000)
  wss.on('close', () => clearInterval(timer))
  return new Promise(ok => http.listen(port, () => ok({ port: http.address().port, close: () => new Promise(done => { clearInterval(timer); for (const ws of wss.clients) ws.terminate(); wss.close(); http.close(() => done()) }) })))
}

if (import.meta.url === `file://${process.argv[1]}`) startRelay().then(r => console.log(`nibiru cloud relay on :${r.port}, apns ${apnsFromEnv() ? 'on' : 'off'}`))
