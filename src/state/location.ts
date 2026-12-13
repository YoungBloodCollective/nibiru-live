import { GEO, geoGranted } from '../native'
import { inVenue, toLocal, type XZ } from '../geo/geo'
import { useStore } from './store'

const GATE: XZ = [145.8, 164.6]
const MAX_ACC = 80
const ACCEL = 0.8
const MAX_SPEED = 7

type Axis = { x: number; v: number; a: number; b: number; c: number }

let watchId: number | null = null
let lastRaw: XZ | null = null
let anchor: { gps: XZ; map: XZ } | null = null
let filter: { ax: [Axis, Axis]; t: number; strikes: number } | null = null

function current(): Promise<GeolocationPosition | null> {
  const geo = GEO
  if (!geo) return Promise.resolve(null)
  return new Promise(resolve => {
    geo.getCurrentPosition(p => resolve(p), () => resolve(null), { enableHighAccuracy: true, timeout: 8000, maximumAge: 5000 })
  })
}

export function resetFilter() {
  filter = null
}

function predict(s: Axis, dt: number): Axis {
  const q = ACCEL * ACCEL
  const x = s.x + s.v * dt
  const a = s.a + 2 * dt * s.b + dt * dt * s.c + q * dt ** 4 / 4
  const b = s.b + dt * s.c + q * dt ** 3 / 2
  const c = s.c + q * dt * dt
  return { x, v: s.v, a, b, c }
}

function update(s: Axis, z: number, r: number): Axis {
  const S = s.a + r
  const k0 = s.a / S
  const k1 = s.b / S
  const y = z - s.x
  const v = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, s.v + k1 * y))
  return { x: s.x + k0 * y, v, a: (1 - k0) * s.a, b: (1 - k0) * s.b, c: s.c - k1 * s.b }
}

export function kalman(z: XZ, acc: number, t: number): XZ {
  const r = Math.max(acc, 3) ** 2
  const fresh = (i: 0 | 1): Axis => ({ x: z[i], v: 0, a: r, b: 0, c: 1 })
  if (!filter) {
    filter = { ax: [fresh(0), fresh(1)], t, strikes: 0 }
    return z
  }
  const dt = Math.min(30, Math.max(0, (t - filter.t) / 1000))
  const pr: [Axis, Axis] = [predict(filter.ax[0], dt), predict(filter.ax[1], dt)]
  const miss = Math.hypot(z[0] - pr[0].x, z[1] - pr[1].x)
  const gate = 3 * Math.sqrt(Math.max(pr[0].a, pr[1].a) + r) + 10
  if (miss > gate && filter.strikes < 2) {
    filter = { ...filter, strikes: filter.strikes + 1 }
    return [pr[0].x, pr[1].x]
  }
  if (miss > gate) {
    filter = { ax: [fresh(0), fresh(1)], t, strikes: 0 }
    return z
  }
  filter = { ax: [update(pr[0], z[0], r), update(pr[1], z[1], r)], t, strikes: 0 }
  return [filter.ax[0].x, filter.ax[1].x]
}

export function velocity(): XZ {
  if (!filter || Date.now() - filter.t > 5000) return [0, 0]
  const v: XZ = [filter.ax[0].v, filter.ax[1].v]
  return Math.hypot(v[0], v[1]) < 0.4 ? [0, 0] : v
}

export function placeFromFix(raw: XZ, acc: number, prev: XZ | null, t = Date.now()): { pos: XZ; relative: boolean } {
  if (inVenue(raw)) {
    if (anchor) resetFilter()
    anchor = null
    return { pos: kalman(raw, acc, t), relative: false }
  }
  if (!anchor) {
    anchor = { gps: raw, map: prev ?? GATE }
    resetFilter()
  }
  const target: XZ = [anchor.map[0] + raw[0] - anchor.gps[0], anchor.map[1] + raw[1] - anchor.gps[1]]
  return { pos: kalman(target, acc, t), relative: true }
}

function onFix(p: GeolocationPosition) {
  if (p.coords.accuracy > MAX_ACC) return
  const raw = toLocal(p.coords.latitude, p.coords.longitude)
  lastRaw = raw
  const prev = useStore.getState().me.pos
  const { pos, relative } = placeFromFix(raw, p.coords.accuracy, prev, p.timestamp || Date.now())
  useStore.getState().setMe({ pos: [Math.round(pos[0] * 10) / 10, Math.round(pos[1] * 10) / 10], acc: Math.round(p.coords.accuracy), source: 'gps', outside: false, real: !relative })
}

export function gpsPos(): XZ | null {
  const me = useStore.getState().me
  return me.real ? me.pos : me.source === 'gps' ? lastRaw : null
}

export function startTracking() {
  if (watchId !== null || !GEO) return
  watchId = GEO.watchPosition(onFix, () => undefined, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 })
}

export async function resumeTrackingIfAllowed() {
  try {
    if (await geoGranted()) startTracking()
  } catch {
    return
  }
}

export function moveMeTo(pos: XZ) {
  anchor = lastRaw ? { gps: lastRaw, map: pos } : null
  resetFilter()
  useStore.getState().setMe({ pos, acc: 5, source: 'demo', outside: false, real: false })
  useStore.getState().fly(pos, 300)
}

export async function locateMe() {
  const st = useStore.getState()
  if (!st.me.pos) {
    st.showToast('Caut locația ta…')
    const fix = await current()
    if (fix) onFix(fix)
    if (fix && useStore.getState().me.pos) {
      if (!inVenue(toLocal(fix.coords.latitude, fix.coords.longitude))) useStore.getState().showToast('Nu ești la Nibiru acum. Te-am pus la intrare și te urmăresc de acolo.')
    } else {
      useStore.getState().setMe({ pos: GATE, acc: 5, source: 'demo', outside: false })
      useStore.getState().showToast('N-am primit locația. Te-am pus la intrare (demo).')
    }
  }
  startTracking()
  const pos = useStore.getState().me.pos
  if (pos) useStore.getState().fly(pos, 320)
  return pos
}
