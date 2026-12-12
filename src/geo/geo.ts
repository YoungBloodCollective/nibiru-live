import { tNow } from '../intranet/i18n'
import { OSM as osm } from '../data/osm'

export type XZ = [number, number]

const { origin, mPerDeg, bounds } = osm

export const BOUNDS = bounds

export function toLocal(lat: number, lon: number): XZ {
  return [(lon - origin.lon) * mPerDeg.lon, -(lat - origin.lat) * mPerDeg.lat]
}

export function toLatLon([x, z]: XZ): { lat: number; lon: number } {
  return { lat: origin.lat - z / mPerDeg.lat, lon: origin.lon + x / mPerDeg.lon }
}

export function dist(a: XZ, b: XZ) {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

export function inBounds([x, z]: XZ, pad = 0) {
  return x >= bounds.minX - pad && x <= bounds.maxX + pad && z >= bounds.minZ - pad && z <= bounds.maxZ + pad
}

export function pointInPolygon([x, z]: XZ, poly: XZ[]) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i]
    const [xj, zj] = poly[j]
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside
  }
  return inside
}

export const VENUE: XZ[] = (osm.areas.find(a => a.k === 'venue')?.p ?? [])

export function inVenue(p: XZ) {
  return pointInPolygon(p, VENUE)
}

export function bearingLabel(from: XZ, to: XZ) {
  const ang = (Math.atan2(to[0] - from[0], -(to[1] - from[1])) * 180) / Math.PI
  const dirs = tNow('N NE E SE S SV V NV', 'N NE E SE S SW W NW').split(' ')
  return dirs[Math.round(((ang + 360) % 360) / 45) % 8]
}

export function fmtDist(m: number) {
  return m < 1000 ? `${Math.round(m / 5) * 5} m` : `${(m / 1000).toFixed(1)} km`
}

export function walkMinutes(m: number) {
  return Math.max(1, Math.round((m * 1.3) / 70))
}
