import type { ZoneId } from './zones'

export type Audience = 'mine' | 'next' | 'retarget' | 'all'
export type Sex = 'all' | 'f' | 'm'
export const AGE_BANDS = ['16–17', '18–24', '25–34', '35–44', '45+'] as const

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
  audience: Audience
  sex: Sex
  ages: number[]
  status: 'active' | 'budget' | 'stopped'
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
