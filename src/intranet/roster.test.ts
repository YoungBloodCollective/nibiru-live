import { beforeAll, describe, expect, it } from 'vitest'
import type { Offer } from './protocol'

const mem = new Map<string, string>()
Object.assign(globalThis, {
  location: new URL('http://localhost/'),
  localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) },
})
let useIntranet: typeof import('./state').useIntranet
beforeAll(async () => {
  ;({ useIntranet } = await import('./state'))
})
const offer = (id: string, sentAt: number, rev = 1) => ({ id, title: id, sentAt, rev }) as Offer

describe('activările pe care adminul nu le mai are', () => {
  it('lista adminului scoate activările vechi și nu le lasă să revină', () => {
    const st = useIntranet.getState()
    st.upsertOffer(offer('AC-1', 100))
    st.upsertOffer(offer('AC-2', 200))
    st.applyRoster([['AC-2', 200]], 1000)
    expect(Object.keys(useIntranet.getState().offers)).toEqual(['AC-2'])
    expect(useIntranet.getState().upsertOffer(offer('AC-1', 100))).toBe(false)
  })
  it('o activare nouă cu același cod o înlocuiește pe cea veche', () => {
    expect(useIntranet.getState().upsertOffer(offer('AC-1', 5000))).toBe(true)
    expect(useIntranet.getState().upsertOffer(offer('AC-1', 100, 9))).toBe(false)
  })
  it('o listă veche, retrimisă de alt telefon, nu șterge activările mai noi', () => {
    useIntranet.getState().applyRoster([], 900)
    useIntranet.getState().applyRoster([], 4000)
    expect(useIntranet.getState().offers['AC-1']?.sentAt).toBe(5000)
  })
})
