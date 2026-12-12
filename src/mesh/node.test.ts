import { describe, expect, it } from 'vitest'
import { MeshNode } from './node'
import { deriveSquad } from './crypto'
import type { Envelope, Transport } from './types'

class Wire implements Transport {
  name = 'w'
  out: string[] = []
  async start() {}
  async stop() {}
  send(d: string) { this.out.push(d) }
  linkCount() { return 1 }
}

describe('mesh: poziții', () => {
  it('o poziție mai veche decât cea știută nu mai e livrată și nici retransmisă', async () => {
    const key = await deriveSquad('ABCD-EFGH')
    const got: number[] = []
    const a = new MeshNode({ id: 'a', nick: 'A' }, { onDeliver: () => undefined, onLinks: () => undefined, onStatus: () => undefined })
    const b = new MeshNode({ id: 'b', nick: 'B' }, { onDeliver: d => got.push((d.body as { x: number }).x), onLinks: () => undefined, onStatus: () => undefined })
    a.setSquad(key)
    b.setSquad(key)
    const wa = new Wire()
    const wb = new Wire()
    await a.addTransport(wa)
    await b.addTransport(wb)
    const old = (await a.publish('loc', { x: 1, z: 0, acc: 5, color: '#fff' }))!
    await new Promise(r => setTimeout(r, 5))
    const fresh = (await a.publish('loc', { x: 2, z: 0, acc: 5, color: '#fff' }))!
    b.onData('w', 'a', JSON.stringify(fresh))
    b.onData('w', 'a', JSON.stringify(old as Envelope))
    await new Promise(r => setTimeout(r, 50))
    expect(got).toEqual([2])
    expect(wb.out.length).toBe(1)
  })
})
