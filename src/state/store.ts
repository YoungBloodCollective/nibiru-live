import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { XZ } from '../geo/geo'
import type { Category } from '../data/venue'

export type Tab = 'map' | 'now' | 'plan' | 'program'

export interface Reward { challengeId: string; poiId: string; label: string; code: string; win: boolean; ts: number }
export interface Stamp { challengeId: string; poiId: string; ts: number }

export interface Me {
  pos: XZ | null
  acc: number
  source: 'gps' | 'demo' | 'none'
  heading?: number
  outside?: boolean
}

interface State {
  tab: Tab
  selected: { type: 'poi'; id: string } | null
  route: { to: XZ; label: string } | null
  filters: Category[]
  view: '3d' | '2d'
  me: Me
  demo: boolean
  flyTo: { pos: XZ; zoom?: number; nonce: number } | null
  lod: number
  toast: { text: string; nonce: number } | null
  lite: boolean
  favSets: string[]
  rewards: Reward[]
  stamps: Stamp[]
  spins: Record<string, number>
  insights: Record<string, number>
  challenge: string | null
  stageFilter: string
  showToast(text: string): void
  setTab(t: Tab): void
  select(s: State['selected']): void
  setRoute(r: State['route']): void
  setFilters(f: Category[]): void
  toggleFilter(c: Category): void
  setView(v: '3d' | '2d'): void
  setMe(m: Partial<Me>): void
  fly(pos: XZ, zoom?: number): void
  setLite(v: boolean): void
  toggleFav(id: string): void
  addReward(r: Reward): void
  addStamp(s: Stamp): boolean
  spin(challengeId: string): number
  track(event: string): void
  openChallenge(poiId: string | null): void
  openProgram(stageId: string): void
  resetDemo(): void
}

export const DEFAULT_FILTERS: Category[] = ['stage', 'sponsor', 'wc', 'entry', 'medic']

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      tab: 'map',
      selected: null,
      route: null,
      filters: DEFAULT_FILTERS,
      view: '3d',
      me: { pos: null, acc: 0, source: 'none' },
      demo: true,
      flyTo: null,
      lod: 1,
      toast: null,
      lite: false,
      favSets: [],
      rewards: [],
      stamps: [],
      spins: {},
      insights: {},
      challenge: null,
      stageFilter: 'all',
      showToast: text => set({ toast: { text, nonce: Math.random() } }),
      setTab: tab => set(tab === get().tab ? { tab } : { tab, challenge: null }),
      select: selected => set({ selected }),
      setRoute: route => set({ route }),
      setFilters: filters => set({ filters }),
      toggleFilter: c => set({ filters: get().filters.includes(c) ? get().filters.filter(x => x !== c) : [...get().filters, c] }),
      setView: view => set({ view }),
      setMe: m => set({ me: { ...get().me, ...m } }),
      fly: (pos, zoom) => set({ flyTo: { pos, zoom, nonce: Math.random() } }),
      setLite: lite => set({ lite }),
      toggleFav: id => {
        const on = !get().favSets.includes(id)
        set({ favSets: on ? [...get().favSets, id] : get().favSets.filter(x => x !== id) })
        if (on) get().track('reminder_set')
      },
      addReward: r => set({ rewards: [...get().rewards.filter(x => !(x.challengeId === r.challengeId && !x.win)), r] }),
      addStamp: st => {
        if (get().stamps.some(x => x.challengeId === st.challengeId && x.poiId === st.poiId)) return false
        set({ stamps: [...get().stamps, st] })
        return true
      },
      spin: id => {
        const n = (get().spins[id] ?? 0) + 1
        set({ spins: { ...get().spins, [id]: n } })
        return n
      },
      track: e => set({ insights: { ...get().insights, [e]: (get().insights[e] ?? 0) + 1 } }),
      openChallenge: challenge => set({ challenge }),
      openProgram: stageFilter => set({ tab: 'program', stageFilter, selected: null }),
      resetDemo: () => set({ favSets: [], rewards: [], stamps: [], spins: {}, insights: {}, challenge: null }),
    }),
    {
      name: 'nibiru-live:v1',
      partialize: s => ({ lite: s.lite, favSets: s.favSets, rewards: s.rewards, stamps: s.stamps, spins: s.spins, insights: s.insights }),
    },
  ),
)
