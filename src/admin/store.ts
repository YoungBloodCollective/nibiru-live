import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Offer } from '../intranet/protocol'
import type { ZoneId } from '../intranet/zones'

export const ACTIVATION_BUDGET = 10_000
export const NOTIF_LIMIT = 5
export const HOME_ZONE: ZoneId = 'promenade'

export interface RealCounts { received: number; conversions: number; visitAt: number[] }

export interface AdminOffer {
  offer: Offer
  sim: boolean
  simReach: number
  reach: number
  budget: number
  endedAt?: number
  real: RealCounts
}

export interface HistoryRow { id: string; title: { ro: string; en: string }; sentAt: number; received: number; came: number; conv: number }

interface AdminState {
  day: string
  simOn: boolean
  notifUsed: number
  offers: AdminOffer[]
  history: HistoryRow[]
  realVisits: { at: number; min: number }[]
  selected: string | null
  setSimOn(v: boolean): void
  rollDay(): void
  addOffer(o: AdminOffer): void
  patchOffer(id: string, f: (o: AdminOffer) => AdminOffer): void
  select(id: string | null): void
  addRealVisit(at: number, min: number): void
}

export const dayKey = (ts = Date.now()) => {
  const d = new Date(ts)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

function seedHistory(now: number): HistoryRow[] {
  return [
    { id: 'OF-2038', title: { ro: 'Lecție de padel', en: 'Padel lesson' }, sentAt: now - 147 * 60_000, received: 386, came: 97, conv: 31 },
    { id: 'OF-2031', title: { ro: 'Turneu de seară', en: 'Evening tournament' }, sentAt: now - 252 * 60_000, received: 94, came: 12, conv: 3 },
  ]
}

export const useAdmin = create<AdminState>()(
  persist(
    (set, get) => ({
      day: dayKey(),
      simOn: true,
      notifUsed: 2,
      offers: [],
      history: seedHistory(Date.now()),
      realVisits: [],
      selected: null,
      setSimOn: simOn => set({ simOn }),
      rollDay: () => {
        const today = dayKey()
        if (get().day === today) return
        set({ day: today, notifUsed: 2, offers: [], history: seedHistory(Date.now()), realVisits: [], selected: null })
      },
      addOffer: o => set({ offers: [o, ...get().offers], notifUsed: get().notifUsed + 1, selected: o.offer.id }),
      patchOffer: (id, f) => set({ offers: get().offers.map(o => (o.offer.id === id ? f(o) : o)) }),
      select: selected => set({ selected }),
      addRealVisit: (at, min) => set({ realVisits: [...get().realVisits, { at, min }].slice(-2000) }),
    }),
    { name: 'nibiru-live:admin', partialize: ({ day, simOn, notifUsed, offers, history, realVisits, selected }) => ({ day, simOn, notifUsed, offers, history, realVisits, selected }) },
  ),
)

export interface Ping { sid: string; zone: ZoneId | null; at: number }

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

export function presentAt(pings: Ping[], at: number, zones: ZoneId[] | 'any' = [HOME_ZONE]) {
  const sids = new Set<string>()
  for (const p of pings) if (p.at <= at && p.at > at - 60_000 && (zones === 'any' || (p.zone !== null && zones.includes(p.zone)))) sids.add(p.sid)
  return sids.size
}
