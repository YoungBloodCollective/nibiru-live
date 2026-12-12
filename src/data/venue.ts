import { tNow } from '../intranet/i18n'
import type { XZ } from '../geo/geo'
import { NIBIRU } from './layout'

export type Category = 'stage' | 'sponsor' | 'food' | 'bar' | 'activity' | 'shop' | 'wc' | 'entry' | 'medic' | 'info'

export interface Poi {
  id: string
  name: string
  cat: Category
  pos: XZ
  desc?: string
  sub?: string
  items?: string[]
  campaign?: string
  num?: number
}

const CAT_EN: Record<Category, string> = { stage: 'Stages', sponsor: 'Sponsors', food: 'Food', bar: 'Bars', activity: 'Activities', shop: 'Shopping', wc: 'Toilets', entry: 'Entrances', medic: 'Medical', info: 'Info & services' }
export function catLabel(c: Category) {
  return tNow(CATEGORY[c].label, CAT_EN[c])
}

export const CATEGORY: Record<Category, { label: string; color: string; icon: string }> = {
  stage: { label: 'Scene', color: '#ff4d9d', icon: 'stage' },
  sponsor: { label: 'Sponsori', color: '#ffb86b', icon: 'sponsor' },
  food: { label: 'Food', color: '#ff7a45', icon: 'food' },
  bar: { label: 'Baruri', color: '#ec4aa4', icon: 'bar' },
  activity: { label: 'Activități', color: '#22d3ee', icon: 'activity' },
  shop: { label: 'Shopping', color: '#8b5cf6', icon: 'shop' },
  wc: { label: 'Toalete', color: '#12b6c9', icon: 'wc' },
  entry: { label: 'Intrări', color: '#f2a133', icon: 'entry' },
  medic: { label: 'Medical', color: '#ef4646', icon: 'medic' },
  info: { label: 'Info & servicii', color: '#94a3b8', icon: 'info' },
}

const STAGES: Record<string, { name: string; sub: string; desc?: string }> = {
  'nib-155': { name: 'Main Stage', sub: 'Nibiru Arena', desc: 'Scena principală, în Nibiru Arena. Aici cântă headlinerii serii.' },
  'nib-350': { name: 'Center Stage', sub: 'Promenadă' },
  'nib-405': { name: 'Dome Stage', sub: 'Nibiru Space Theater' },
  'nib-195': { name: 'Scena 01', sub: 'Beer Garden' },
}

const SPONSORS = new Set([
  'nib-003', 'nib-005', 'nib-315', 'nib-310', 'nib-317', 'nib-141', 'nib-143', 'nib-148', 'nib-314', 'nib-311', 'nib-309',
  'nib-153', 'nib-191', 'nib-304', 'nib-193', 'nib-194', 'nib-142', 'nib-152', 'nib-213', 'nib-168', 'nib-404', 'nib-011', 'nib-267',
])

const RIDES = new Set(['nib-006', 'nib-318', 'nib-319', 'nib-320', 'nib-207', 'nib-209', 'nib-013', 'nib-075', 'nib-255'])

function categorize(id: string, nib: string): Category {
  if (STAGES[id]) return 'stage'
  if (SPONSORS.has(id)) return 'sponsor'
  if (RIDES.has(id)) return 'activity'
  switch (nib) {
    case 'food':
    case 'coffee':
      return 'food'
    case 'nightlife':
      return 'bar'
    case 'activities':
    case 'entertainment':
      return 'activity'
    case 'shopping':
    case 'beauty':
      return 'shop'
    case 'toilets':
      return 'wc'
    case 'entries':
      return 'entry'
    case 'medical':
      return 'medic'
    default:
      return 'info'
  }
}

const NAMES: Record<string, string> = { 'nib-117': 'Toalete', 'nib-129': 'Toalete', 'nib-095': 'Cort medical', 'nib-008': 'Poarta 2', 'nib-156': 'Poarta 1' }

function buildPois(): Poi[] {
  return NIBIRU.pois.map(p => {
    const stage = STAGES[p.id]
    const cat = categorize(p.id, p.cat)
    return { id: p.id, name: stage?.name ?? NAMES[p.id] ?? p.name, cat, pos: p.pos, desc: stage?.desc ?? (p.desc || undefined), sub: stage?.sub }
  })
}

export const POIS: Poi[] = buildPois()

export const POI_BY_ID: Record<string, Poi> = Object.fromEntries(POIS.map(p => [p.id, p]))

export const MAP_CATS: Category[] = ['stage', 'sponsor', 'food', 'bar', 'activity', 'wc', 'entry', 'medic', 'info', 'shop']

export const STAGE_IDS = ['nib-155', 'nib-350', 'nib-405']

const NAMED = POIS.filter(p => ['stage', 'sponsor', 'activity'].includes(p.cat))

export function nearestPlace(p: XZ) {
  return NAMED.reduce((a, b) => (Math.hypot(b.pos[0] - p[0], b.pos[1] - p[1]) < Math.hypot(a.pos[0] - p[0], a.pos[1] - p[1]) ? b : a))
}
