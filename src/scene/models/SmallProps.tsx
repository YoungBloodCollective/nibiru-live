import { useMemo } from 'react'
import * as THREE from 'three'
import { Glow, InstancedGlows, InstancedModel, Static, type InstanceItem } from './Instanced'
import { B, beamBox, buildModel, cached, Cy, lazy, NEON, NEON_LIST, part, Tor, type GroupProps, type Part, type V2 } from './kit'

const barricadeModel = lazy(() => {
  const P: Part[] = []
  for (const x of [-0.85, 0.85]) {
    P.push(beamBox([x, 0, -0.35], [x, 1.1, 0], 0.06, '#e8e4ff'))
    P.push(beamBox([x, 0, 0.35], [x, 1.1, 0], 0.06, '#e8e4ff'))
  }
  for (const y of [0.95, 0.55]) {
    for (let i = 0; i < 6; i++) {
      const red = (i + (y > 0.7 ? 0 : 1)) % 2 === 0
      P.push(B(0.34, 0.26, 0.05, red ? '#ffffff' : '#f4f4f4', [-0.85 + 0.17 + i * 0.34, y, 0], { layer: red ? 'tint' : 'fixed' }))
    }
  }
  P.push(Cy(0.07, 0.07, 0.12, 8, '#ffb000', [0.85, 1.18, 0], { layer: 'glow', glow: 2.6 }))
  return buildModel(P)
})

export interface BarricadeProps extends GroupProps {
  color?: string
}

export function Barricade({ color = '#e8202a', ...g }: BarricadeProps) {
  return (
    <group {...g}>
      <Static model={barricadeModel()} color={color} />
    </group>
  )
}

export function InstancedBarricades({ items, color = '#e8202a' }: { items: InstanceItem[]; color?: string }) {
  return <InstancedModel model={barricadeModel()} items={items} color={color} />
}

const PANEL = 3.5

const fenceModel = cached(k => {
  const P: Part[] = []
  for (const x of [-PANEL / 2, PANEL / 2]) {
    P.push(B(0.05, 2, 0.05, '#c9c3e6', [x, 1, 0]))
    P.push(B(0.6, 0.14, 0.26, '#8a8296', [x, 0.07, 0]))
  }
  P.push(B(PANEL, 0.05, 0.05, '#c9c3e6', [0, 2, 0]))
  P.push(B(PANEL, 0.05, 0.05, '#c9c3e6', [0, 0.15, 0]))
  P.push(B(PANEL - 0.05, 1.85, 0.02, '#b9b4d0', [0, 1.07, 0], { layer: 'glass' }))
  if (k === 'scrim') P.push(B(PANEL, 1.3, 0.03, '#ffffff', [0, 1.1, 0.03], { layer: 'tint' }))
  return buildModel(P)
})

export interface FenceLineProps {
  points: V2[]
  closed?: boolean
  scrim?: string
  height?: number
}

export function fencePanels(points: V2[], closed = false, height = 2): InstanceItem[] {
  const pts = closed && points.length > 2 ? [...points, points[0]] : points
  const out: InstanceItem[] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i]
    const [x1, z1] = pts[i + 1]
    const dx = x1 - x0
    const dz = z1 - z0
    const len = Math.hypot(dx, dz)
    if (len < 0.01) continue
    const n = Math.max(1, Math.round(len / PANEL))
    const sx = len / (n * PANEL)
    const rot = Math.atan2(-dz, dx)
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      out.push({ position: [x0 + dx * t, z0 + dz * t], rotationY: rot, scale: [sx, height / 2, 1] })
    }
  }
  return out
}

export function FenceLine({ points, closed = false, scrim, height = 2 }: FenceLineProps) {
  const items = useMemo(() => fencePanels(points, closed, height), [points, closed, height])
  return <InstancedModel model={fenceModel(scrim ? 'scrim' : 'plain')} items={items} color={scrim ?? '#ffffff'} castShadow={false} />
}

const poleModel = cached(k => {
  const h = Number(k)
  return buildModel([
    B(0.45, 0.35, 0.45, '#5b5478', [0, 0.175, 0]),
    Cy(0.08, 0.13, h, 8, '#9a94b8', [0, h / 2, 0]),
    B(1.5, 0.08, 0.08, '#9a94b8', [0.7, h - 0.1, 0]),
    B(0.7, 0.16, 0.34, '#3a3350', [1.35, h - 0.15, 0]),
    B(0.6, 0.04, 0.26, '#ffffff', [1.35, h - 0.24, 0], { layer: 'glowTint', glow: 3 }),
  ])
})

export interface LightPoleProps extends GroupProps {
  color?: string
  height?: number
  pool?: boolean
}

export function LightPole({ color = '#ffe2a8', height = 8, pool = true, ...g }: LightPoleProps) {
  return (
    <group {...g}>
      <Static model={poleModel(String(height))} color={color} />
      {pool && <Glow color={color} size={[height * 1.5, height * 1.5]} opacity={0.35} position={[1.35, 0.05, 0]} />}
    </group>
  )
}

export function InstancedLightPoles({ items, color = '#ffe2a8', height = 8, pool = true }: { items: InstanceItem[]; color?: string; height?: number; pool?: boolean }) {
  const pools = useMemo<InstanceItem[]>(
    () =>
      items.map(it => {
        const p = it.position
        const r = it.rotationY ?? 0
        const x = p[0] + Math.cos(r) * 1.35
        const z = (p.length === 2 ? p[1] : p[2]) - Math.sin(r) * 1.35
        return { position: [x, 0.05, z], color: it.color ?? color }
      }),
    [items, color],
  )
  return (
    <>
      <InstancedModel model={poleModel(String(height))} items={items} color={color} />
      {pool && <InstancedGlows items={pools} color="#ffffff" opacity={0.35} size={[height * 1.5, height * 1.5]} />}
    </>
  )
}

const umbrellaModel = lazy(() => {
  const P: Part[] = [Cy(0.25, 0.3, 0.12, 8, '#5b5478', [0, 0.06, 0]), Cy(0.03, 0.03, 2.4, 5, '#e8e4ff', [0, 1.2, 0])]
  for (let i = 0; i < 8; i++) P.push(part(new THREE.ConeGeometry(1.6, 0.6, 1, 1, false, (i * Math.PI) / 4, Math.PI / 4), i % 2 ? '#f7f3ff' : '#ffffff', [0, 2.45, 0], { layer: i % 2 ? 'fixed' : 'tint' }))
  return buildModel(P)
})

export interface UmbrellaProps extends GroupProps {
  color?: string
}

export function Umbrella({ color = NEON.pink, ...g }: UmbrellaProps) {
  return (
    <group {...g}>
      <Static model={umbrellaModel()} color={color} />
    </group>
  )
}

export function InstancedUmbrellas({ items }: { items: InstanceItem[] }) {
  const g = useMemo(() => items.map((it, i) => (it.color ? it : { ...it, color: NEON_LIST[i % 4] })), [items])
  return <InstancedModel model={umbrellaModel()} items={g} />
}

export { InstancedPeople, type PersonItem } from './People'

const helipadModel = lazy(() => {
  const P: Part[] = [
    Cy(10, 10, 0.06, 40, '#2c2c3a', [0, 0.03, 0]),
    Tor(8.4, 0.3, 3, 48, Math.PI * 2, '#f2f2f2', [0, 0.07, 0], { r: [Math.PI / 2, 0, 0], s: [1, 1, 0.15] }),
    B(0.9, 0.05, 6, '#f2f2f2', [-1.6, 0.085, 0]),
    B(0.9, 0.05, 6, '#f2f2f2', [1.6, 0.085, 0]),
    B(2.3, 0.05, 0.9, '#f2f2f2', [0, 0.085, 0]),
  ]
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    P.push(B(0.35, 0.12, 0.35, '#ffffff', [Math.cos(a) * 9.5, 0.1, Math.sin(a) * 9.5], { layer: 'glowTint', glow: 3 }))
  }
  return buildModel(P)
})

export interface HelipadMarkingProps extends GroupProps {
  color?: string
}

export function HelipadMarking({ color = NEON.green, ...g }: HelipadMarkingProps) {
  return (
    <group {...g}>
      <Static model={helipadModel()} color={color} castShadow={false} />
    </group>
  )
}

export interface ParkingLayout {
  width: number
  depth: number
  stall?: number
  stallDepth?: number
  aisle?: number
}

export interface ParkingStall {
  position: V2
  rotationY: number
}

function layoutParking({ width, depth, stall = 2.6, stallDepth = 5.2, aisle = 6.5 }: ParkingLayout) {
  const lines: InstanceItem[] = []
  const stalls: ParkingStall[] = []
  const n = Math.max(1, Math.floor(width / stall))
  const x0 = (-n * stall) / 2
  const row = (z: number, facing: number) => {
    for (let i = 0; i <= n; i++) lines.push({ position: [x0 + i * stall, 0, z + stallDepth / 2], scale: [0.12, 1, stallDepth] })
    for (let i = 0; i < n; i++) stalls.push({ position: [x0 + (i + 0.5) * stall, z + stallDepth / 2], rotationY: facing })
  }
  let z = -depth / 2
  while (z + stallDepth <= depth / 2 + 1e-6) {
    row(z, Math.PI)
    if (z + 2 * stallDepth <= depth / 2 + 1e-6) {
      lines.push({ position: [0, 0, z + stallDepth], scale: [n * stall, 1, 0.12] })
      row(z + stallDepth, 0)
      z += 2 * stallDepth + aisle
    } else z += stallDepth + aisle
  }
  return { lines, stalls }
}

export function parkingStalls(layout: ParkingLayout): ParkingStall[] {
  return layoutParking(layout).stalls
}

const stripeModel = lazy(() => buildModel([B(1, 0.03, 1, '#ffffff', [0, 0.015, 0], { layer: 'tint' })]))

export interface ParkingLinesProps extends GroupProps, ParkingLayout {
  color?: string
}

export function ParkingLines({ width, depth, stall, stallDepth, aisle, color = '#f2eeff', ...g }: ParkingLinesProps) {
  const items = useMemo(() => layoutParking({ width, depth, stall, stallDepth, aisle }).lines, [width, depth, stall, stallDepth, aisle])
  return (
    <group {...g}>
      <InstancedModel model={stripeModel()} items={items} color={color} castShadow={false} />
    </group>
  )
}
