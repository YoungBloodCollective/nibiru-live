import raw from './osm-local.json'
import type { XZ } from '../geo/geo'

export interface OsmData {
  attribution: string
  origin: { lat: number; lon: number }
  mPerDeg: { lat: number; lon: number }
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number }
  sea: XZ[]
  areas: { k: string; n?: string | null; p: XZ[] }[]
  roads: { k: string; w: number; p: XZ[] }[]
  rail: XZ[][]
  buildings: { p: XZ[]; h: number }[]
}

export const OSM = raw as unknown as OsmData
