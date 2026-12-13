import { test } from 'node:test'
import assert from 'node:assert/strict'
import { startRelay } from './index.mjs'

const CH = '0123456789abcdef'
const open = url => new Promise((ok, fail) => { const ws = new WebSocket(url); ws.got = []; ws.onmessage = e => ws.got.push(JSON.parse(e.data)); ws.onopen = () => ok(ws); ws.onerror = fail })
const wait = ms => new Promise(r => setTimeout(r, ms))
const env = (id, ch = CH, extra = {}) => JSON.stringify({ v: 1, id, k: 'chat', from: 'a', nick: 'A', ts: Date.now(), ttl: 8, ch, iv: 'x', enc: 'y', ...extra })

test('trimite doar celor abonați la canal și păstrează mesajele pentru cine vine mai târziu', async () => {
  const r = await startRelay(0)
  const url = `ws://127.0.0.1:${r.port}`
  const a = await open(url), b = await open(url), c = await open(url)
  a.send(JSON.stringify({ sub: [CH] }))
  b.send(JSON.stringify({ sub: [CH] }))
  c.send(JSON.stringify({ sub: ['fedcba9876543210'] }))
  await wait(50)
  a.send(env('m1'))
  a.send(env('m1'))
  a.send(env('p1', 'public'))
  a.send(env('x1', 'fedcba9876543210'))
  a.send(env('old', CH, { ts: Date.now() - 4 * 60 * 60 * 1000 }))
  await wait(100)
  assert.deepEqual(b.got.map(m => m.id), ['m1'])
  assert.deepEqual(a.got, [])
  assert.deepEqual(c.got, [])
  const d = await open(url)
  d.send(JSON.stringify({ sub: [CH, 'not-a-channel'] }))
  await wait(100)
  assert.deepEqual(d.got.map(m => m.id), ['m1'])
  for (const ws of [a, b, c, d]) ws.close()
  await r.close()
})
