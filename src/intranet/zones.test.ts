import { describe, expect, it } from 'vitest'
import { atPlace, nearestZone, nextZones, PLACES, zoneOf } from './zones'
import { ageBand, offerExpired, type Offer } from './protocol'

describe('zone și loc', () => {
  it('terenul de padel BT e în Promenadă și centrul lui contează ca vizită', () => {
    const p = PLACES['nib-146']
    expect(p.rings.length).toBe(2)
    expect(p.zone).toBe('promenade')
    expect(atPlace(p.center, p)).toBe(true)
    expect(atPlace([p.center[0] + 80, p.center[1]], p)).toBe(false)
  })
  it('în afara festivalului nu există zonă', () => {
    expect(zoneOf([50000, 50000])).toBeNull()
    expect(zoneOf(null)).toBeNull()
  })
  it('zona următoare include zona proprie și cea mai apropiată', () => {
    const n = nextZones('promenade')
    expect(n[0]).toBe('promenade')
    expect(n).toHaveLength(2)
    expect(n[1]).not.toBe('promenade')
    expect(nearestZone([17, 70])).toBe('arena')
  })
  it('oferta expiră doar dacă are termen', () => {
    const o = { until: 1000 } as Offer
    expect(offerExpired(o, 999)).toBe(false)
    expect(offerExpired(o, 1001)).toBe(true)
    expect(offerExpired({ until: 0 } as Offer, 1e15)).toBe(false)
  })
  it('grupele de vârstă', () => {
    expect([16, 20, 30, 40, 60].map(ageBand)).toEqual([0, 1, 2, 3, 4])
  })
})
