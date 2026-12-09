import { describe, expect, it } from 'vitest'
import { ACTIVITIES } from './activities'
import { CHALLENGES } from './challenges'
import { FOOD } from './food'
import { BOUNDS } from './layout'
import { DAYS, LINEUP } from './lineup'
import { CATEGORY, POI_BY_ID, POIS, STAGE_IDS } from './venue'

const dup = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i)
const strings = (v: unknown, out: string[] = []): string[] => {
  if (typeof v === 'string') out.push(v)
  else if (v && typeof v === 'object') Object.values(v).forEach(x => strings(x, out))
  return out
}

describe('POI-uri', () => {
  it('sunt cel puțin 60', () => expect(POIS.length).toBeGreaterThanOrEqual(60))
  it('au ID-uri unice', () => expect(dup(POIS.map(p => p.id))).toEqual([]))
  it('au nume și categorie validă', () => {
    for (const p of POIS) {
      expect(p.name.trim(), p.id).not.toBe('')
      expect(CATEGORY[p.cat], `${p.id} are categoria ${p.cat}`).toBeDefined()
    }
  })
  it('au coordonate în limitele hărții', () => {
    for (const p of POIS) {
      const [x, z] = p.pos
      expect(x >= BOUNDS.minX && x <= BOUNDS.maxX && z >= BOUNDS.minZ && z <= BOUNDS.maxZ, `${p.id} (${p.name}) e la ${x}, ${z}`).toBe(true)
    }
  })
  it('scenele din program există și sunt scene', () => {
    for (const id of STAGE_IDS) expect(POI_BY_ID[id]?.cat, id).toBe('stage')
  })
})

describe('Program', () => {
  it('are ID-uri unice', () => expect(dup(LINEUP.map(s => s.id))).toEqual([]))
  it('folosește doar scene existente și zile valide', () => {
    for (const s of LINEUP) {
      expect(STAGE_IDS, s.id).toContain(s.stageId)
      expect(s.day >= 0 && s.day < DAYS.length, s.id).toBe(true)
    }
  })
  it('fiecare slot începe înainte să se termine', () => {
    for (const s of LINEUP) expect(s.start < s.end, `${s.id} ${s.artist}`).toBe(true)
  })
  it('nu are sloturi suprapuse pe aceeași scenă și zi', () => {
    for (const stage of STAGE_IDS) for (let day = 0; day < DAYS.length; day++) {
      const sets = LINEUP.filter(s => s.stageId === stage && s.day === day).sort((a, b) => a.start - b.start)
      expect(sets.length, `${stage} ziua ${day}`).toBeGreaterThan(0)
      for (let i = 1; i < sets.length; i++) expect(sets[i].start >= sets[i - 1].end, `${sets[i - 1].artist} și ${sets[i].artist}`).toBe(true)
    }
  })
})

describe('Provocări la sponsori', () => {
  it('au ID-uri și coduri unice', () => {
    expect(dup(CHALLENGES.map(c => c.id))).toEqual([])
    expect(dup(CHALLENGES.map(c => c.rewardCode))).toEqual([])
  })
  it('au coduri de forma NIBIRU-XXXX', () => {
    for (const c of CHALLENGES) expect(c.rewardCode, c.id).toMatch(/^NIBIRU-[A-Z0-9]+$/)
  })
  it('sunt legate de locații existente, o singură provocare pe locație', () => {
    const ids = CHALLENGES.flatMap(c => c.poiIds)
    for (const id of ids) expect(POI_BY_ID[id], id).toBeDefined()
    expect(dup(ids)).toEqual([])
  })
  it('roțile au 6 segmente, iar primul câștigă', () => {
    for (const c of CHALLENGES.filter(c => c.type === 'wheel')) {
      expect(c.segments?.length, c.id).toBe(6)
      expect(c.segments?.[0].isWin, c.id).toBe(true)
    }
  })
  it('stampilele cer câte o vizită la fiecare stand', () => {
    for (const c of CHALLENGES.filter(c => c.type === 'stamp')) expect(c.requiredStamps, c.id).toBe(c.poiIds.length)
  })
})

describe('Food', () => {
  it('standurile există și sunt food', () => {
    for (const f of FOOD) expect(POI_BY_ID[f.poiId]?.cat, f.poiId).toBe('food')
    expect(dup(FOOD.map(f => f.poiId))).toEqual([])
  })
  it('au meniu de 3 produse cu prețuri plauzibile', () => {
    for (const f of FOOD) {
      expect(f.menu.length, f.poiId).toBe(3)
      expect(dup(f.menu.map(i => i.id)), f.poiId).toEqual([])
      for (const i of f.menu) expect(Number.isFinite(i.price) && i.price > 0 && i.price <= 200, `${f.poiId} ${i.name}: ${i.price} lei`).toBe(true)
    }
  })
  it('au timp de preparare și oră de deschidere valide', () => {
    for (const f of FOOD) {
      expect(f.prepMinutes > 0 && f.prepMinutes <= 60, f.poiId).toBe(true)
      if (f.opensAt !== undefined) expect(f.opensAt >= 0 && f.opensAt < 27 * 60, f.poiId).toBe(true)
    }
  })
})

describe('Activități', () => {
  it('sunt legate de locații existente', () => {
    for (const a of ACTIVITIES) expect(POI_BY_ID[a.poiId], a.poiId).toBeDefined()
    expect(dup(ACTIVITIES.map(a => a.poiId))).toEqual([])
  })
  it('au 3 încercări și un clasament de 5 jucători', () => {
    for (const a of ACTIVITIES) {
      expect(a.maxAttempts, a.poiId).toBe(3)
      expect(a.seed.length, a.poiId).toBe(5)
    }
  })
  it('au datele cerute de tipul jocului', () => {
    for (const a of ACTIVITIES) {
      if (a.type === 'wheel') expect(a.segments?.length, a.poiId).toBe(6)
      if (a.type === 'quiz') {
        expect(a.quiz?.length, a.poiId).toBeGreaterThan(0)
        for (const q of a.quiz ?? []) expect(q.answer >= 0 && q.answer < q.options.length, q.q).toBe(true)
      }
    }
  })
})

describe('Texte', () => {
  it('nu au emoji sau linii de dialog în datele demo', () => {
    const all = strings([CHALLENGES, FOOD, ACTIVITIES, LINEUP, CATEGORY, POIS.map(p => [p.name, p.sub, p.desc])])
    const bad = all.filter(s => /—|\p{Extended_Pictographic}/u.test(s))
    expect(bad).toEqual([])
  })
})
