import { addMeshTransport, meshNode, onPublic, publishPublic, startMesh } from '../state/mesh'
import { useSquad } from '../state/squad'
import { WsTransport } from '../mesh/transports/ws'
import { AROUND_M, DEMO_SPEED, inPool, PRIZE_MAX, VISIT_MIN, matchesTarget, NEAR_M, PRIVACY_MIN, type Audience, type Evt, type Offer, type Other, type Sex, type Target } from '../intranet/protocol'
import { STAND, type ZoneId } from '../intranet/zones'
import { HOME_ZONE, peopleAt, useAdmin, useLive, type AdminOffer, type Note, type Ping, type Stay } from './store'
import { RELAY_URL } from './host'

const MIN = 60_000
export const BRAND = 'BT'
const GAP = 90_000
const far = new Map<string, number>()
let started = false

export async function startAdmin() {
  if (started) return
  started = true
  useAdmin.getState().rollDay()
  onPublic((env, body) => { if (env.k === 'evt') onEvt(body as Evt, env.ts) })
  await startMesh()
  const n = meshNode()
  if (n) await addMeshTransport(new WsTransport(RELAY_URL, n))
  useSquad.subscribe(s => useLive.getState().setRelay(s.transports.ws?.state === 'on'))
  for (const a of useAdmin.getState().offers) if (isLive(a, Date.now())) void publishPublic('offer', a.offer)
  void sendRoster()
  window.setInterval(tick, 2000)
  window.setInterval(sendRoster, 30_000)
}

const num = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? v : undefined)

function onEvt(e: Evt, ts?: number) {
  if (!e || typeof e.t !== 'string') return
  const live = useLive.getState()
  live.touch()
  const now = Math.min(Date.now(), Math.max(Date.now() - 65 * MIN, typeof ts === 'number' && Number.isFinite(ts) ? ts : Date.now()))
  if (e.t === 'here') {
    if (typeof e.sid !== 'string') return
    const p: Ping = {
      sid: e.sid.slice(0, 32),
      zone: e.zone ?? null,
      at: now,
      sx: e.sx === 'f' || e.sx === 'm' ? e.sx : undefined,
      ab: num(e.ab, 4),
      db: num(e.db, 10_000) ?? null,
      sb: num(e.sb, 3),
      tb: num(e.tb, 3),
      ov: Array.isArray(e.ov) ? e.ov.filter(b => typeof b === 'string').slice(0, 20).map(b => b.slice(0, 40)) : undefined,
    }
    live.addPing(p)
    trackStay(p)
    trackSeen(p)
    return
  }
  if (e.t === 'off') return live.optOut()
  const ad = useAdmin.getState()
  if (!e.offer || !ad.offers.some(o => o.offer.id === e.offer)) return
  if (e.t === 'received') ad.patchOffer(e.offer, o => ({ ...o, real: { ...o.real, received: o.real.received + 1, receivedAt: [...o.real.receivedAt, now].slice(-5000) } }))
  if (e.t === 'visit') {
    ad.patchOffer(e.offer, o => ({ ...o, real: { ...o.real, visitAt: [...o.real.visitAt, now] } }))
    ad.addRealVisit(now, typeof e.min === 'number' ? Math.min(240, Math.max(0, e.min)) : 0, typeof e.sid === 'string' ? e.sid.slice(0, 32) : undefined)
  }
}

function trackStay(p: Ping) {
  const ad = useAdmin.getState()
  if (p.db == null || p.db > NEAR_M) { far.set(p.sid, Math.max(far.get(p.sid) ?? 0, p.at)); return }
  const list = ad.stays[p.sid] ?? []
  const last = list[list.length - 1]
  if (last && p.at >= last.from && p.at - last.to <= GAP && (far.get(p.sid) ?? 0) <= last.to) {
    if (p.at > last.to) ad.setStays(p.sid, [...list.slice(0, -1), { from: last.from, to: p.at }])
    return
  }
  if (last && p.at <= last.to) return
  ad.setStays(p.sid, [...list, { from: p.at, to: p.at }])
}

function trackSeen(p: Ping) {
  const ad = useAdmin.getState()
  for (const a of ad.offers) {
    if (p.zone !== a.offer.zone || p.at < a.offer.sentAt || p.at > offerEnd(a) || a.seen[p.sid]) continue
    ad.patchOffer(a.offer.id, x => ({ ...x, seen: { ...x.seen, [p.sid]: { sx: p.sx, ab: p.ab, sb: p.sb, tb: p.tb } } }))
  }
}

export function interactions(stays: Record<string, Stay[]>, minutes: number, upTo: number) {
  const out: { sid: string; at: number }[] = []
  for (const [sid, list] of Object.entries(stays)) {
    const hit = list.find(s => s.to - s.from >= minutes * MIN && s.from + minutes * MIN <= upTo)
    if (hit) out.push({ sid, at: hit.from + minutes * MIN })
  }
  return out
}

export function offerEnd(a: AdminOffer) {
  return a.endedAt ?? (a.offer.until > 0 ? a.offer.until : Infinity)
}

export function gate(n: number) {
  return n > 0 && n < PRIVACY_MIN ? null : n
}

export function funnel(a: AdminOffer, at: number) {
  const came = a.real.visitAt.filter(x => x <= at).length
  return { received: a.real.received, came }
}

export type Phase = 'live' | 'ended' | 'stopped'
export function offerPhase(a: AdminOffer, now: number): Phase {
  if (a.offer.status === 'stopped') return 'stopped'
  if (a.offer.until > 0 && now > a.offer.until) return 'ended'
  return 'live'
}

export function isLive(a: AdminOffer, now: number) {
  return offerPhase(a, now) === 'live'
}

export function liveActivation(offers: AdminOffer[], now: number) {
  return offers.find(a => isLive(a, now))
}

function sendRoster() {
  return publishPublic('offer', { id: 'roster', roster: useAdmin.getState().offers.map(a => [a.offer.id, a.offer.sentAt]), at: Date.now() })
}

function tick() {
  useAdmin.getState().rollDay()
}

export function addNote(id: string, text: string) {
  const clean = text.trim().slice(0, 500)
  if (!clean) return
  const note: Note = { id: Math.random().toString(36).slice(2, 10), at: Date.now(), text: clean }
  useAdmin.getState().patchOffer(id, x => ({ ...x, notes: [note, ...(x.notes ?? [])] }))
}

export function removeNote(id: string, noteId: string) {
  useAdmin.getState().patchOffer(id, x => ({ ...x, notes: (x.notes ?? []).filter(n => n.id !== noteId) }))
}

export async function endActivation(id: string) {
  const a = useAdmin.getState().offers.find(o => o.offer.id === id)
  if (!a) return
  const offer: Offer = { ...a.offer, status: 'stopped', rev: a.offer.rev + 1 }
  useAdmin.getState().patchOffer(id, x => ({ ...x, offer, endedAt: Date.now() }))
  await publishPublic('offer', offer)
}

export async function deleteActivation(id: string) {
  const a = useAdmin.getState().offers.find(o => o.offer.id === id)
  if (!a) return
  useAdmin.getState().removeOffer(id)
  await publishPublic('offer', { ...a.offer, status: 'deleted', rev: a.offer.rev + 1 } satisfies Offer)
}

export type Scope = { kind: 'zone' } | { kind: 'radius'; m: number }

export function inScope(p: Ping, s: Scope) {
  return s.kind === 'zone' ? p.zone === HOME_ZONE : p.db != null && p.db <= s.m
}

export function around(at: number, s: Scope, window = MIN) {
  return peopleAt(useLive.getState().pings, at, 'any', window).filter(p => inScope(p, s))
}

export function aroundStand(at: number, m = AROUND_M) {
  return around(at, { kind: 'radius', m })
}

export function reachOf(t: Target, at: number) {
  const all = peopleAt(useLive.getState().pings, at, 'any')
  const pool = all.filter(p => inPool(p, t))
  const people = pool.filter(p => matchesTarget(p, t))
  return { people, total: people.length, pool: pool.length, below: people.length < PRIVACY_MIN }
}

function nextId() {
  const ids = useAdmin.getState().offers.map(o => o.offer.id)
  const max = Math.max(1000, ...ids.map(id => Number(id.slice(3)) || 0))
  return `AC-${Math.min(9999, max + 1 + Math.floor(Math.random() * 3))}`
}

export type Duration = { kind: 'min'; min: number } | { kind: 'until'; at: number } | { kind: 'day' }

export interface Draft {
  title: string
  desc: string
  prize: string
  duration: Duration
  audience: Audience
  zone?: ZoneId
  radius: number
  sex: Sex
  ages: number[]
  spend: number[]
  time: number[]
  other: Other
}

export function targetOf(d: Pick<Draft, 'audience' | 'zone' | 'radius' | 'sex' | 'ages' | 'spend' | 'time' | 'other'>): Target {
  return { audience: d.audience, zone: d.audience === 'mine' ? d.zone ?? HOME_ZONE : HOME_ZONE, radius: d.audience === 'radius' ? d.radius : undefined, sex: d.sex, ages: d.ages, spend: d.spend, time: d.time, other: d.other, brand: BRAND }
}

export function untilOf(d: Duration, now: number) {
  return d.kind === 'min' ? now + d.min * MIN : d.kind === 'until' ? d.at : 0
}

export async function sendActivation(d: Draft) {
  await startAdmin()
  const now = Date.now()
  if (liveActivation(useAdmin.getState().offers, now)) return null
  const t = targetOf(d)
  const r = reachOf(t, now)
  const offer: Offer = {
    id: nextId(),
    brand: BRAND,
    title: d.title.trim().slice(0, 40),
    desc: d.desc.trim().slice(0, 140) || undefined,
    poiId: STAND.poiId,
    place: { ro: 'Terenul de padel BT', en: 'BT padel court' },
    zone: t.zone,
    prize: d.prize.trim().slice(0, PRIZE_MAX),
    minutes: VISIT_MIN,
    sentAt: now,
    until: untilOf(d.duration, now),
    audience: d.audience,
    radius: t.radius,
    sex: d.sex,
    ages: [...d.ages].sort((a, b) => a - b),
    spend: [...d.spend].sort((a, b) => a - b),
    time: [...d.time].sort((a, b) => a - b),
    other: d.other,
    status: 'active',
    speed: DEMO_SPEED,
    rev: 1,
  }
  useAdmin.getState().addOffer({ offer, reach: r.total, real: { received: 0, receivedAt: [], visitAt: [] }, seen: {} })
  await publishPublic('offer', offer)
  return offer
}
