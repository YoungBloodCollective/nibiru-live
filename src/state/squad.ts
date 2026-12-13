import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { XZ } from '../geo/geo'
import { IS_ADMIN } from '../admin/host'
import type { Voice } from '../mesh/types'

export interface Friend { id: string; nick: string; color: string; pos: XZ; acc: number; ts: number; hops: number; via?: string; vel?: XZ; rx?: number; hidden?: boolean }
export interface ChatMsg { id: string; from: string; nick: string; color: string; text: string; ts: number; mine: boolean; hops: number; pos?: XZ; place?: string; sentTo?: number; voice?: Voice; to?: string; peer?: string }
export interface Contact { id: string; nick: string; code: string; at: number }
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
  contacts: Record<string, Contact>
  invites: string[]
  readAt: Record<string, number>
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
  markRead(conv?: string): void
  addContact(c: Contact): void
  setInvites(codes: string[]): void
  setSimFriends(on: boolean): void
  leave(): void
}

export const convOf = (m: ChatMsg) => m.peer ?? 'crew'

export function isFreshMsg(messages: Pick<ChatMsg, 'id'>[], readAt: Record<string, number>, m: { id: string; ts: number }, conv: string, now = Date.now()) {
  return now - m.ts < 30 * 60_000 && m.ts > (readAt[conv] ?? 0) && !messages.some(x => x.id === m.id)
}

function countUnread(messages: ChatMsg[], readAt: Record<string, number>) {
  return messages.filter(m => !m.mine && m.ts > (readAt[convOf(m)] ?? 0)).length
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
      contacts: {},
      invites: [],
      readAt: {},
      simFriends: false,
      autoplay: true,
      setAutoplay: autoplay => set({ autoplay }),
      setProfile: (nick, color) => set({ profile: { id: get().profile?.id ?? rid(), nick, color } }),
      setSquad: squad => { const messages = get().messages.filter(m => m.peer && get().contacts[m.peer]); set({ squad, friends: {}, messages, unread: countUnread(messages, get().readAt) }) },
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
        const messages = [...get().messages, m].slice(-400)
        set({ messages, unread: countUnread(messages, get().readAt) })
      },
      setLinks: links => {
        const n = links.length
        set({ links, messages: n ? get().messages.map(m => (m.mine && !m.sentTo ? { ...m, sentTo: n } : m)) : get().messages })
      },
      setTransport: (name, state, detail) => set({ transports: { ...get().transports, [name]: { state, detail } } }),
      markRead: conv => {
        const now = Date.now()
        const readAt = conv ? { ...get().readAt, [conv]: now } : Object.fromEntries([...new Set(['crew', ...get().messages.map(convOf)])].map(c => [c, now]))
        set({ readAt, unread: countUnread(get().messages, readAt) })
      },
      addContact: c => {
        const cur = get().contacts[c.id]
        if (cur && cur.code === c.code && cur.nick === c.nick) return
        set({ contacts: { ...get().contacts, [c.id]: { ...c, nick: c.nick || cur?.nick || '' } } })
      },
      setInvites: invites => set({ invites: invites.slice(-5) }),
      setSimFriends: simFriends => set({ simFriends }),
      leave: () => { const messages = get().messages.filter(m => m.peer && get().contacts[m.peer]); set({ squad: null, friends: {}, messages, unread: countUnread(messages, get().readAt) }) },
    }),
    {
      name: `nibiru-live:gasca${PROFIL ? `:${PROFIL}` : ''}`,
      version: 2,
      migrate: (old, v) => {
        const s = (old ?? {}) as Partial<SquadState>
        if (v < 2) {
          s.messages = (s.messages ?? []).map(m => (m.to && !m.peer ? { ...m, peer: m.mine ? m.to : m.from } : m))
          const last = Math.max(0, ...s.messages.map(m => m.ts))
          s.readAt = Object.fromEntries([...new Set(['crew', ...s.messages.map(convOf)])].map(c => [c, s.unread ? 0 : last]))
        }
        return s as SquadState
      },
      partialize: s => ({ profile: s.profile, squad: s.squad, friends: s.friends, messages: s.messages.map(m => (m.voice ? { ...m, voice: { ...m.voice, b64: '' } } : m)), contacts: s.contacts, invites: s.invites, readAt: s.readAt, unread: s.unread, simFriends: s.simFriends, autoplay: s.autoplay }),
    },
  ),
)
