import { describe, expect, it, vi } from 'vitest'
import { DemoDataSource, fanout, NibiruDataSource, type EventSink } from './source'
import { POIS } from './venue'
import { LINEUP } from './lineup'
import type { BusEvent } from '../state/bus'

describe('DataSource', () => {
  const demo = new DemoDataSource(() => 0)
  it('DemoDataSource întoarce datele locale', async () => {
    expect(await demo.getPois()).toBe(POIS)
    expect(await demo.getStageSlots()).toBe(LINEUP)
    expect((await demo.getEvent()).demoStart).toBe(21 * 60)
    expect((await demo.getChallenges()).length).toBeGreaterThan(0)
    expect((await demo.getFoodStands()).length).toBeGreaterThan(0)
  })
  it('clasamentul are 5 jucători seed pentru o activitate și e gol pentru un id necunoscut', async () => {
    const [first] = (await import('./activities')).ACTIVITIES
    expect(await demo.getLeaderboard(first.poiId)).toHaveLength(5)
    expect(await demo.getLeaderboard('nu-exista')).toEqual([])
  })
  it('NibiruDataSource e un stub care spune unde sunt pașii de integrare', async () => {
    await expect(new NibiruDataSource('https://nibiru.net').getPois()).rejects.toThrow(/HANDOFF\.md/)
  })
})

describe('EventSink', () => {
  it('fanout trimite fiecare eveniment la toate destinațiile', () => {
    const a: EventSink = { send: vi.fn() }
    const b: EventSink = { send: vi.fn() }
    const e: BusEvent = { type: 'event', name: 'order_created', poiId: 'x', clock: 1260, ts: 1 }
    fanout(a, b).send(e)
    expect(a.send).toHaveBeenCalledWith(e)
    expect(b.send).toHaveBeenCalledWith(e)
  })
})
