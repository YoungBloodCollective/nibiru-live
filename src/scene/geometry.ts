import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { XZ } from '../geo/geo'

export function shapeFrom(poly: XZ[]) {
  const s = new THREE.Shape()
  poly.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)))
  s.closePath()
  return s
}

export function flatPolys(polys: XZ[][], y: number) {
  const geos = polys.filter(p => p.length >= 3).map(p => {
    const g = new THREE.ShapeGeometry(shapeFrom(p))
    g.rotateX(-Math.PI / 2)
    g.translate(0, y, 0)
    return g
  })
  return geos.length ? mergeGeometries(geos) : new THREE.BufferGeometry()
}

export function extrudedPolys(items: { p: XZ[]; h: number }[], y = 0) {
  const geos = items.filter(i => i.p.length >= 3).map(i => {
    const g = new THREE.ExtrudeGeometry(shapeFrom(i.p), { depth: i.h, bevelEnabled: false })
    g.rotateX(-Math.PI / 2)
    g.translate(0, y, 0)
    return g
  })
  return geos.length ? mergeGeometries(geos.map(g => g.toNonIndexed())) : new THREE.BufferGeometry()
}

export function ribbons(lines: { p: XZ[]; w: number }[], y: number) {
  const pos: number[] = []
  for (const { p, w } of lines) {
    const h = w / 2
    for (let i = 0; i < p.length - 1; i++) {
      const [x1, z1] = p[i]
      const [x2, z2] = p[i + 1]
      const dx = x2 - x1
      const dz = z2 - z1
      const len = Math.hypot(dx, dz) || 1
      const nx = (-dz / len) * h
      const nz = (dx / len) * h
      const ex = (dx / len) * h * 0.5
      const ez = (dz / len) * h * 0.5
      const a = [x1 + nx - ex, y, z1 + nz - ez]
      const b = [x1 - nx - ex, y, z1 - nz - ez]
      const c = [x2 + nx + ex, y, z2 + nz + ez]
      const d = [x2 - nx + ex, y, z2 - nz + ez]
      pos.push(...a, ...c, ...b, ...b, ...c, ...d)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  const n = g.getAttribute('normal')
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0)
  return g
}

export function pointInPoly([x, z]: XZ, poly: XZ[]) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i]
    const [xj, zj] = poly[j]
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside
  }
  return inside
}

export function gridInPoly(poly: XZ[], step: number, jitter: number, rnd: () => number, margin = 0) {
  const xs = poly.map(p => p[0])
  const zs = poly.map(p => p[1])
  const out: XZ[] = []
  for (let x = Math.min(...xs) + margin; x < Math.max(...xs) - margin; x += step) {
    for (let z = Math.min(...zs) + margin; z < Math.max(...zs) - margin; z += step) {
      const p: XZ = [x + (rnd() - 0.5) * jitter, z + (rnd() - 0.5) * jitter]
      if (pointInPoly(p, poly)) out.push(p)
    }
  }
  return out
}

export function mulberry(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function polyline(p: XZ[]) {
  const segs: { a: XZ; b: XZ; len: number; acc: number }[] = []
  let acc = 0
  for (let i = 0; i < p.length - 1; i++) {
    const len = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1])
    segs.push({ a: p[i], b: p[i + 1], len, acc })
    acc += len
  }
  return {
    length: acc,
    at(d: number): { pos: XZ; angle: number } {
      const s = segs.find(sg => d <= sg.acc + sg.len) ?? segs[segs.length - 1]
      const t = Math.min(1, Math.max(0, (d - s.acc) / (s.len || 1)))
      return { pos: [s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t], angle: Math.atan2(s.b[0] - s.a[0], s.b[1] - s.a[1]) }
    },
  }
}
