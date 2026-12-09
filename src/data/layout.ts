import raw from './nibiru.json'
import { OSM } from './osm'
import type { XZ } from '../geo/geo'

export interface NibiruBuilding { id: string; name: string; h: number; model: string | null; ring: XZ[] }
export interface NibiruData {
  source: string
  buildings: NibiruBuilding[]
  surfaces: { t: string; ring: XZ[] }[]
  trees: [number, number, number, number][]
  spheres: { pos: XZ; h: number; color: string; dome: boolean }[]
  pois: { id: string; name: string; cat: string; desc: string; pos: XZ }[]
}

export const NIBIRU = raw as unknown as NibiruData

export const BUILDING_BY_ID: Record<string, NibiruBuilding> = Object.fromEntries(NIBIRU.buildings.map(b => [b.id, b]))

export const ANCHORS = {
  mainStage: [-1.5, 123.4] as XZ,
  mainField: [32.5, 29.3] as XZ,
  mainCrowd: [17.2, 71.7] as XZ,
  centerStage: [247.5, -76.6] as XZ,
  centerField: [165.5, -19.6] as XZ,
  domeStage: [120.4, 6.9] as XZ,
}

export const VENUE_POLY: XZ[] = [[-143.5, -281.5], [-202.5, -181.5], [-217.5, -141.5], [-282.5, 31], [-235.5, 55.5], [117, 184], [116, 215], [183.5, 260.5], [195, 233], [156, 209.5], [243.5, 11.5], [289, 18], [308, -27], [266.5, -46.5], [283, -98.5], [336.5, -92], [308.5, -138.5], [259.5, -157], [229.5, -113.5], [-9.5, -196.5], [-13.5, -234]]

export const CAMP_POLY: XZ[] = OSM.areas.find(a => a.k === 'camp')?.p ?? []

export const BOUNDS = { minX: -700, maxX: 720, minZ: -780, maxZ: 640 }
