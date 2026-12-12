import { PRIVACY_MIN } from '../intranet/protocol'

const MIN = 60_000
const wave = (t: number, periodMin: number, phase = 0) => Math.sin((2 * Math.PI * t) / (periodMin * MIN) + phase)

export const SEX_SHARE = { f: 0.54, m: 0.46 }
export const AGE_SHARE = [0.03, 0.45, 0.3, 0.14, 0.08]

export function simZone(t: number) {
  return Math.round(124 + 14 * wave(t, 47) + 6 * wave(t, 13, 1.3) + 2.5 * wave(t, 3.7, 0.4))
}

export function simNextZone(t: number) {
  return Math.round(176 + 11 * wave(t, 53, 2.1) + 4 * wave(t, 9, 0.7))
}

export function simFestival(t: number) {
  return Math.round(2340 + 70 * wave(t, 61, 0.9) + 18 * wave(t, 7, 2))
}

function hourBase(h: number) {
  return 34 + 25 * Math.sin((2 * Math.PI * (h - 13)) / 24)
}

export function simYesterdayHour(h: number) {
  return Math.max(2, Math.round(hourBase(h) * (1 + 0.07 * Math.sin(h * 1.7))))
}

export function simTodayHour(h: number) {
  return Math.max(2, Math.round(hourBase(h) * (1.06 + 0.05 * Math.sin(h * 2.3 + 1))))
}

export function simAvgSec(t: number) {
  return Math.round(400 + 12 * wave(t, 37, 0.3))
}

export const YESTERDAY_AVG_SEC = 435

export function share(sex: 'all' | 'f' | 'm', ages: number[]) {
  const s = sex === 'all' ? 1 : SEX_SHARE[sex]
  const a = ages.reduce((sum, i) => sum + (AGE_SHARE[i] ?? 0), 0)
  return s * a
}

export function offerSimVisits(seed: number, received: number, minutes: number, elapsedMin: number) {
  if (received <= 0 || minutes <= 0 || elapsedMin <= 1) return 0
  const cap = received * (0.42 + 0.08 * ((seed % 7) / 6))
  return Math.floor(cap * (1 - Math.exp(-(elapsedMin - 1) / 20)))
}

export function offerSimConversions(visits: number) {
  return Math.floor(visits * 0.3)
}

export function gate(n: number) {
  return n > 0 && n < PRIVACY_MIN ? null : n
}

export function seedOf(id: string) {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}
