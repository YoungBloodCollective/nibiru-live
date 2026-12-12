import { meshLinkCount, onPublic, publishPublic, setHidden, startMesh } from '../state/mesh'
import { useStore } from '../state/store'
import { useSquad } from '../state/squad'
import { ageBand, offerExpired, type Evt, type Offer } from './protocol'
import { useIntranet } from './state'
import { atPlace, nextZones, PLACES, zoneOf } from './zones'

const SID = [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(16).padStart(2, '0')).join('')
let started = false

export type OfferState = 'active' | 'expired' | 'budget' | 'used' | 'off' | 'generic'

export function isGeneric(o: Offer) {
  return o.audience === 'all' || useIntranet.getState().consent !== 'yes'
}

export function eligible(o: Offer) {
  const st = useIntranet.getState()
  if (o.audience === 'all' || st.consent !== 'yes') return true
  const me = useStore.getState().me
  if (!me.real) return true
  const z = zoneOf(me.pos)
  if (!z) return false
  if (o.audience === 'mine' && z !== o.zone) return false
  if (o.audience === 'next' && !nextZones(o.zone).includes(z)) return false
  if (o.audience === 'retarget' && !st.seenZones.includes(o.zone)) return false
  if (o.sex !== 'all' && o.sex !== st.demo.sex) return false
  return o.ages.length === 0 || o.ages.includes(ageBand(st.demo.age))
}

export function offerState(o: Offer, now = Date.now()): OfferState {
  const st = useIntranet.getState()
  if (st.visits.some(v => v.offerId === o.id)) return 'used'
  if (!st.offersOn) return 'off'
  if (isGeneric(o)) return 'generic'
  if (offerExpired(o, now) || o.status === 'stopped') return 'expired'
  if (o.status === 'budget') return 'budget'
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

function onOffer(o: Offer) {
  if (!o || typeof o.id !== 'string' || typeof o.stars !== 'number') return
  const fresh = useIntranet.getState().upsertOffer(o)
  if (!fresh || !eligible(o) || !useIntranet.getState().offersOn) return
  void evt({ t: 'received', offer: o.id }, `${o.id}:received`)
  if (o.rev === 1 && Date.now() - o.sentAt < 120_000) useStore.getState().showToast(`${o.brand}: ${o.title}`)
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
    if (!place || !atPlace(me.pos, place)) continue
    const dwell = st.addDwell(o.id, o.speed || 1)
    if (dwell < o.minutes * 60) continue
    st.addVisit({ offerId: o.id, brand: o.brand, title: o.title, place: o.place, zone: o.zone, at: Date.now(), minutes: o.minutes, stars: o.stars, pending: !isOnline(meshLinkCount()) })
    useStore.getState().showToast(`+${o.stars} ${useLangWord()} · ${o.brand}`)
    void evt({ t: 'visit', offer: o.id, min: o.minutes, sid: SID }, `${o.id}:visit`)
  }
}

function useLangWord() {
  return localStorage.getItem('nibiru-live:lang')?.includes('"en"') ? 'stars' : 'stele'
}

function presence() {
  const st = useIntranet.getState()
  if (st.consent !== 'yes') return
  const z = zoneOf(useStore.getState().me.pos)
  void publishPublic('evt', { t: 'here', zone: z, sid: SID, sx: st.demo.sex, ab: ageBand(st.demo.age) } satisfies Evt)
}

export async function startIntranet() {
  if (started) return
  started = true
  onPublic((env, body) => {
    if (env.k === 'offer') onOffer(body as Offer)
  })
  await startMesh()
  if (useIntranet.getState().incognito) void setHidden(true)
  window.setInterval(tick, 1000)
  window.setInterval(presence, 20_000)
  window.setTimeout(presence, 3000)
  useIntranet.subscribe((st, prev) => { if (st.consent === 'yes' && prev.consent !== 'yes') window.setTimeout(presence, 1500) })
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
