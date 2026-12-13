import { beforeAll, describe, expect, it } from 'vitest'
import type { Offer } from './protocol'

const mem = new Map<string, string>()
Object.assign(globalThis, {
  location: new URL('http://localhost/'),
  localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) },
})
let nativeOffers: typeof import('./engine').nativeOffers
let useIntranet: typeof import('./state').useIntranet
beforeAll(async () => {
  ;({ nativeOffers } = await import('./engine'))
  ;({ useIntranet } = await import('./state'))
})

const base: Offer = { id: 'a', brand: 'BT', title: 'Meci', poiId: 'nib-146', place: { ro: 'Terenul de padel BT', en: 'BT padel court' }, zone: 'promenade', prize: 'Tricou', minutes: 3, sentAt: Date.now(), until: 0, audience: 'all', sex: 'all', ages: [], status: 'active', speed: 1, rev: 1 }

describe('notificări cu aplicația închisă', () => {
  it('fiecare activare pleacă spre iOS cu felul ei: pentru toți, pe zonă sau pe rază', () => {
    useIntranet.setState({ consent: 'yes', offersOn: true, bgZones: true, visits: [], sent: {}, offers: {
      a: base,
      b: { ...base, id: 'b', audience: 'mine' },
      c: { ...base, id: 'c', audience: 'radius', radius: 50 },
      d: { ...base, id: 'd', audience: 'radius', radius: 300 },
      e: { ...base, id: 'e', status: 'stopped' },
    } })
    const out = Object.fromEntries(nativeOffers().map(o => [o.id, o]))
    expect(Object.keys(out).sort()).toEqual(['a', 'b', 'c', 'd'])
    expect(out.a.kind).toBe('all')
    expect(out.a.body).toContain('Activare nouă')
    expect(out.b.kind).toBe('zone')
    expect(out.c).toMatchObject({ kind: 'radius', r: 100 })
    expect(out.d.r).toBe(300)
    expect(out.c.lat).toBeCloseTo(43.965, 2)
    expect(out.c.lon).toBeCloseTo(28.643, 2)
  })
  it('o activare anunțată deja în aplicație nu mai vine și ca notificare', () => {
    useIntranet.setState({ sent: { 'c:near': true } })
    expect(nativeOffers().map(o => o.id)).not.toContain('c')
  })
  it('fără acordul pentru fundal nu pleacă nimic', () => {
    useIntranet.setState({ bgZones: false })
    expect(nativeOffers()).toEqual([])
  })
})
