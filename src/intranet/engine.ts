import { openChat } from './ChatBanner'
import { chatForChannel, meshLinkCount, onPublic, publishPublic, setHidden, startMesh } from '../state/mesh'
import { useStore } from '../state/store'
import { gpsPos } from '../state/location'
import { useSquad } from '../state/squad'
import { ageBand, distBand, matchesTarget, offerExpired, PRIZE_MAX, spendBand, timeBand, VISIT_MIN, type Evt, type Offer, type Profile } from './protocol'
import { useIntranet } from './state'
import { atPlace, distTo, PLACES, STAND, ZONES, zoneOf, type ZoneId } from './zones'
import { toLatLon } from '../geo/geo'
import { haptic, HAS_NATIVE, Native, type NativeOffer, type ZoneAuth } from '../native'
import { tNow } from './i18n'

const SID = [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(16).padStart(2, '0')).join('')
let started = false

export type OfferState = 'active' | 'expired' | 'used' | 'off' | 'generic'

export function isGeneric() {
  return useIntranet.getState().consent !== 'yes'
}

const AGE_PARAM = Number(new URLSearchParams(location.search).get('varsta'))
const DEMO_AGE = AGE_PARAM >= 14 && AGE_PARAM <= 99 ? AGE_PARAM : null

export function myProfile(now = Date.now()): Profile {
  const st = useIntranet.getState()
  const me = useStore.getState().me
  const day = st.today(now)
  const d = new Date(now)
  const brands = [...new Set(st.visits.filter(v => new Date(v.at).toDateString() === d.toDateString()).map(v => v.brand))]
  return {
    zone: me.real ? zoneOf(me.pos) : null,
    sx: st.demo.sex,
    ab: ageBand(DEMO_AGE ?? st.demo.age),
    db: me.real ? distBand(distTo(me.pos, STAND)) : null,
    sb: spendBand(day.lei),
    tb: timeBand((now - day.at) / 60_000),
    ov: brands,
  }
}

export function eligible(o: Offer) {
  const st = useIntranet.getState()
  if (st.consent !== 'yes' || !useStore.getState().me.real) return true
  return matchesTarget(myProfile(), { ...o, brand: o.brand })
}

export function offerState(o: Offer, now = Date.now()): OfferState {
  const st = useIntranet.getState()
  if (st.visits.some(v => v.offerId === o.id)) return 'used'
  if (!st.offersOn) return 'off'
  if (offerExpired(o, now) || o.status === 'stopped') return 'expired'
  if (isGeneric()) return 'generic'
  return 'active'
}

export function visibleOffers() {
  return Object.values(useIntranet.getState().offers).filter(eligible).sort((a, b) => b.sentAt - a.sentAt)
}

async function evt(e: Evt, once?: string) {
  const st = useIntranet.getState()
  if (once && st.sent[once]) return
  if (once) st.markSent(once)
  await publishPublic('evt', e)
}

type Roster = { id: 'roster'; roster: [string, number][]; at: number }

function onOffer(raw: unknown) {
  const r = raw as Roster | null
  if (r && r.id === 'roster' && Array.isArray(r.roster) && typeof r.at === 'number') return useIntranet.getState().applyRoster(r.roster.filter(x => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'number'), r.at)
  let o = raw as Offer
  if (!o || typeof o.id !== 'string' || typeof o.title !== 'string') return
  if (o.status === 'deleted') {
    const cur = useIntranet.getState().offers[o.id]
    if (cur && cur.sentAt !== o.sentAt) return
    return useIntranet.getState().removeOffer(o.id)
  }
  o = { ...o, desc: typeof o.desc === 'string' && o.desc.trim() ? o.desc.trim().slice(0, 140) : undefined, prize: typeof o.prize === 'string' ? o.prize.trim().slice(0, PRIZE_MAX) : '', minutes: typeof o.minutes === 'number' && o.minutes > 0 ? o.minutes : VISIT_MIN }
  if (offerExpired(o) && !useIntranet.getState().offers[o.id]) return
  const fresh = useIntranet.getState().upsertOffer(o)
  if (!fresh || !eligible(o) || !useIntranet.getState().offersOn) return
  void evt({ t: 'received', offer: o.id }, `${o.id}:received`)
  if (o.rev === 1 && Date.now() - o.sentAt < 120_000) pingOffer(o, o.title, tNow('Activare nouă', 'New activation'))
}

function pingOffer(o: Offer, text: string, tag: string) {
  useStore.getState().showChatPing({ nick: o.brand, text, peer: null, offer: o.id, tag, color: '#a3d8f4' })
}

function tick() {
  const st = useIntranet.getState()
  const me = useStore.getState().me
  const z = zoneOf(me.pos)
  if (z && me.real) st.seeZone(z)
  if (isOnline(meshLinkCount())) st.flushPending()
  if (st.consent !== 'yes' || !st.offersOn) return
  for (const o of Object.values(st.offers)) {
    if (offerState(o) !== 'active') continue
    const place = PLACES[o.poiId]
    if (o.audience === 'radius' && !st.sent[`${o.id}:near`] && eligible(o)) {
      const d = distTo(gpsPos(), place ?? STAND)
      if (d !== null && d <= Math.max(o.radius ?? 100, 100)) {
        st.markSent(`${o.id}:near`)
        pingOffer(o, o.prize ? tNow(`Ești lângă ${o.place.ro}. Premii: ${o.prize}`, `You’re near the ${o.place.en}. Prizes: ${o.prize}`) : tNow(`Ești lângă ${o.place.ro}. Treci pe la stand.`, `You’re near the ${o.place.en}. Drop by the booth.`), tNow('Lângă tine', 'Near you'))
        haptic('medium')
      }
    }
    if (!place || !atPlace(me.pos, place)) continue
    const dwell = st.addDwell(o.id, o.speed || 1)
    if (dwell < o.minutes * 60) continue
    st.addVisit({ offerId: o.id, brand: o.brand, title: o.title, place: o.place, zone: o.zone, at: Date.now(), minutes: o.minutes, prize: o.prize, pending: !isOnline(meshLinkCount()) })
    pingOffer(o, tNow('Ai terminat activarea. Premiile le primești la stand.', 'You finished the activation. Get your prize at the booth.'), tNow('Ai fost', 'Visited'))
    haptic('success')
    void evt({ t: 'visit', offer: o.id, min: o.minutes, sid: SID }, `${o.id}:visit`)
  }
}

export function onReturn() {
  const st = useIntranet.getState()
  if (isOnline(meshLinkCount())) st.flushPending()
  presence()
  void drainNative()
}

export function nativeOffers() {
  const st = useIntranet.getState()
  if (st.consent !== 'yes' || !st.offersOn || !st.bgZones) return [] as NativeOffer[]
  const now = Date.now()
  return Object.values(st.offers)
    .filter(o => !isGeneric() && o.status === 'active' && !offerExpired(o, now) && !st.visits.some(v => v.offerId === o.id) && !st.sent[`${o.id}:near`])
    .filter(o => matchesTarget({ ...myProfile(now), zone: o.zone, db: 0 }, o))
    .map((o): NativeOffer => {
      const title = `${o.brand}: ${o.title}`
      const prize = o.prize ? tNow(` Premii: ${o.prize}`, ` Prizes: ${o.prize}`) : ''
      if (o.audience === 'all') return { id: o.id, zone: o.zone, until: o.until, kind: 'all', title, body: tNow(`Activare nouă la ${o.place.ro}.`, `New activation at the ${o.place.en}.`) + prize }
      const body = (o.prize ? tNow(`Ești lângă ${o.place.ro}.`, `You’re near the ${o.place.en}.`) + prize : tNow(`Ești lângă ${o.place.ro}. Treci pe la stand.`, `You’re near the ${o.place.en}. Drop by the booth.`)).slice(0, 160)
      if (o.audience === 'mine') return { id: o.id, zone: o.zone, until: o.until, kind: 'zone', title, body }
      const ll = toLatLon((PLACES[o.poiId] ?? STAND).center)
      return { id: o.id, zone: o.zone, until: o.until, kind: 'radius', lat: ll.lat, lon: ll.lon, r: Math.max(o.radius ?? 100, 100), title, body }
    })
}

let lastSync = ''
function syncNative() {
  if (!HAS_NATIVE) return
  const offers = nativeOffers()
  const key = JSON.stringify(offers)
  if (key === lastSync) return
  lastSync = key
  void Native.setOffers({ offers }).catch(() => undefined)
}

async function drainNative() {
  if (!HAS_NATIVE) return
  const { events, open, chat } = await Native.drain().catch(() => ({ events: [], open: undefined, chat: undefined }))
  const st = useIntranet.getState()
  if (st.consent === 'yes' && st.offersOn && !st.incognito) {
    for (const e of events) {
      if (e.kind !== 'enter' || !ZONES.some(z => z.id === e.zone)) continue
      st.seeZone(e.zone as ZoneId)
      void publishPublic('evt', { t: 'here', sid: SID, ...myProfile(e.at), zone: e.zone as ZoneId, db: null } satisfies Evt, Math.min(Date.now(), e.at))
    }
  }
  if (open && st.offers[open]) { useStore.getState().setTab('home'); st.openOffer(open) }
  const kind = chat ? chatForChannel(chat.ch) : null
  if (chat && kind) openChat(kind === 'dm' ? chat.from : null)
}

export async function setBgZones(on: boolean): Promise<ZoneAuth | null> {
  if (!HAS_NATIVE) return null
  if (!on) {
    useIntranet.getState().setBgZones(false)
    await Native.zonesDisable().catch(() => undefined)
    syncNative()
    return null
  }
  const zones = ZONES.map(z => { const ll = toLatLon(z.at); return { id: z.id, lat: ll.lat, lon: ll.lon, r: 100 } })
  const { auth } = await Native.zonesEnable({ zones })
  useIntranet.getState().setBgZones(auth === 'always')
  if (auth !== 'always') await Native.zonesDisable().catch(() => undefined)
  syncNative()
  if (auth === 'always') haptic('success')
  return auth
}

function presence() {
  const st = useIntranet.getState()
  if (st.consent !== 'yes' || !st.offersOn || st.incognito) return
  void publishPublic('evt', { t: 'here', sid: SID, ...myProfile() } satisfies Evt)
}

export async function startIntranet() {
  if (started) return
  started = true
  onPublic((env, body) => {
    if (env.k === 'offer') onOffer(body)
  })
  await startMesh()
  if (useIntranet.getState().incognito) void setHidden(true)
  window.setInterval(tick, 1000)
  window.setInterval(presence, 20_000)
  window.setTimeout(presence, 3000)
  useIntranet.subscribe((st, prev) => { if (st.consent === 'yes' && prev.consent !== 'yes') window.setTimeout(presence, 1500) })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') window.setTimeout(onReturn, 2500) })
  if (HAS_NATIVE) {
    useIntranet.subscribe(st => {
      if (st.bgZones && (st.consent !== 'yes' || !st.offersOn)) void setBgZones(false)
      syncNative()
    })
    syncNative()
    window.setTimeout(() => void drainNative(), 3000)
    void Native.addListener('open', () => void drainNative())
    void Native.zonesStatus().then(s => { if (useIntranet.getState().bgZones && (!s.on || s.auth !== 'always')) useIntranet.getState().setBgZones(false) }).catch(() => undefined)
  }
}

export async function setOffersOn(on: boolean) {
  useIntranet.getState().setOffersOn(on)
  if (!on) await publishPublic('evt', { t: 'off' } satisfies Evt)
}

export async function setIncognito(on: boolean) {
  useIntranet.getState().setIncognito(on)
  await setHidden(on)
}

export function isOnline(links = useSquad.getState().links.length) {
  return links > 0 || navigator.onLine
}

export function useOnline() {
  const links = useSquad(s => s.links.length)
  return isOnline(links)
}
