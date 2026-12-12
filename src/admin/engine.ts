import { addMeshTransport, meshNode, onPublic, publishPublic, startMesh } from '../state/mesh'
import { useSquad } from '../state/squad'
import { WsTransport } from '../mesh/transports/ws'
import { DEMO_SPEED, PRIVACY_MIN, type Audience, type Evt, type Offer, type Sex } from '../intranet/protocol'
import { nextZones, PLACES } from '../intranet/zones'
import { ACTIVATION_BUDGET, HOME_ZONE, peopleAt, useAdmin, useLive, type AdminOffer, type Ping } from './store'
import { RELAY_URL } from './host'

const MIN = 60_000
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
  for (const a of useAdmin.getState().offers) if (offerPhase(a, Date.now()) !== 'ended' && a.offer.status === 'active') void publishPublic('offer', a.offer)
  window.setInterval(tick, 2000)
}

function onEvt(e: Evt, ts?: number) {
  if (!e || typeof e.t !== 'string') return
  const live = useLive.getState()
  live.touch()
  const now = Math.min(Date.now(), Math.max(Date.now() - 65 * 60_000, typeof ts === 'number' && Number.isFinite(ts) ? ts : Date.now()))
  if (e.t === 'here') {
    if (typeof e.sid === 'string') live.addPing({ sid: e.sid.slice(0, 32), zone: e.zone ?? null, at: now, sx: e.sx === 'f' || e.sx === 'm' ? e.sx : undefined, ab: typeof e.ab === 'number' ? e.ab : undefined })
    return
  }
  if (e.t === 'off') return live.optOut()
  const ad = useAdmin.getState()
  if (!e.offer || !ad.offers.some(o => o.offer.id === e.offer)) return
  if (e.t === 'received') ad.patchOffer(e.offer, o => ({ ...o, real: { ...o.real, received: o.real.received + 1 } }))
  if (e.t === 'conversion') ad.patchOffer(e.offer, o => ({ ...o, real: { ...o.real, conversions: o.real.conversions + 1 } }))
  if (e.t === 'visit') {
    ad.patchOffer(e.offer, o => ({ ...o, real: { ...o.real, visitAt: [...o.real.visitAt, now] } }))
    ad.addRealVisit(now, typeof e.min === 'number' ? Math.min(240, Math.max(0, e.min)) : 0, typeof e.sid === 'string' ? e.sid.slice(0, 32) : undefined)
  }
}

export function offerEnd(a: AdminOffer) {
  return a.endedAt ?? (a.offer.until > 0 ? a.offer.until : Infinity)
}

export function gate(n: number) {
  return n > 0 && n < PRIVACY_MIN ? null : n
}

export function funnel(a: AdminOffer, at: number) {
  const came = a.real.visitAt.filter(x => x <= at).length
  return {
    received: a.real.received,
    came,
    spent: Math.min(came * a.offer.stars, a.budget),
  }
}

export type Phase = 'fresh' | 'running' | 'ended' | 'stopped'
export function offerPhase(a: AdminOffer, now: number): Phase {
  if (a.offer.status === 'budget') return 'stopped'
  if (a.offer.status === 'stopped' || (a.offer.until > 0 && now > a.offer.until)) return 'ended'
  return funnel(a, now).came === 0 ? 'fresh' : 'running'
}

export function budgetLeft(now = Date.now()) {
  return ACTIVATION_BUDGET - useAdmin.getState().offers.reduce((s, a) => s + funnel(a, now).spent, 0)
}

function tick() {
  const now = Date.now()
  const ad = useAdmin.getState()
  ad.rollDay()
  const out = budgetLeft(now) <= 0
  for (const a of ad.offers) {
    if (a.offer.status !== 'active' || a.offer.stars === 0 || (a.offer.until > 0 && now > a.offer.until)) continue
    const f = funnel(a, now)
    if (!out && f.came * a.offer.stars < a.budget) continue
    const offer: Offer = { ...a.offer, status: 'budget', rev: a.offer.rev + 1 }
    ad.patchOffer(a.offer.id, x => ({ ...x, offer, endedAt: now, budget: out ? f.spent : x.budget }))
    void publishPublic('offer', offer)
  }
}

export interface Target { audience: Audience; sex: Sex; ages: number[] }

export function population(audience: Audience, at: number): Ping[] {
  const pings = useLive.getState().pings
  if (audience === 'mine') return peopleAt(pings, at)
  if (audience === 'next') return peopleAt(pings, at, nextZones(HOME_ZONE))
  if (audience === 'retarget') return peopleAt(pings, at, [HOME_ZONE], 70 * MIN)
  return peopleAt(pings, at, 'any')
}

export function matches(p: Ping, t: Target) {
  if (t.audience === 'all') return true
  if (t.sex !== 'all' && p.sx !== t.sex) return false
  return p.ab === undefined || t.ages.includes(p.ab)
}

export function reachOf(t: Target, at: number) {
  const pool = population(t.audience, at)
  const people = pool.filter(p => matches(p, t))
  const total = people.length
  return { people, total, pool: pool.length, below: total < PRIVACY_MIN }
}

function nextId() {
  const ids = useAdmin.getState().offers.map(o => o.offer.id)
  const max = Math.max(1000, ...ids.map(id => Number(id.slice(3)) || 0))
  return `OF-${Math.min(9999, max + 1 + Math.floor(Math.random() * 3))}`
}

export interface Draft extends Target { title: string; stars: number; minutes: number; duration: 0 | 1 | 2 }

export async function sendOffer(d: Draft) {
  await startAdmin()
  const now = Date.now()
  const r = reachOf(d, now)
  const generic = d.audience === 'all'
  const stars = generic ? 0 : d.stars
  const place = PLACES['nib-146']
  const offer: Offer = {
    id: nextId(),
    brand: 'BT',
    title: d.title.trim().slice(0, 40),
    poiId: place.poiId,
    place: { ro: 'Terenul de padel BT', en: 'BT padel court' },
    zone: HOME_ZONE,
    stars,
    minutes: generic ? 0 : d.minutes,
    sentAt: now,
    until: d.duration === 0 ? now + 30 * MIN : d.duration === 1 ? now + 60 * MIN : 0,
    audience: d.audience,
    sex: d.sex,
    ages: [...d.ages].sort((a, b) => a - b),
    status: 'active',
    speed: DEMO_SPEED,
    rev: 1,
  }
  useAdmin.getState().addOffer({ offer, reach: r.total, budget: r.total * stars, real: { received: 0, conversions: 0, visitAt: [] } })
  await publishPublic('offer', offer)
  return offer
}
