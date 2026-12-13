import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Offer, Profile } from '../intranet/protocol'
import type { ZoneId } from '../intranet/zones'

export const NOTIF_LIMIT = 50
export const HOME_ZONE: ZoneId = 'promenade'

export interface RealCounts { received: number; receivedAt: number[]; visitAt: number[] }

export interface Seen { sx?: 'f' | 'm'; ab?: number; sb?: number; tb?: number }

export interface AdminOffer {
  offer: Offer
  reach: number
  endedAt?: number
  notes?: Note[]
  real: RealCounts
  seen: Record<string, Seen>
}

export interface Note { id: string; at: number; text: string }

export interface Stay { from: number; to: number }

interface AdminState {
  day: string
  notifUsed: number
  offers: AdminOffer[]
  realVisits: { at: number; min: number; sid?: string }[]
  stays: Record<string, Stay[]>
  selected: string | null
  rollDay(): void
  addOffer(o: AdminOffer): void
  removeOffer(id: string): void
  patchOffer(id: string, f: (o: AdminOffer) => AdminOffer): void
  setStays(sid: string, list: Stay[]): void
  select(id: string | null): void
  addRealVisit(at: number, min: number, sid?: string): void
}

export const dayKey = (ts = Date.now()) => {
  const d = new Date(ts)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

export const useAdmin = create<AdminState>()(
  persist(
    (set, get) => ({
      day: dayKey(),
      notifUsed: 0,
      offers: [],
      realVisits: [],
      stays: {},
      selected: null,
      rollDay: () => {
        const today = dayKey()
        if (get().day === today) return
        set({ day: today, notifUsed: 0, offers: [], realVisits: [], stays: {}, selected: null })
      },
      addOffer: o => set({ offers: [o, ...get().offers], notifUsed: get().notifUsed + 1, selected: o.offer.id }),
      removeOffer: id => set({ offers: get().offers.filter(o => o.offer.id !== id), selected: get().selected === id ? null : get().selected }),
      setStays: (sid, list) => set({ stays: { ...get().stays, [sid]: list.slice(-20) } }),
      patchOffer: (id, f) => set({ offers: get().offers.map(o => (o.offer.id === id ? f(o) : o)) }),
      select: selected => set({ selected }),
      addRealVisit: (at, min, sid) => set({ realVisits: [...get().realVisits, { at, min, sid }].slice(-2000) }),
    }),
    { name: 'nibiru-live:admin:v3', partialize: ({ day, notifUsed, offers, realVisits, stays, selected }) => ({ day, notifUsed, offers, realVisits, stays, selected }) },
  ),
)

export interface Ping extends Profile { sid: string; at: number }

interface LiveState {
  pings: Ping[]
  lastEvtAt: number
  relayWasUp: boolean
  lostAt: number
  optedOut: number
  addPing(p: Ping): void
  touch(): void
  setRelay(up: boolean): void
  optOut(): void
}

export const useLive = create<LiveState>()((set, get) => ({
  pings: [],
  lastEvtAt: 0,
  relayWasUp: false,
  lostAt: 0,
  optedOut: 0,
  addPing: p => set({ pings: [...get().pings.filter(x => x.at > Date.now() - 70 * 60_000), p] }),
  touch: () => set({ lastEvtAt: Date.now() }),
  setRelay: up => {
    const s = get()
    if (up) { if (!s.relayWasUp || s.lostAt) set({ relayWasUp: true, lostAt: 0 }) }
    else if (s.relayWasUp && !s.lostAt) set({ lostAt: Date.now() })
  },
  optOut: () => set({ optedOut: get().optedOut + 1 }),
}))

export function peopleAt(pings: Ping[], at: number, zones: ZoneId[] | 'any' = [HOME_ZONE], window = 60_000) {
  const last = new Map<string, Ping>()
  for (const p of pings) if (p.at <= at && p.at > at - window && (zones === 'any' || (p.zone !== null && zones.includes(p.zone))) && (last.get(p.sid)?.at ?? 0) <= p.at) last.set(p.sid, p)
  return [...last.values()]
}

export function presentAt(pings: Ping[], at: number, zones: ZoneId[] | 'any' = [HOME_ZONE]) {
  return peopleAt(pings, at, zones).length
}
