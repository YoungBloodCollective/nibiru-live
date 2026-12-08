import type { XZ } from '../geo/geo'

const DIR = [-0.318, 0.652, -0.689]
const LEN = Math.hypot(DIR[0], DIR[1], DIR[2])

export const HOME = {
  target: [-60, -120] as XZ,
  dir: DIR.map(v => v / LEN) as [number, number, number],
  dist: 1000,
}

export function fovFor(aspect: number) {
  return aspect < 1 ? 42 : 30
}

export function fitHomeDistance(aspect: number, span = aspect < 1 ? 470 : 760) {
  const vfov = (fovFor(aspect) * Math.PI) / 180
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect)
  const d = aspect < 1 ? (span / 2) / Math.tan(hfov / 2) : Math.max((span / 2) / Math.tan(hfov / 2), (span * 0.42) / Math.tan(vfov / 2))
  HOME.dist = Math.min(2600, d)
  return HOME.dist
}
