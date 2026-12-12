import { tNow } from '../intranet/i18n'
import { useEffect, useState } from 'react'
import { festivalNow, LINEUP } from '../data/lineup'
import { POI_BY_ID, POIS, type Category, type Poi } from '../data/venue'
import type { XZ } from '../geo/geo'
import { useStore } from './store'

export type Level = 'ok' | 'busy' | 'full'

export interface CrowdInfo {
  people: number
  wait: number | null
  level: Level
  source: 'live' | 'demo'
}

interface Queue { servers: number; min: number; base: number }

const QUEUE: Partial<Record<Category, Queue>> = {
  wc: { servers: 8, min: 1.2, base: 52 },
  bar: { servers: 4, min: 0.8, base: 22 },
  food: { servers: 3, min: 1.5, base: 15 },
  entry: { servers: 10, min: 0.25, base: 60 },
  sponsor: { servers: 4, min: 2, base: 10 },
  activity: { servers: 4, min: 2, base: 10 },
}

const STAGE: Record<string, [number, number]> = { 'nib-155': [6000, 1800], 'nib-350': [1800, 400], 'nib-405': [900, 200], 'nib-195': [400, 80] }

export const PHONES_PER_PERSON = 1 / 5
const ZONE_RADIUS = 35
const STAGE_RADIUS = 90
const WINDOW_MS = 6 * 60 * 1000

export function hasQueue(cat: Category) {
  return !!QUEUE[cat]
}

export function zoneFor(pos: XZ): string | null {
  let best: { id: string; d: number } | null = null
  for (const p of POIS) {
    const r = p.cat === 'stage' ? STAGE_RADIUS : QUEUE[p.cat] ? ZONE_RADIUS : 0
    if (!r) continue
    const d = Math.hypot(p.pos[0] - pos[0], p.pos[1] - pos[1])
    const score = p.cat === 'stage' ? d + 40 : d
    if (d <= r && (!best || score < best.d)) best = { id: p.id, d: score }
  }
  return best?.id ?? null
}

const reports = new Map<string, { z: string; ts: number }>()

export function observe(from: string, zone: string, ts: number) {
  if (!POI_BY_ID[zone]) return
  const prev = reports.get(from)
  if (!prev || prev.ts <= ts) reports.set(from, { z: zone, ts })
}

function liveCounts() {
  const cutoff = Date.now() - WINDOW_MS
  const counts = new Map<string, number>()
  for (const [k, r] of reports) {
    if (r.ts < cutoff) { reports.delete(k); continue }
    counts.set(r.z, (counts.get(r.z) ?? 0) + 1)
  }
  return counts
}

function h(s: string, n: number) {
  let x = 2166136261 ^ n
  for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619)
  x ^= x >>> 13
  x = Math.imul(x, 0x5bd1e995)
  return ((x ^ (x >>> 15)) >>> 0) / 4294967296
}

function between(minutes: number, day: number) {
  const main = LINEUP.filter(s => s.stageId === 'nib-155' && s.day === day)
  const playing = main.some(s => s.start <= minutes && minutes < s.end)
  const head = main.some(s => s.headliner && s.start <= minutes && minutes < s.end)
  return { gap: !playing && main.some(s => s.start > minutes), head }
}

function waitFor(q: Queue, people: number) {
  return Math.round((Math.max(0, people - q.servers) * q.min) / q.servers)
}

function level(wait: number): Level {
  return wait < 5 ? 'ok' : wait < 12 ? 'busy' : 'full'
}

function stageLevel(id: string, people: number): Level {
  const [peak] = STAGE[id] ?? [400]
  return people > peak * 0.75 ? 'full' : people > peak * 0.4 ? 'busy' : 'ok'
}

function demoPeople(p: Poi, day: number, minutes: number): number {
  const bucket = Math.floor(minutes / 6)
  const noise = 0.15 + 1.9 * Math.pow(h(p.id, bucket), 1.6)
  if (p.cat === 'stage') {
    const sets = LINEUP.filter(s => s.stageId === p.id && s.day === day)
    const now = sets.find(s => s.start <= minutes && minutes < s.end)
    const [peak, idle] = STAGE[p.id] ?? [350, 60]
    const v = now ? peak * (now.headliner ? 1.35 : 0.85 + h(p.id, day) * 0.3) : idle
    return Math.round(v * (0.9 + h(p.id, bucket) * 0.2))
  }
  const q = QUEUE[p.cat]
  if (!q) return 0
  const { gap, head } = between(minutes, day)
  let f = 1
  if (p.cat === 'wc' || p.cat === 'bar') f *= gap ? 1.9 : 1
  if (head && (p.cat === 'food' || p.cat === 'sponsor' || p.cat === 'activity')) f *= 0.6
  if (p.cat === 'entry') f *= minutes < 22 * 60 ? 1.4 : 0.35
  if (minutes > 26 * 60) f *= 0.6
  return Math.round(q.base * f * noise)
}

export function crowdMap(demo: boolean): Map<string, CrowdInfo> {
  const out = new Map<string, CrowdInfo>()
  const live = liveCounts()
  const phones = [...live.values()].reduce((a, b) => a + b, 0)
  if (phones >= 3) {
    for (const [id, phones] of live) {
      const p = POI_BY_ID[id]
      if (!p) continue
      const people = Math.round(phones / PHONES_PER_PERSON)
      const q = QUEUE[p.cat]
      const wait = q ? waitFor(q, people) : null
      out.set(id, { people, wait, level: wait === null ? stageLevel(id, people) : level(wait), source: 'live' })
    }
    return out
  }
  const now = festivalNow()
  if (!demo && !now.simulated) return out
  for (const p of POIS) {
    if (p.cat !== 'stage' && !QUEUE[p.cat]) continue
    const people = demoPeople(p, now.day, now.minutes)
    const q = QUEUE[p.cat]
    const wait = q ? waitFor(q, people) : null
    out.set(p.id, { people, wait, level: wait === null ? stageLevel(p.id, people) : level(wait), source: 'demo' })
  }
  return out
}

let tick = 0
const listeners = new Set<() => void>()
export function crowdChanged() {
  tick++
  listeners.forEach(l => l())
}

export function useCrowd() {
  const demo = useStore(s => s.demo)
  useStore(s => s.clock)
  const [, setT] = useState(tick)
  useEffect(() => {
    const l = () => setT(tick)
    listeners.add(l)
    const t = window.setInterval(l, 30000)
    return () => { listeners.delete(l); window.clearInterval(t) }
  }, [])
  return crowdMap(demo)
}

export function fmtPeople(n: number) {
  const r = n >= 1000 ? Math.round(n / 100) * 100 : n >= 100 ? Math.round(n / 10) * 10 : n >= 20 ? Math.round(n / 5) * 5 : n
  const txt = r.toLocaleString('ro-RO')
  return tNow(`${r === 0 ? 'nimeni' : `~${txt}${r >= 20 ? ' de' : ''} ${r === 1 ? 'om' : 'oameni'}`}`, r === 0 ? 'nobody' : `~${r.toLocaleString('en-US')} ${r === 1 ? 'person' : 'people'}`)
}

const LVL = { ok: ['liber', 'quiet'], busy: ['aglomerat', 'busy'], full: ['coadă mare', 'long queue'] } as const
const STAGE_LVL = { ok: ['loc în față', 'room up front'], busy: ['se umple', 'filling up'], full: ['plin în față', 'packed up front'] } as const
export const levelLabel = (l: Level) => tNow(LVL[l][0], LVL[l][1])
export const stageLevelLabel = (l: Level) => tNow(STAGE_LVL[l][0], STAGE_LVL[l][1])

export function fasterAlternative(poi: Poi, map: Map<string, CrowdInfo>, me: XZ | null) {
  const cur = map.get(poi.id)
  if (!cur || cur.wait === null || cur.level === 'ok') return null
  const from = me ?? poi.pos
  const walk = (p: Poi) => Math.hypot(p.pos[0] - from[0], p.pos[1] - from[1]) / 75
  const options = POIS.filter(p => p.cat === poi.cat && p.id !== poi.id && map.get(p.id)?.wait !== null && map.get(p.id) !== undefined)
    .map(p => ({ p, wait: map.get(p.id)!.wait!, walk: walk(p) }))
    .filter(o => o.walk < 8 && o.wait + o.walk < cur.wait! - 3)
    .sort((a, b) => a.wait + a.walk - (b.wait + b.walk))
  return options[0] ?? null
}
