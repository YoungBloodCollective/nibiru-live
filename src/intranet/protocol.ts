import type { ZoneId } from './zones'

export type Audience = 'mine' | 'radius' | 'all'
export type Sex = 'all' | 'f' | 'm'
export type Other = 'any' | 'yes' | 'no'
export const AGE_BANDS = ['14–17', '18–24', '25–34', '35–44', '45+'] as const
export const SPEND_BANDS = ['0–50 lei', '50–150 lei', '150–300 lei', '300+ lei'] as const
export const TIME_BANDS = [['sub 1 oră', 'under 1 h'], ['1–3 ore', '1–3 h'], ['3–6 ore', '3–6 h'], ['peste 6 ore', 'over 6 h']] as const
export const DIST_BANDS = [10, 20, 50, 100, 200, 300, 400, 500] as const
export const RADII = [100, 200, 300, 400, 500] as const
export const NEAR_M = 10
export const AROUND_M = 20

export interface Offer {
  id: string
  brand: string
  title: string
  poiId: string
  place: { ro: string; en: string }
  zone: ZoneId
  stars: number
  minutes: number
  sentAt: number
  until: number
  desc?: string
  audience: Audience
  radius?: number
  sex: Sex
  ages: number[]
  spend?: number[]
  time?: number[]
  other?: Other
  adult?: boolean
  status: 'active' | 'budget' | 'stopped' | 'deleted'
  speed: number
  rev: number
}

export type EvtType = 'received' | 'visit' | 'conversion' | 'off' | 'here'

export interface Evt {
  t: EvtType
  offer?: string
  zone?: ZoneId | null
  sid?: string
  min?: number
  sx?: 'f' | 'm'
  ab?: number
  db?: number | null
  sb?: number
  tb?: number
  ov?: string[]
}

export interface Profile { zone: ZoneId | null; sx?: 'f' | 'm'; ab?: number; db?: number | null; sb?: number; tb?: number; ov?: string[] }

export interface Target { audience: Audience; zone: ZoneId; radius?: number; sex: Sex; ages: number[]; spend?: number[]; time?: number[]; other?: Other; adult?: boolean; brand: string }

export function inPool(p: Profile, t: Pick<Target, 'audience' | 'zone' | 'radius'>) {
  if (t.audience === 'all') return true
  if (t.audience === 'radius') return p.db != null && p.db <= (t.radius ?? 0)
  return p.zone === t.zone
}

export function matchesTarget(p: Profile, t: Target) {
  if (!inPool(p, t)) return false
  if (t.adult && !(p.ab !== undefined && p.ab > 0)) return false
  if (t.sex !== 'all' && p.sx !== t.sex) return false
  if (t.ages.length && t.ages.length < AGE_BANDS.length && (p.ab === undefined || !t.ages.includes(p.ab))) return false
  if (t.spend?.length && t.spend.length < SPEND_BANDS.length && (p.sb === undefined || !t.spend.includes(p.sb))) return false
  if (t.time?.length && t.time.length < TIME_BANDS.length && (p.tb === undefined || !t.time.includes(p.tb))) return false
  if (t.other && t.other !== 'any') {
    const others = (p.ov ?? []).some(b => b !== t.brand)
    if (t.other === 'yes' ? !others : others) return false
  }
  return true
}

export function distBand(m: number | null) {
  if (m == null || !Number.isFinite(m)) return null
  return DIST_BANDS.find(b => m <= b) ?? null
}

export function spendBand(lei: number) {
  return lei < 50 ? 0 : lei < 150 ? 1 : lei < 300 ? 2 : 3
}

export function timeBand(min: number) {
  return min < 60 ? 0 : min < 180 ? 1 : min < 360 ? 2 : 3
}

const PRAG = typeof location === 'undefined' ? NaN : Number(new URLSearchParams(location.search).get('prag'))
export const PRIVACY_MIN = Number.isInteger(PRAG) && PRAG >= 1 ? PRAG : 5
export const DEMO_SPEED = 60

export function offerExpired(o: Offer, now = Date.now()) {
  return o.until > 0 && now > o.until
}

export function ageBand(age: number) {
  if (age < 18) return 0
  if (age < 25) return 1
  if (age < 35) return 2
  if (age < 45) return 3
  return 4
}
