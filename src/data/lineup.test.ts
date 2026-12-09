import { describe, expect, it } from 'vitest'
import { EVENT, fmtTime, stageNowNext } from './lineup'

const at = (h: number, m = 0) => ({ day: EVENT.demoDay, minutes: (h < 12 ? h + 24 : h) * 60 + m, simulated: true })

describe('stageNowNext', () => {
  it('la 21:00 pe Main Stage cântă Nova Kid și urmează Supernova Club', () => {
    const r = stageNowNext('nib-155', at(21))
    expect(r.current?.artist).toBe('Nova Kid')
    expect(r.next?.artist).toBe('Supernova Club')
  })
  it('în pauza dintre seturi nu e nimic live, dar știe ce urmează', () => {
    const r = stageNowNext('nib-155', at(22, 5))
    expect(r.current).toBeNull()
    expect(r.next?.start).toBe(22 * 60 + 15)
  })
  it('după ultimul set scena e închisă', () => {
    const r = stageNowNext('nib-155', at(2, 30))
    expect(r.current).toBeNull()
    expect(r.next).toBeNull()
  })
})

describe('fmtTime', () => {
  it('formatează orele de după miezul nopții', () => {
    expect(fmtTime(21 * 60 + 5)).toBe('21:05')
    expect(fmtTime(25 * 60 + 15)).toBe('01:15')
  })
})
