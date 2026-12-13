import { beforeAll, describe, expect, it } from 'vitest'

const mem = new Map<string, string>()
Object.assign(globalThis, {
  location: new URL('http://localhost/'),
  localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) },
})
let isFreshMsg: typeof import('./squad').isFreshMsg
beforeAll(async () => { ({ isFreshMsg } = await import('./squad')) })

describe('banner doar pentru mesaje noi și necitite', () => {
  const now = 1_800_000_000_000
  it('mesaj nou, necitit, de acum un minut: da', () => {
    expect(isFreshMsg([], {}, { id: 'a', ts: now - 60_000 }, 'crew', now)).toBe(true)
  })
  it('mesaj deja primit (retrimis de releu sau din memoria mesh-ului): nu', () => {
    expect(isFreshMsg([{ id: 'a' }], {}, { id: 'a', ts: now - 60_000 }, 'crew', now)).toBe(false)
  })
  it('mesaj citit deja în conversația lui: nu', () => {
    expect(isFreshMsg([], { radu: now - 30_000 }, { id: 'a', ts: now - 60_000 }, 'radu', now)).toBe(false)
    expect(isFreshMsg([], { crew: now - 30_000 }, { id: 'a', ts: now - 60_000 }, 'radu', now)).toBe(true)
  })
  it('mesaj mai vechi de 30 de minute: nu', () => {
    expect(isFreshMsg([], {}, { id: 'a', ts: now - 31 * 60_000 }, 'crew', now)).toBe(false)
  })
})
