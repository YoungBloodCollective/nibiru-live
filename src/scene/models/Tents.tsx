import { useMemo } from 'react'
import * as THREE from 'three'
import { Glow, InstancedModel, Static, type InstanceItem } from './Instanced'
import { B, buildModel, Co, Cy, hash, lazy, part, Sp, Tor, type GroupProps, type Part } from './kit'

export type TentKind = 'dome' | 'aframe'
export interface TentItem extends InstanceItem {
  kind?: TentKind
}

export const TENT_COLORS = ['#ff6bd6', '#36e0ff', '#ffd23f', '#7dff4f', '#ffffff', '#ff8a3d', '#b28bff', '#ff4f6d']

const domeModel = lazy(() => {
  const P: Part[] = []
  P.push(part(new THREE.SphereGeometry(1.25, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2), '#ffffff', [0, 0, 0], { s: [1, 0.95, 1.05], layer: 'tint' }))
  P.push(part(new THREE.SphereGeometry(1.0, 8, 3, Math.PI * 0.25, Math.PI * 0.5, 0, Math.PI / 2), '#d0d0d0', [0, 0, 0.65], { s: [0.9, 0.85, 0.7], layer: 'tint' }))
  for (const r of [Math.PI / 4, -Math.PI / 4]) P.push(Tor(1.27, 0.035, 3, 10, Math.PI, '#2a2340', [0, 0, 0], { r: [0, r, 0], s: [1, 0.95, 1.05] }))
  P.push(B(0.55, 0.7, 0.05, '#1a1030', [0, 0.38, 1.37], { r: [-0.35, 0, 0] }))
  return buildModel(P)
})

const aframeModel = lazy(() => {
  const P: Part[] = []
  const tri = new THREE.Shape([new THREE.Vector2(-1, 0), new THREE.Vector2(1, 0), new THREE.Vector2(0, 1.35)])
  P.push(part(new THREE.ExtrudeGeometry(tri, { depth: 2.5, bevelEnabled: false }), '#ffffff', [0, 0, -1.25], { layer: 'tint' }))
  const fly = new THREE.Shape([new THREE.Vector2(-1.12, -0.05), new THREE.Vector2(1.12, -0.05), new THREE.Vector2(0, 1.45)])
  P.push(part(new THREE.ExtrudeGeometry(fly, { depth: 1.4, bevelEnabled: false }), '#cfcfcf', [0, 0.1, -1.1], { layer: 'tint' }))
  const door = new THREE.Shape([new THREE.Vector2(-0.42, 0), new THREE.Vector2(0.42, 0), new THREE.Vector2(0, 0.95)])
  P.push(part(new THREE.ExtrudeGeometry(door, { depth: 0.03, bevelEnabled: false }), '#1a1030', [0, 0, 1.25]))
  P.push(B(0.06, 0.06, 2.8, '#2a2340', [0, 1.38, 0]))
  return buildModel(P)
})

export function InstancedTents({ items }: { items: TentItem[] }) {
  const g = useMemo(() => {
    const dome: InstanceItem[] = []
    const aframe: InstanceItem[] = []
    items.forEach((it, i) => {
      const kind = it.kind ?? (hash(i, 7) > 0.5 ? 'dome' : 'aframe')
      ;(kind === 'dome' ? dome : aframe).push({ ...it, color: it.color ?? TENT_COLORS[Math.floor(hash(i, 11) * TENT_COLORS.length)] })
    })
    return { dome, aframe }
  }, [items])
  return (
    <>
      <InstancedModel model={domeModel()} items={g.dome} />
      <InstancedModel model={aframeModel()} items={g.aframe} />
    </>
  )
}

const glampModel = lazy(() => {
  const P: Part[] = []
  P.push(B(6.4, 0.25, 6.4, '#8a6a4a', [0, 0.125, 0]))
  P.push(B(6.5, 0.06, 6.5, '#6b4f36', [0, 0.03, 0]))
  P.push(Cy(2.5, 2.5, 0.95, 14, '#ffffff', [0, 0.25 + 0.475, 0], { layer: 'tint' }))
  P.push(Co(2.7, 2.4, 14, '#ffffff', [0, 0.25 + 0.95 + 1.2, 0], { layer: 'tint' }))
  P.push(Cy(0.04, 0.04, 0.6, 5, '#6b4f36', [0, 3.8, 0]))
  P.push(B(1.0, 0.9, 0.05, '#ffcf8a', [0, 0.25 + 0.45, 2.49], { layer: 'glow', glow: 1.6 }))
  P.push(B(1.3, 0.04, 1.0, '#ffffff', [0, 1.45, 2.85], { r: [0.35, 0, 0], layer: 'tint' }))
  for (const x of [-0.6, 0.6]) P.push(Cy(0.025, 0.025, 1.2, 4, '#6b4f36', [x, 0.85, 3.3]))
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2
    P.push(Sp(0.07, 5, 3, '#ffd9a0', [Math.cos(a) * 2.62, 1.25, Math.sin(a) * 2.62], { layer: 'glow', glow: 2.6 }))
  }
  P.push(Cy(0.35, 0.35, 0.4, 8, '#6b4f36', [2.3, 0.45, 2.4]))
  return buildModel(P)
})

export interface GlampingTentProps extends GroupProps {
  color?: string
}

export function GlampingTent({ color = '#f6f0e4', ...g }: GlampingTentProps) {
  return (
    <group {...g}>
      <Static model={glampModel()} color={color} />
      <Glow color="#ffb35c" size={[7, 7]} opacity={0.22} position={[0, 0.3, 2.4]} />
    </group>
  )
}

export function InstancedGlampingTents({ items, color = '#f6f0e4' }: { items: InstanceItem[]; color?: string }) {
  return <InstancedModel model={glampModel()} items={items} color={color} />
}
