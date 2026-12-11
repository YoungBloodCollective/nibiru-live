import { describe, expect, it } from 'vitest'
import { funnel, pct } from './insights'
import { matches, norm, words } from '../data/search'
import { pickupTime } from '../data/food'

describe('insights', () => {
  it('funnelul adună acțiunile și finalizările, comanda numără la ambele', () => {
    const f = funnel({ map_open: 3, poi_open: 5, reminder_set: 1, challenge_start: 2, challenge_complete: 1, order_created: 1 })
    expect(f.map(x => x.v)).toEqual([3, 5, 4, 2])
  })
  it('funnel gol după reset', () => {
    expect(funnel({}).map(x => x.v)).toEqual([0, 0, 0, 0])
  })
  it('conversia e rotunjită și nu împarte la zero', () => {
    expect(pct(1, 3)).toBe('33%')
    expect(pct(1, 0)).toBe('–')
  })
})

describe('căutare', () => {
  it('ignoră diacriticele și majusculele', () => {
    expect(norm('Șaorma Țară Ăla Îî Ââ')).toBe('saorma tara ala ii aa')
    expect(matches('Hartă Scenă', words('harta scena'))).toBe(true)
  })
  it('toate cuvintele trebuie să apară, în orice ordine', () => {
    expect(matches('Main Stage Scenă', words('stage main'))).toBe(true)
    expect(matches('Main Stage', words('main food'))).toBe(false)
    expect(words('   ')).toEqual([])
  })
})

describe('precomandă', () => {
  it('ora de ridicare = acum + coadă + preparare + 2 min', () => {
    expect(pickupTime(21 * 60, 10, 6)).toBe(21 * 60 + 18)
  })
})
