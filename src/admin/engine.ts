import { addMeshTransport, meshNode, onPublic, publishPublic, startMesh } from '../state/mesh'
import { useSquad } from '../state/squad'
import { WsTransport } from '../mesh/transports/ws'
import { DEMO_SPEED, PRIVACY_MIN, type Audience, type Evt, type Offer, type Sex } from '../intranet/protocol'
import { nextZones, PLACES } from '../intranet/zones'
import { ACTIVATION_BUDGET, HOME_ZONE, presentAt, useAdmin, useLive, type AdminOffer } from './store'
import { offerSimConversions, offerSimVisits, seedOf, share, simFestival, simNextZone, simZone } from './sim'

const MIN = 60_000
let started = false

export async function startAdmin() {
  if (started) return
  started = true
  useAdmin.getState().rollDay()
  onPublic((env, body) => { if (env.k === 'evt') onEvt(body as Evt) })
  await startMesh()
  const n = meshNode()
  if (n) await addMeshTransport(new WsTransport(`ws://${location.hostname || 'localhost'}:7790`, n))
  useSquad.subscribe(s => useLive.getState().setRelay(s.transports.ws?.state === 'on'))
  for (const a of useAdmin.getState().offers) if (offerPhase(a, Date.now()) !== 'ended' && a.offer.status === 'active') void publishPublic('offer', a.offer)
  window.setInterval(tick, 2000)
}

function onEvt(e: Evt) {
  if (!e || typeof e.t !== 'string') return
  const live = useLive.getState()
  live.touch()
  const now = Date.now()
  if (e.t === 'here') {
    if (typeof e.sid === 'string') live.addPing({ sid: e.sid.slice(0, 32), zone: e.zone ?? null, at: now })
    return
  }
  if (e.t === 'off') return live.optOut()
  const ad = useAdmin.getState()
  if (!e.offer || !ad.offers.some(o => o.offer.id === e.offer)) return
  if (e.t === 'received') ad.patchOffer(e.offer, o => ({ ...o, real: { ...o.real, received: o.real.received + 1 } }))
  if (e.t === 'conversion') ad.patchOffer(e.offer, o => ({ ...o, real: { ...o.real, conversions: o.real.conversions + 1 } }))
  if (e.t === 'visit') {
    ad.patchOffer(e.offer, o => ({ ...o, real: { ...o.real, visitAt: [...o.real.visitAt, now] } }))
    ad.addRealVisit(now, typeof e.min === 'number' ? Math.min(240, Math.max(0, e.min)) : 0)
  }
}

export function offerEnd(a: AdminOffer) {
  return a.endedAt ?? (a.offer.until > 0 ? a.offer.until : Infinity)
}

export function funnel(a: AdminOffer, at: number) {
  const o = a.offer
  const elapsed = (Math.min(at, offerEnd(a)) - o.sentAt) / MIN
  const simVisits = a.sim && o.stars > 0 ? offerSimVisits(seedOf(o.id), a.simReach, o.minutes, elapsed) : 0
  const realVisits = a.real.visitAt.filter(x => x <= at).length
  const came = simVisits + realVisits
  return {
    received: a.simReach + a.real.received,
    came,
    conv: offerSimConversions(simVisits) + a.real.conversions,
    spent: Math.min(came * o.stars, a.budget),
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

export function population(audience: Audience, at: number, simOn: boolean) {
  const pings = useLive.getState().pings
  const sim = !simOn ? 0 : audience === 'mine' ? simZone(at) : audience === 'next' ? simNextZone(at) : audience === 'retarget' ? Math.round(simZone(at) * 1.9) : simFestival(at)
  const real = audience === 'mine' ? presentAt(pings, at) : audience === 'next' ? presentAt(pings, at, nextZones(HOME_ZONE)) : audience === 'all' ? presentAt(pings, at, 'any') : 0
  return { sim, real: Math.max(0, real - useLive.getState().optedOut) }
}

export function reachOf(t: Target, at: number, simOn: boolean) {
  const p = population(t.audience, at, simOn)
  const k = share(t.sex, t.ages)
  const sim = Math.round(p.sim * k)
  const real = k > 0 ? p.real : 0
  const total = sim + real
  return { sim, real, total, pool: p.sim + p.real, below: total < PRIVACY_MIN }
}

function nextId() {
  const ids = [...useAdmin.getState().offers.map(o => o.offer.id), ...useAdmin.getState().history.map(h => h.id)]
  const max = Math.max(2038, ...ids.map(id => Number(id.slice(3)) || 0))
  return `OF-${Math.min(9999, max + 1 + Math.floor(Math.random() * 3))}`
}

export interface Draft extends Target { title: string; stars: number; minutes: number; duration: 0 | 1 | 2 }

export async function sendOffer(d: Draft) {
  await startAdmin()
  const now = Date.now()
  const simOn = useAdmin.getState().simOn
  const r = reachOf(d, now, simOn)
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
  useAdmin.getState().addOffer({ offer, sim: simOn, simReach: r.sim, reach: r.total, budget: r.total * stars, real: { received: 0, conversions: 0, visitAt: [] } })
  await publishPublic('offer', offer)
  return offer
}
