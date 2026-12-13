import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const TOKEN = /^[0-9a-f]{64,200}$/
const TOPIC = /^[A-Za-z0-9.-]{3,120}$/
const ID = /^[A-Za-z0-9_-]{4,64}$/
const GAP_MS = 20_000
const TEXT = {
  ro: { crew: 'Mesaj nou în gașcă', dm: 'Ți-a scris' },
  en: { crew: 'New message in your crew', dm: 'Sent you a message' },
}

export function pushRegistry({ file, send, log = () => {} } = {}) {
  const devices = new Map()
  const last = new Map()
  if (file) {
    try {
      for (const d of JSON.parse(readFileSync(file, 'utf8'))) devices.set(d.token, { ...d, chans: new Map(Object.entries(d.chans)), ws: null, away: true })
    } catch {}
  }
  let dirty = 0
  const save = () => {
    if (!file || dirty) return
    dirty = setTimeout(() => {
      dirty = 0
      try {
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, JSON.stringify([...devices.values()].map(({ ws, away, ...d }) => ({ ...d, chans: Object.fromEntries(d.chans) }))))
      } catch (e) { log(`push save: ${e.message}`) }
    }, 2000)
  }
  return {
    size: () => devices.size,
    register(ws, p, chans) {
      if (!p || typeof p.token !== 'string' || !TOKEN.test(p.token) || !TOPIC.test(p.topic ?? '') || !ID.test(p.id ?? '')) return
      const kinds = p.kinds && typeof p.kinds === 'object' ? p.kinds : {}
      const map = new Map([...chans].map(ch => [ch, kinds[ch] === 'dm' ? 'dm' : 'crew']))
      for (const [t, d] of devices) if (d.id === p.id && t !== p.token) devices.delete(t)
      devices.set(p.token, { token: p.token, topic: p.topic, sandbox: !!p.sandbox, id: p.id, lang: p.lang === 'en' ? 'en' : 'ro', chans: map, ws, away: false })
      ws.pushToken = p.token
      save()
    },
    away(ws, on) {
      const d = ws.pushToken && devices.get(ws.pushToken)
      if (d && d.ws === ws) d.away = !!on
    },
    gone(ws) {
      const d = ws.pushToken && devices.get(ws.pushToken)
      if (d && d.ws === ws) { d.ws = null; d.away = true }
    },
    async notify(m) {
      if (!send || m.k !== 'chat') return 0
      let n = 0
      for (const d of devices.values()) {
        const kind = d.chans.get(m.ch)
        if (!kind || d.id === m.from || (d.ws && !d.away)) continue
        const key = `${d.token}|${m.ch}`
        if (Date.now() - (last.get(key) ?? 0) < GAP_MS) continue
        last.set(key, Date.now())
        n++
        const nick = typeof m.nick === 'string' && m.nick.trim() ? m.nick.trim().slice(0, 40) : 'Nibiru Live'
        const r = await send({ device: d.token, topic: d.topic, sandbox: d.sandbox, collapse: m.ch, payload: { aps: { alert: { title: nick, body: TEXT[d.lang][kind] }, sound: 'default', 'thread-id': m.ch }, ch: m.ch, from: m.from, kind } })
        if (r.status === 410 || r.reason === 'BadDeviceToken' || r.reason === 'Unregistered' || r.reason === 'DeviceTokenNotForTopic') { devices.delete(d.token); save() }
        else if (r.status !== 200) log(`apns ${r.status} ${r.reason ?? ''}`)
      }
      return n
    },
  }
}
