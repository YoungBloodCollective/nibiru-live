import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { XZ } from '../geo/geo'
import { IS_ADMIN } from '../admin/host'
import type { Voice } from '../mesh/types'

export interface Friend { id: string; nick: string; color: string; pos: XZ; acc: number; ts: number; hops: number; via?: string; vel?: XZ; rx?: number; hidden?: boolean }
export interface ChatMsg { id: string; from: string; nick: string; color: string; text: string; ts: number; mine: boolean; hops: number; pos?: XZ; place?: string; sentTo?: number; voice?: Voice; to?: string }
export interface Link { transport: string; id: string; name: string }

const Q = new URLSearchParams(location.search)
const PROFIL = IS_ADMIN ? 'admin' : Q.get('profil')?.replace(/[^a-z0-9-]/gi, '').slice(0, 20) ?? ''

export const COLORS = ['#7dff4f', '#2ff3ff', '#ffb547', '#ff6fbf', '#b44de6', '#ffffff']

interface SquadState {
  profile: { id: string; nick: string; color: string } | null
  squad: { code: string; name: string } | null
  friends: Record<string, Friend>
  messages: ChatMsg[]
  links: Link[]
  transports: Record<string, { state: string; detail?: string }>
  unread: number
  simFriends: boolean
  autoplay: boolean
  setAutoplay(on: boolean): void
  setProfile(nick: string, color: string): void
  setSquad(s: SquadState['squad']): void
  setSquadName(name: string): void
  upsertFriend(f: Friend): void
  removeFriend(id: string, ts: number): void
  addMessage(m: ChatMsg): void
  setLinks(l: Link[]): void
  setTransport(name: string, state: string, detail?: string): void
  markRead(): void
  setSimFriends(on: boolean): void
  leave(): void
}

function rid() {
  return [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('')
}

export const useSquad = create<SquadState>()(
  persist(
    (set, get) => ({
      profile: null,
      squad: null,
      friends: {},
      messages: [],
      links: [],
      transports: {},
      unread: 0,
      simFriends: false,
      autoplay: true,
      setAutoplay: autoplay => set({ autoplay }),
      setProfile: (nick, color) => set({ profile: { id: get().profile?.id ?? rid(), nick, color } }),
      setSquad: squad => set({ squad, friends: {}, messages: [], unread: 0 }),
      setSquadName: name => { const sq = get().squad; if (sq) set({ squad: { ...sq, name } }) },
      upsertFriend: f => {
        const cur = get().friends[f.id]
        if (cur && cur.ts > f.ts) return
        set({ friends: { ...get().friends, [f.id]: f } })
      },
      removeFriend: (id, ts) => {
        const cur = get().friends[id]
        if (!cur || cur.ts > ts) return
        const { [id]: _gone, ...rest } = get().friends
        set({ friends: rest })
      },
      addMessage: m => {
        if (get().messages.some(x => x.id === m.id)) return
        set({ messages: [...get().messages, m].slice(-200), unread: m.mine ? get().unread : get().unread + 1 })
      },
      setLinks: links => {
        const n = links.length
        set({ links, messages: n ? get().messages.map(m => (m.mine && !m.sentTo ? { ...m, sentTo: n } : m)) : get().messages })
      },
      setTransport: (name, state, detail) => set({ transports: { ...get().transports, [name]: { state, detail } } }),
      markRead: () => set({ unread: 0 }),
      setSimFriends: simFriends => set({ simFriends }),
      leave: () => set({ squad: null, friends: {}, messages: [], unread: 0 }),
    }),
    {
      name: `nibiru-live:gasca${PROFIL ? `:${PROFIL}` : ''}`,
      partialize: s => ({ profile: s.profile, squad: s.squad, friends: s.friends, messages: s.messages.map(m => (m.voice ? { ...m, voice: { ...m.voice, b64: '' } } : m)), simFriends: s.simFriends, autoplay: s.autoplay }),
    },
  ),
)
