import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { XZ } from '../geo/geo'
import type { Category } from '../data/venue'

export type Tab = 'map' | 'program'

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
      showToast: text => set({ toast: { text, nonce: Math.random() } }),
      setTab: tab => set({ tab }),
      select: selected => set({ selected }),
      setRoute: route => set({ route }),
      setFilters: filters => set({ filters }),
      toggleFilter: c => set({ filters: get().filters.includes(c) ? get().filters.filter(x => x !== c) : [...get().filters, c] }),
      setView: view => set({ view }),
      setMe: m => set({ me: { ...get().me, ...m } }),
      fly: (pos, zoom) => set({ flyTo: { pos, zoom, nonce: Math.random() } }),
      setLite: lite => set({ lite }),
      toggleFav: id => set({ favSets: get().favSets.includes(id) ? get().favSets.filter(x => x !== id) : [...get().favSets, id] }),
    }),
    {
      name: 'nibiru-live:v1',
      partialize: s => ({ lite: s.lite, favSets: s.favSets }),
    },
  ),
)
