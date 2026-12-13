import { deriveSquad, newSquadCode, normalizeCode, type SquadKey } from '../mesh/crypto'
import { MeshNode } from '../mesh/node'
import { BroadcastTransport } from '../mesh/transports/broadcast'
import { MultipeerTransport, multipeerAvailable } from '../mesh/transports/multipeer'
import { SimTransport } from '../mesh/transports/sim'
import { CloudTransport } from '../mesh/transports/cloud'
import { HAS_NATIVE, Native, haptic } from '../native'
import { useLang } from '../intranet/i18n'
import type { AnnBody, ChatBody, Envelope, Kind, LocBody, Voice } from '../mesh/types'
import { playVoice } from './voice'
import { nearestPlace } from '../data/venue'
import { dist, type XZ } from '../geo/geo'
import { COLORS, isFreshMsg, useSquad } from './squad'
import { useStore } from './store'
import { startTracking, velocity } from './location'

let node: MeshNode | null = null
let squadKey: SquadKey | null = null
let last = { at: 0, pos: null as XZ | null, v: [0, 0] as XZ }
let hidden = false
const pairKeys = new Map<string, SquadKey>()
let chans = new Map<string, string>()
let chanSig = ''
type PublicHandler = (env: Envelope, body: unknown) => void
const publicHandlers = new Set<PublicHandler>()

export function onPublic(h: PublicHandler) {
  publicHandlers.add(h)
  return () => { publicHandlers.delete(h) }
}

export async function publishPublic(k: Kind, body: unknown, ts?: number) {
  if (!node) return null
  const anon = [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(16).padStart(2, '0')).join('')
  return node.publish(k, body, { public: true, anonId: `anon-${anon}`, ts })
}

export function renameMe(nick: string) {
  const sq = useSquad.getState()
  sq.setProfile(nick.trim().slice(0, 24), sq.profile?.color ?? COLORS[0])
  if (node) node.me.nick = useSquad.getState().profile!.nick
}

export async function setHidden(v: boolean) {
  hidden = v
  const profile = useSquad.getState().profile
  if (v && node && squadKey && profile) await node.publish('loc', { x: 0, z: 0, acc: 0, color: profile.color, hidden: true } satisfies LocBody)
  if (!v) { last = { at: 0, pos: null, v: [0, 0] }; void beacon(true) }
}

export const meshNode = () => node

export async function startMesh() {
  if (!useSquad.getState().profile) useSquad.getState().setProfile('', COLORS[Math.floor(Math.random() * COLORS.length)])
  const profile = useSquad.getState().profile
  if (node || !profile) return
  useSquad.subscribe(st => { if (node && st.profile && node.me.nick !== st.profile.nick) node.me.nick = st.profile.nick })
  node = new MeshNode({ id: profile.id, nick: profile.nick }, {
    onDeliver: ({ env, body }) => {
      const sq = useSquad.getState()
      if (env.k === 'loc') {
        const b = body as LocBody
        if (b.left) return sq.removeFriend(env.from, env.ts)
        if (b.crew && sq.squad && sq.squad.name !== b.crew && /^Gașca ta$|^$/.test(sq.squad.name)) sq.setSquadName(b.crew)
        if (b.hidden) {
          const cur = sq.friends[env.from]
          if (!cur || cur.ts <= env.ts) sq.upsertFriend({ id: env.from, nick: env.nick, color: b.color, pos: cur?.pos ?? [0, 0], acc: 0, ts: env.ts, hops: env.hops ?? 1, hidden: true, rx: Date.now() })
          return
        }
        const vel: XZ | undefined = typeof b.vx === 'number' && typeof b.vz === 'number' && Math.hypot(b.vx, b.vz) < 8 ? [b.vx, b.vz] : undefined
        sq.upsertFriend({ id: env.from, nick: env.nick, color: b.color, pos: [b.x, b.z], acc: b.acc, ts: env.ts, hops: env.hops ?? 1, vel, rx: Date.now() })
      } else if (env.k === 'chat') {
        const b = body as ChatBody
        const code = chans.get(env.ch)
        if (code) return onPairChat(env, b, code)
        const pos = typeof b.x === 'number' && typeof b.z === 'number' ? ([b.x, b.z] as XZ) : undefined
        const voice = b.voice && typeof b.voice.b64 === 'string' && b.voice.b64.length < 400_000 ? b.voice : undefined
        if (b.to && b.to !== sq.profile?.id) return
        const fresh = isFresh(env, b.to ? env.from : 'crew')
        sq.addMessage({ id: env.id, from: env.from, nick: env.nick, color: b.color, text: b.text, ts: env.ts, mine: false, hops: env.hops ?? 1, pos, place: b.place, voice, to: b.to, peer: b.to ? env.from : undefined })
        if (voice && sq.autoplay && Date.now() - env.ts < 60_000) void playVoice(env.id, voice)
        const here = useIntranetChat()
        if (fresh && (useStore.getState().tab !== 'gasca' || (here !== null && here !== 'inbox'))) pingChat(env.nick, b.color, b.text, voice, null)
      } else if (env.k === 'ann') {
        const b = body as AnnBody
        if (typeof b?.text === 'string') useStore.getState().addAnnouncement(b.text.slice(0, 140), env.ts)
      } else if (env.k === 'offer' || env.k === 'evt') {
        for (const h of publicHandlers) h(env, body)
      }
    },
    onLinks: links => useSquad.getState().setLinks(links),
    onStatus: (t, state, detail) => useSquad.getState().setTransport(t, state, detail),
  })
  await applySquad()
  await applyContacts()
  useSquad.subscribe(() => void applyContacts())
  await node.addTransport(new BroadcastTransport(profile.id, profile.nick, node))
  if (multipeerAvailable()) await node.addTransport(new MultipeerTransport(profile.nick, node))
  if (CLOUD_URL) {
    cloud = new CloudTransport(CLOUD_URL, node)
    await node.addTransport(cloud)
    syncCloud()
  }
  if (useSquad.getState().simFriends) await setSimFriends(true)
  useStore.subscribe((s, prev) => { if (s.me.pos !== prev.me.pos) void beacon(false) })
  window.setInterval(() => void beacon(false), 1000)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return
    last = { at: 0, pos: null, v: [0, 0] }
    void beacon(true)
  })
}

export async function addMeshTransport(t: import('../mesh/types').Transport) {
  if (!node || node.hasTransport(t.name)) return
  await node.addTransport(t)
}

export const meshLinkCount = () => node?.linkCount() ?? 0

export async function applySquad() {
  const sq = useSquad.getState().squad
  squadKey = sq ? await deriveSquad(sq.code) : null
  if (sq) startTracking()
  node?.setSquad(squadKey)
  syncCloud()
  last = { at: 0, pos: null, v: [0, 0] }
  void beacon(true)
}

async function pairKey(code: string) {
  const norm = normalizeCode(code)
  let k = pairKeys.get(norm)
  if (!k) {
    k = await deriveSquad(`pair:${norm}`)
    pairKeys.set(norm, k)
  }
  return k
}

export async function applyContacts() {
  const sq = useSquad.getState()
  const codes = [...new Set([...Object.values(sq.contacts).map(c => c.code), ...sq.invites])]
  const sig = codes.join(',')
  if (sig === chanSig && node) return
  chanSig = sig
  const keys = await Promise.all(codes.map(pairKey))
  chans = new Map(keys.map((k, i) => [k.ch, codes[i]]))
  node?.setChannels(keys)
  syncCloud()
}

export const CLOUD_DEFAULT = 'wss://nibiru-relay.azurewebsites.net'
const CLOUD_URL = new URLSearchParams(location.search).get('cloud') ?? (HAS_NATIVE || !['localhost', '127.0.0.1'].includes(location.hostname) ? CLOUD_DEFAULT : null)
let cloud: CloudTransport | null = null

let pushReg: Promise<{ token?: string; topic: string; sandbox: boolean } | null> | null = null

function syncCloud() {
  if (!cloud) return
  const list = [...(squadKey ? [squadKey.ch] : []), ...chans.keys()]
  cloud.setChannels(list)
  if (!HAS_NATIVE || !list.length) return
  pushReg ??= Native.pushRegister().catch(() => null)
  void pushReg.then(r => {
    if (!r?.token || !cloud) return
    const kinds = Object.fromEntries(list.map(ch => [ch, ch === squadKey?.ch ? 'crew' : 'dm']))
    cloud.setPush({ token: r.token, topic: r.topic, sandbox: r.sandbox, id: useSquad.getState().profile?.id, lang: useLang.getState().lang, kinds })
  })
}

export function chatForChannel(ch: string) {
  return squadKey?.ch === ch ? 'crew' : chans.has(ch) ? 'dm' : null
}

function onPairChat(env: Envelope, b: ChatBody, code: string) {
  const sq = useSquad.getState()
  const known = sq.contacts[env.from]
  if (!known || known.nick !== env.nick) sq.addContact({ id: env.from, nick: env.nick, code, at: known?.at ?? Date.now() })
  if (sq.invites.includes(code)) sq.setInvites(sq.invites.filter(c => c !== code))
  if (b.hello) return
  const voice = b.voice && typeof b.voice.b64 === 'string' && b.voice.b64.length < 400_000 ? b.voice : undefined
  const fresh = isFresh(env, env.from)
  sq.addMessage({ id: env.id, from: env.from, nick: env.nick, color: b.color, text: b.text, ts: env.ts, mine: false, hops: env.hops ?? 1, voice, peer: env.from })
  if (voice && sq.autoplay && Date.now() - env.ts < 60_000) void playVoice(env.id, voice)
  const here = useIntranetChat()
  const open = useStore.getState().tab === 'gasca' && (here === env.from || here === 'inbox')
  if (fresh && !open) pingChat(env.nick, b.color, b.text, voice, env.from)
}

function isFresh(env: Envelope, conv: string) {
  const sq = useSquad.getState()
  return isFreshMsg(sq.messages, sq.readAt, env, conv)
}

function pingChat(nick: string, color: string | undefined, text: string, voice: unknown, peer: string | null) {
  useStore.getState().showChatPing({ nick, color, text: voice && !text ? useLang.getState().lang === 'en' ? 'Voice message' : 'Mesaj vocal' : text, peer })
  haptic('light')
}

let chatOpen: () => string | null = () => null
export const setChatOpenProbe = (f: () => string | null) => { chatOpen = f }
const useIntranetChat = () => chatOpen()

export async function myInvite() {
  const sq = useSquad.getState()
  const cur = sq.invites[sq.invites.length - 1]
  if (cur) return cur
  const code = newSquadCode()
  sq.setInvites([...sq.invites, code])
  await applyContacts()
  return code
}

export async function addContact(c: { code: string; id: string; nick: string }) {
  const sq = useSquad.getState()
  if (!sq.profile || c.id === sq.profile.id) return false
  await startMesh()
  sq.addContact({ id: c.id, nick: c.nick, code: c.code, at: Date.now() })
  await applyContacts()
  const p = useSquad.getState().profile!
  await node?.publish('chat', { text: '', color: p.color, hello: true } satisfies ChatBody, { key: await pairKey(c.code) })
  return true
}

async function keyFor(to?: string) {
  const c = to ? useSquad.getState().contacts[to] : undefined
  return c ? pairKey(c.code) : undefined
}

export async function leaveSquad() {
  const profile = useSquad.getState().profile
  if (node && squadKey && profile) {
    const pos = useStore.getState().me.pos ?? [0, 0]
    await node.publish('loc', { x: Math.round(pos[0]), z: Math.round(pos[1]), acc: 0, color: profile.color, left: true } satisfies LocBody)
  }
  useSquad.getState().leave()
  await applySquad()
}

export async function setSimFriends(on: boolean) {
  useSquad.getState().setSimFriends(on)
  if (!node) return
  if (on && !node.hasTransport('sim')) await node.addTransport(new SimTransport(() => squadKey, node))
  if (!on && node.hasTransport('sim')) {
    await node.removeTransport('sim')
    const friends = Object.fromEntries(Object.entries(useSquad.getState().friends).filter(([id]) => !id.startsWith('sim-')))
    useSquad.setState({ friends })
  }
}

async function beacon(force: boolean) {
  const pos = useStore.getState().me.pos
  const profile = useSquad.getState().profile
  if (!node || !squadKey || !profile || !pos || hidden) return
  const since = Date.now() - last.at
  const v = useStore.getState().me.source === 'gps' ? velocity() : ([0, 0] as XZ)
  const horizon = Math.min(since, 4000) / 1000
  const guess: XZ | null = last.pos ? [last.pos[0] + last.v[0] * horizon, last.pos[1] + last.v[1] * horizon] : null
  const drift = guess ? dist(pos, guess) : Infinity
  const turned = Math.hypot(v[0] - last.v[0], v[1] - last.v[1])
  if (!force && (since < 1000 || (drift < 2.5 && turned < 0.6 && since < 15000))) return
  last = { at: Date.now(), pos, v }
  const r = (n: number) => Math.round(n * 10) / 10
  await node.publish('loc', { x: r(pos[0]), z: r(pos[1]), acc: Math.round(useStore.getState().me.acc), color: profile.color, crew: useSquad.getState().squad?.name || undefined, ...(v[0] || v[1] ? { vx: r(v[0]), vz: r(v[1]) } : {}) } satisfies LocBody)
}

export async function sendChat(text: string, withPlace = false, to?: string) {
  const sq = useSquad.getState()
  const t = text.trim().slice(0, 500)
  if (!node || !sq.profile || !t) return
  const pos = withPlace ? useStore.getState().me.pos : null
  const place = pos ? `Lângă ${nearestPlace(pos).name}` : undefined
  const body: ChatBody = { text: t, color: sq.profile.color, ...(to ? { to } : {}), ...(pos ? { x: Math.round(pos[0]), z: Math.round(pos[1]), place } : {}) }
  const env = await node.publish('chat', body, { key: await keyFor(to) })
  if (!env) return
  sq.addMessage({ id: env.id, from: sq.profile.id, nick: sq.profile.nick, color: sq.profile.color, text: t, ts: env.ts, mine: true, hops: 0, sentTo: node.linkCount() || undefined, pos: pos ?? undefined, place, to, peer: to })
}

export async function sendAnnouncement(text: string) {
  const t = text.trim().slice(0, 140)
  if (!node || !t) return false
  const env = await node.publish('ann', { text: t } satisfies AnnBody, { public: true })
  if (env) useStore.getState().showToast('Anunț trimis către telefoanele din apropiere.')
  return !!env
}

export async function sendVoice(voice: Voice, to?: string) {
  const sq = useSquad.getState()
  if (!node || !sq.profile || !voice.b64) return
  const text = `Mesaj vocal, ${Math.max(1, Math.round(voice.ms / 1000))} s`
  const body: ChatBody = { text, color: sq.profile.color, voice, ...(to ? { to } : {}) }
  const env = await node.publish('chat', body, { ttl: 3, key: await keyFor(to) })
  if (!env) return
  sq.addMessage({ id: env.id, from: sq.profile.id, nick: sq.profile.nick, color: sq.profile.color, text, ts: env.ts, mine: true, hops: 0, sentTo: node.linkCount() || undefined, voice, to, peer: to })
}
