import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { XZ } from '../geo/geo'
import type { Category } from '../data/venue'
import { festivalNow, setDemoClock } from '../data/lineup'
import { post } from './bus'
import { sink } from '../data/source'

export interface ChatPing { nick: string; color?: string; text: string; peer: string | null; offer?: string; tag?: string; nonce: number }

export type Tab = 'map' | 'now' | 'plan' | 'program' | 'gasca' | 'home' | 'profile'

export interface Reward { challengeId: string; poiId: string; label: string; code: string; win: boolean; ts: number }
export interface Stamp { challengeId: string; poiId: string; ts: number }
export interface Order { id: string; poiId: string; items: { id: string; name: string; qty: number; price: number }[]; total: number; pickup: number; day: number; ts: number }
export type Overlay = { kind: 'challenge' | 'order' | 'play' | 'board'; poiId: string }

export interface Me {
  pos: XZ | null
  acc: number
  source: 'gps' | 'demo' | 'none'
  real?: boolean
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
  chatPing: ChatPing | null
  lite: boolean
  favSets: string[]
  rewards: Reward[]
  stamps: Stamp[]
  spins: Record<string, number>
  insights: Record<string, number>
  overlay: Overlay | null
  info: 'about' | 'insights' | null
  clock: number
  orders: Order[]
  scores: Record<string, number[]>
  stageFilter: string
  announcements: { text: string; ts: number; clock: number }[]
  announceSeen: number
  addAnnouncement(text: string, ts: number): void
  dismissAnnouncement(): void
  showToast(text: string): void
  showChatPing(p: Omit<ChatPing, 'nonce'>): void
  hideChatPing(): void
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
  track(event: string, meta?: { poiId?: string; detail?: string }): void
  openChallenge(poiId: string | null): void
  openOverlay(o: Overlay | null): void
  setInfo(i: State['info']): void
  setClock(minutes: number): void
  resetInsights(): void
  addOrder(o: Order): void
  cancelOrder(id: string): void
  addScore(poiId: string, score: number): void
  openProgram(stageId: string): void
  resetDemo(silent?: boolean): void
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
      chatPing: null,
      lite: false,
      favSets: [],
      rewards: [],
      stamps: [],
      spins: {},
      insights: {},
      overlay: null,
      info: null,
      clock: 0,
      orders: [],
      scores: {},
      stageFilter: 'all',
      announcements: [],
      announceSeen: 0,
      addAnnouncement: (text, ts) => set({ announcements: [{ text, ts, clock: festivalNow().minutes }, ...get().announcements].slice(0, 5) }),
      dismissAnnouncement: () => set({ announceSeen: get().announcements[0]?.ts ?? 0 }),
      showToast: text => set({ toast: { text, nonce: Math.random() } }),
      showChatPing: p => set({ chatPing: { ...p, nonce: Math.random() } }),
      hideChatPing: () => set({ chatPing: null }),
      setTab: tab => set(tab === get().tab ? { tab, info: null } : { tab, overlay: null, info: null, ...(tab === 'map' ? {} : { selected: null }) }),
      select: selected => set(selected ? { selected, tab: 'map', info: null } : { selected }),
      setRoute: route => set({ route }),
      setFilters: filters => set({ filters }),
      toggleFilter: c => {
        set({ filters: get().filters.includes(c) ? get().filters.filter(x => x !== c) : [...get().filters, c] })
        get().track('category_filter')
      },
      setView: view => set({ view }),
      setMe: m => set({ me: { ...get().me, ...m } }),
      fly: (pos, zoom) => set({ flyTo: { pos, zoom, nonce: Math.random() } }),
      setLite: lite => set({ lite }),
      toggleFav: id => {
        const on = !get().favSets.includes(id)
        set({ favSets: on ? [...get().favSets, id] : get().favSets.filter(x => x !== id) })
        if (on) get().track('reminder_set', { detail: id })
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
      track: (e, meta) => {
        const ins = { ...get().insights, [e]: (get().insights[e] ?? 0) + 1 }
        if (meta?.poiId) ins[`${e}@${meta.poiId}`] = (ins[`${e}@${meta.poiId}`] ?? 0) + 1
        set({ insights: ins })
        if (!e.startsWith('cat:')) sink.send({ type: 'event', name: e, ...meta, clock: festivalNow().minutes, ts: Date.now() })
      },
      openChallenge: poiId => set({ overlay: poiId ? { kind: 'challenge', poiId } : null }),
      openOverlay: overlay => set({ overlay }),
      setInfo: info => set({ info, overlay: null }),
      setClock: minutes => {
        setDemoClock(minutes)
        set({ clock: get().clock + 1 })
      },
      resetInsights: () => set({ insights: {} }),
      addOrder: o => {
        set({ orders: [...get().orders, o] })
        get().track('order_created', { poiId: o.poiId, detail: o.id })
      },
      cancelOrder: id => set({ orders: get().orders.filter(o => o.id !== id) }),
      addScore: (poiId, score) => set({ scores: { ...get().scores, [poiId]: [...(get().scores[poiId] ?? []), score] } }),
      openProgram: stageFilter => set({ tab: 'program', stageFilter, selected: null }),
      resetDemo: silent => {
        set({ favSets: [], rewards: [], stamps: [], spins: {}, insights: { map_open: 1 }, overlay: null, orders: [], scores: {}, announcements: [], announceSeen: 0 })
        if (!silent) post({ type: 'reset' })
      },
    }),
    {
      name: 'nibiru-live:v1',
      partialize: s => ({ lite: s.lite, favSets: s.favSets, rewards: s.rewards, stamps: s.stamps, spins: s.spins, insights: s.insights, orders: s.orders, scores: s.scores }),
    },
  ),
)
