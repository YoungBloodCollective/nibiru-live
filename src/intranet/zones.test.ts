import { describe, expect, it } from 'vitest'
import { atPlace, distTo, nearestZone, PLACES, zoneOf } from './zones'
import { ageBand, distBand, matchesTarget, offerExpired, spendBand, timeBand, type Offer, type Target } from './protocol'

describe('zone și loc', () => {
  it('terenul de padel BT e în Promenadă și centrul lui contează ca vizită', () => {
    const p = PLACES['nib-146']
    expect(p.rings.length).toBe(2)
    expect(p.zone).toBe('promenade')
    expect(atPlace(p.center, p)).toBe(true)
    expect(atPlace([p.center[0] + 80, p.center[1]], p)).toBe(false)
    expect(distTo([p.center[0] + 30, p.center[1] + 40], p)).toBe(50)
  })
  it('în afara festivalului nu există zonă', () => {
    expect(zoneOf([50000, 50000])).toBeNull()
    expect(zoneOf(null)).toBeNull()
  })
  it('zona cea mai apropiată', () => {
    expect(nearestZone([17, 70])).toBe('arena')
  })
  it('benzile de distanță, bani și timp', () => {
    expect([0, 10, 11, 20, 140, 500, 501].map(distBand)).toEqual([10, 10, 20, 20, 200, 500, null])
    expect([0, 49, 50, 299, 300].map(spendBand)).toEqual([0, 0, 1, 2, 3])
    expect([0, 59, 60, 200, 400].map(timeBand)).toEqual([0, 0, 1, 2, 3])
  })
  it('publicul unei activări', () => {
    const t: Target = { audience: 'radius', zone: 'promenade', radius: 200, sex: 'f', ages: [0, 1], spend: [2, 3], time: [], other: 'no', brand: 'BT' }
    const p = { zone: 'arena' as const, sx: 'f' as const, ab: 1, db: 200, sb: 2, tb: 1, ov: ['BT'] }
    expect(matchesTarget(p, t)).toBe(true)
    expect(matchesTarget({ ...p, db: 300 }, t)).toBe(false)
    expect(matchesTarget({ ...p, sb: 0 }, t)).toBe(false)
    expect(matchesTarget({ ...p, ov: ['Lidl'] }, t)).toBe(false)
    expect(matchesTarget({ ...p, ab: 3 }, t)).toBe(false)
    expect(matchesTarget({ ...p, zone: null, db: null }, { ...t, audience: 'all' })).toBe(true)
    expect(matchesTarget(p, { ...t, audience: 'mine' })).toBe(false)
  })
  it('activările pentru adulți nu ajung la 14–17 sau la cine n-are vârstă', () => {
    const t: Target = { audience: 'all', zone: 'promenade', sex: 'all', ages: [0, 1, 2, 3, 4], brand: 'Bere', adult: true }
    expect(matchesTarget({ zone: null, ab: 1 }, t)).toBe(true)
    expect(matchesTarget({ zone: null, ab: 0 }, t)).toBe(false)
    expect(matchesTarget({ zone: null }, t)).toBe(false)
    expect(matchesTarget({ zone: null, ab: 0 }, { ...t, adult: undefined })).toBe(true)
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
