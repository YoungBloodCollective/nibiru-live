import { describe, expect, it } from 'vitest'
import { kalman, placeFromFix, resetFilter } from './location'
import { inVenue, type XZ } from '../geo/geo'

const GATE: XZ = [145.8, 164.6]

function noise(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296 - 0.5
  }
}

describe('locație live', () => {
  it('în afara festivalului pornește de la intrare și urmează mișcarea reală', () => {
    resetFilter()
    const far: XZ = [50000, 50000]
    expect(inVenue(far)).toBe(false)
    const a = placeFromFix(far, 5, null, 0)
    expect(a.relative).toBe(true)
    expect(a.pos[0]).toBeCloseTo(GATE[0])
    expect(a.pos[1]).toBeCloseTo(GATE[1])
    const b = placeFromFix([far[0] + 12, far[1] - 4], 5, a.pos, 10_000)
    expect(Math.abs(b.pos[0] - (GATE[0] + 12))).toBeLessThan(1)
    expect(Math.abs(b.pos[1] - (GATE[1] - 4))).toBeLessThan(1)
  })

  it('la festival folosește poziția reală', () => {
    resetFilter()
    expect(inVenue(GATE)).toBe(true)
    const r = placeFromFix(GATE, 5, null, 0)
    expect(r.relative).toBe(false)
    expect(r.pos).toEqual(GATE)
  })

  it('pe loc, cu GPS imprecis, pinul tremură mult mai puțin decât GPS-ul', () => {
    resetFilter()
    const rnd = noise(7)
    let rawErr = 0
    let outErr = 0
    for (let i = 0; i < 120; i++) {
      const z: XZ = [rnd() * 30, rnd() * 30]
      const out = kalman(z, 15, i * 1000)
      if (i >= 20) {
        rawErr += Math.hypot(z[0], z[1])
        outErr += Math.hypot(out[0], out[1])
      }
    }
    expect(outErr / rawErr).toBeLessThan(0.45)
  })

  it('la mers, pinul ține pasul cu omul', () => {
    resetFilter()
    const rnd = noise(11)
    let err = 0
    for (let i = 0; i <= 60; i++) {
      const truth: XZ = [1.4 * i, 0]
      const out = kalman([truth[0] + rnd() * 16, truth[1] + rnd() * 16], 10, i * 1000)
      if (i >= 20) err += Math.hypot(out[0] - truth[0], out[1] - truth[1])
    }
    expect(err / 41).toBeLessThan(4)
  })

  it('un salt izolat de GPS e ignorat, unul repetat e acceptat', () => {
    resetFilter()
    for (let i = 0; i < 10; i++) kalman([0, 0], 5, i * 1000)
    const spike = kalman([250, 0], 5, 10_000)
    expect(Math.abs(spike[0])).toBeLessThan(5)
    kalman([250, 0], 5, 11_000)
    const moved = kalman([250, 0], 5, 12_000)
    expect(moved[0]).toBeGreaterThan(200)
  })
})
