import { inVenue, pointInPolygon, type XZ } from '../geo/geo'
import { BUILDING_BY_ID } from '../data/layout'

export type ZoneId = 'arena' | 'beer' | 'promenade' | 'fool'

export const ZONES: { id: ZoneId; ro: string; en: string; at: XZ }[] = [
  { id: 'arena', ro: 'Arenă', en: 'Arena', at: [17.2, 71.7] },
  { id: 'beer', ro: 'Berărie', en: 'Beer Garden', at: [-124.6, -187.7] },
  { id: 'promenade', ro: 'Promenadă', en: 'Promenade', at: [165.5, -19.6] },
  { id: 'fool', ro: 'The Fool', en: 'The Fool', at: [108.3, 41.8] },
]

export const ZONE_BY_ID = Object.fromEntries(ZONES.map(z => [z.id, z])) as Record<ZoneId, (typeof ZONES)[number]>

export function nearestZone(p: XZ): ZoneId {
  return ZONES.reduce((a, b) => (Math.hypot(b.at[0] - p[0], b.at[1] - p[1]) < Math.hypot(a.at[0] - p[0], a.at[1] - p[1]) ? b : a)).id
}

export function zoneOf(p: XZ | null): ZoneId | null {
  if (!p || !inVenue(p)) return null
  return nearestZone(p)
}

export function nextZones(z: ZoneId): ZoneId[] {
  const at = ZONE_BY_ID[z].at
  const others = ZONES.filter(o => o.id !== z).sort((a, b) => Math.hypot(a.at[0] - at[0], a.at[1] - at[1]) - Math.hypot(b.at[0] - at[0], b.at[1] - at[1]))
  return [z, others[0].id]
}

export function zoneName(z: ZoneId | null, lang: 'ro' | 'en') {
  return z ? ZONE_BY_ID[z][lang] : lang === 'en' ? 'No zone' : 'Fără zonă'
}

export interface Place { poiId: string; rings: XZ[][]; center: XZ; zone: ZoneId }

function placeFor(poiId: string, buildingIds: string[]): Place {
  const rings = buildingIds.map(id => BUILDING_BY_ID[id]?.ring).filter((r): r is XZ[] => !!r)
  const pts = rings.flat()
  const center: XZ = pts.length ? [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length] : [0, 0]
  return { poiId, rings, center, zone: nearestZone(center) }
}

export const PLACES: Record<string, Place> = {
  'nib-146': placeFor('nib-146', ['nib-146', 'nib-147']),
}

export function atPlace(p: XZ | null, place: Place, margin = 12) {
  if (!p) return false
  if (place.rings.some(r => pointInPolygon(p, r))) return true
  return Math.hypot(p[0] - place.center[0], p[1] - place.center[1]) <= margin + 14
}
