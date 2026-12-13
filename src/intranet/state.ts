import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Offer } from './protocol'
import type { ZoneId } from './zones'

export interface Visit { offerId: string; brand: string; title: string; place: { ro: string; en: string }; zone: ZoneId; at: number; minutes: number; prize: string; pending: boolean }

export type CrewView = 'inbox' | 'zones' | 'chat' | 'setup' | 'join' | 'contact' | 'consent'

interface IntranetState {
  consent: 'yes' | 'no' | null
  offersOn: boolean
  incognito: boolean
  bgZones: boolean
  visits: Visit[]
  offers: Record<string, Offer>
  dwell: Record<string, number>
  sent: Record<string, boolean>
  seenZones: ZoneId[]
  demo: { age: number; sex: 'f' | 'm' }
  wallet: { day: string; lei: number }
  arrived: { day: string; at: number }
  bannerClosed: Record<string, boolean>
  offerOpen: string | null
  crewView: CrewView
  chatWith: string | null
  pendingContact: string | null
  returnTo: string | null
  setConsent(c: 'yes' | 'no'): void
  setOffersOn(v: boolean): void
  setIncognito(v: boolean): void
  setBgZones(v: boolean): void
  upsertOffer(o: Offer): boolean
  removeOffer(id: string): void
  gone: Record<string, number>
  rosterAt: number
  applyRoster(list: [string, number][], at: number): void
  today(now: number): { lei: number; at: number }
  addDwell(id: string, sec: number): number
  addVisit(v: Visit): void
  markSent(key: string): void
  flushPending(): void
  seeZone(z: ZoneId): void
  closeBanner(key: string): void
  openOffer(id: string | null): void
  setCrewView(v: CrewView, chatWith?: string | null): void
  setPendingContact(p: string | null): void
  setReturnTo(id: string | null): void
}

const Q = new URLSearchParams(location.search)
const PROFIL = Q.get('profil')?.replace(/[^a-z0-9-]/gi, '').slice(0, 20) ?? ''

export const useIntranet = create<IntranetState>()(
  persist(
    (set, get) => ({
      consent: null,
      offersOn: true,
      incognito: false,
      bgZones: false,
      visits: [],
      offers: {},
      gone: {},
      rosterAt: 0,
      dwell: {},
      sent: {},
      seenZones: [],
      demo: { age: 18 + Math.floor(Math.random() * 14), sex: Math.random() < 0.5 ? 'f' : 'm' },
      wallet: { day: '', lei: 0 },
      arrived: { day: '', at: 0 },
      bannerClosed: {},
      offerOpen: null,
      crewView: 'inbox',
      chatWith: null,
      pendingContact: null,
      returnTo: null,
      setConsent: consent => set({ consent }),
      setOffersOn: offersOn => set({ offersOn }),
      setIncognito: incognito => set({ incognito }),
      setBgZones: bgZones => set({ bgZones }),
      upsertOffer: o => {
        if (get().gone[o.id] === o.sentAt) return false
        const cur = get().offers[o.id]
        if (cur && (cur.sentAt === o.sentAt ? cur.rev >= o.rev : cur.sentAt > o.sentAt)) return false
        set({ offers: { ...get().offers, [o.id]: o } })
        return true
      },
      removeOffer: id => {
        const cur = get().offers[id]
        if (!cur) return
        set({ offers: Object.fromEntries(Object.entries(get().offers).filter(([k]) => k !== id)), gone: { ...get().gone, [id]: cur.sentAt }, offerOpen: get().offerOpen === id ? null : get().offerOpen })
      },
      applyRoster: (list, at) => {
        if (at <= get().rosterAt) return
        const keep = new Set(list.map(([id, sentAt]) => `${id}:${sentAt}`))
        const drop = Object.values(get().offers).filter(o => o.sentAt < at && !keep.has(`${o.id}:${o.sentAt}`))
        const gone = { ...get().gone }
        for (const o of drop) gone[o.id] = o.sentAt
        const offerOpen = get().offerOpen
        set({ rosterAt: at, gone, offers: Object.fromEntries(Object.entries(get().offers).filter(([, o]) => !drop.includes(o))), offerOpen: offerOpen && drop.some(o => o.id === offerOpen) ? null : offerOpen })
      },
      today: now => {
        const d = new Date(now)
        const day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
        let { wallet, arrived } = get()
        if (wallet.day !== day) wallet = { day, lei: Math.round(Math.random() < 0.2 ? Math.random() * 40 : 40 + Math.random() * 380) }
        if (arrived.day !== day) arrived = { day, at: now }
        if (wallet !== get().wallet || arrived !== get().arrived) set({ wallet, arrived })
        return { lei: wallet.lei, at: arrived.at }
      },
      addDwell: (id, sec) => {
        const v = (get().dwell[id] ?? 0) + sec
        set({ dwell: { ...get().dwell, [id]: v } })
        return v
      },
      addVisit: v => set({ visits: [v, ...get().visits.filter(x => x.offerId !== v.offerId)] }),
      markSent: key => set({ sent: { ...get().sent, [key]: true } }),
      flushPending: () => { if (get().visits.some(v => v.pending)) set({ visits: get().visits.map(v => ({ ...v, pending: false })) }) },
      seeZone: z => { if (!get().seenZones.includes(z)) set({ seenZones: [...get().seenZones, z] }) },
      closeBanner: key => set({ bannerClosed: { ...get().bannerClosed, [key]: true } }),
      openOffer: offerOpen => set({ offerOpen }),
      setCrewView: (crewView, chatWith = null) => set({ crewView, chatWith }),
      setPendingContact: pendingContact => set({ pendingContact }),
      setReturnTo: returnTo => set({ returnTo }),
    }),
    {
      name: `nibiru-live:intranet${PROFIL ? `:${PROFIL}` : ''}`,
      partialize: s => ({ consent: s.consent, offersOn: s.offersOn, incognito: s.incognito, bgZones: s.bgZones, visits: s.visits, offers: s.offers, gone: s.gone, rosterAt: s.rosterAt, dwell: s.dwell, sent: s.sent, seenZones: s.seenZones, demo: s.demo, wallet: s.wallet, arrived: s.arrived, bannerClosed: s.bannerClosed }),
    },
  ),
)
