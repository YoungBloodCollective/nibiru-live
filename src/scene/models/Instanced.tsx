import { forwardRef, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { beamGeometry, beamMaterial, glowMaterial, glowPlaneFlat, glowPlaneUpright, MATS, type GroupProps, type Layer, type ModelGeo, type V2, type V3 } from './kit'

export interface InstanceItem {
  position: V2 | V3
  rotationY?: number
  scale?: number | V3
  color?: THREE.ColorRepresentation
}

const _o = new THREE.Object3D()
const _c = new THREE.Color()

export function composeItem(it: InstanceItem, out: THREE.Matrix4) {
  const p = it.position
  if (p.length === 2) _o.position.set(p[0], 0, p[1])
  else _o.position.set(p[0], p[1], p[2])
  _o.rotation.set(0, it.rotationY ?? 0, 0)
  const s = it.scale ?? 1
  if (typeof s === 'number') _o.scale.setScalar(s)
  else _o.scale.set(s[0], s[1], s[2])
  _o.updateMatrix()
  return out.copy(_o.matrix)
}

const isTint = (l: Layer) => l === 'tint' || l === 'glowTint'
const isSolid = (l: Layer) => l === 'tint' || l === 'fixed'

interface LayerProps {
  geometry: THREE.BufferGeometry
  material: THREE.Material
  items: InstanceItem[]
  tint: boolean
  defaultColor: THREE.ColorRepresentation
  castShadow: boolean
  receiveShadow: boolean
}

function InstancedLayer({ geometry, material, items, tint, defaultColor, castShadow, receiveShadow }: LayerProps) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const mat = new THREE.Matrix4()
    items.forEach((it, i) => {
      m.setMatrixAt(i, composeItem(it, mat))
      if (tint) m.setColorAt(i, _c.set(it.color ?? defaultColor))
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    m.computeBoundingSphere()
    m.computeBoundingBox()
  }, [items, tint, defaultColor])
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow={castShadow} receiveShadow={receiveShadow} />
}

export interface InstancedModelProps {
  model: ModelGeo
  items: InstanceItem[]
  color?: THREE.ColorRepresentation
  castShadow?: boolean
  receiveShadow?: boolean
}

export function InstancedModel({ model, items, color = '#ffffff', castShadow = true, receiveShadow = true }: InstancedModelProps) {
  if (!items.length) return null
  return (
    <>
      {(Object.keys(model) as Layer[]).map(layer => (
        <InstancedLayer
          key={`${layer}-${items.length}`}
          geometry={model[layer]!}
          material={MATS[layer]}
          items={items}
          tint={isTint(layer)}
          defaultColor={color}
          castShadow={castShadow && isSolid(layer)}
          receiveShadow={receiveShadow && isSolid(layer)}
        />
      ))}
    </>
  )
}

const ORIGIN: InstanceItem[] = [{ position: [0, 0, 0] }]

export function useSingle(color?: THREE.ColorRepresentation): InstanceItem[] {
  return useMemo(() => (color === undefined ? ORIGIN : [{ position: [0, 0, 0], color }]), [color])
}

export function Static({ model, color, castShadow = true }: { model: ModelGeo; color?: THREE.ColorRepresentation; castShadow?: boolean }) {
  const items = useSingle(color)
  return <InstancedModel model={model} items={items} color={color} castShadow={castShadow} />
}

export interface BeamProps extends GroupProps {
  color: string
  length?: number
  radius?: number
  opacity?: number
}

export const Beam = forwardRef<THREE.Group, BeamProps>(function Beam({ color, length = 60, radius = 5, opacity = 0.5, ...g }, ref) {
  return (
    <group ref={ref} {...g}>
      <mesh geometry={beamGeometry()} material={beamMaterial(color, opacity)} scale={[radius, length, radius]} renderOrder={2} frustumCulled={false} />
    </group>
  )
})

export interface GlowProps extends GroupProps {
  color: string
  size: V2
  opacity?: number
  upright?: boolean
}

export function Glow({ color, size, opacity = 0.5, upright = false, ...g }: GlowProps) {
  return (
    <group {...g}>
      <mesh geometry={upright ? glowPlaneUpright() : glowPlaneFlat()} material={glowMaterial(color, opacity)} scale={upright ? [size[0], size[1], 1] : [size[0], 1, size[1]]} renderOrder={1} />
    </group>
  )
}

export function InstancedGlows({ items, color = '#ffffff', opacity = 0.5, size = [6, 6] }: { items: InstanceItem[]; color?: string; opacity?: number; size?: V2 }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const mat = new THREE.Matrix4()
    const sc = new THREE.Matrix4().makeScale(size[0], 1, size[1])
    items.forEach((it, i) => {
      m.setMatrixAt(i, composeItem(it, mat).multiply(sc))
      m.setColorAt(i, _c.set(it.color ?? '#ffffff'))
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    m.computeBoundingSphere()
  }, [items, size])
  if (!items.length) return null
  return <instancedMesh key={items.length} ref={ref} args={[glowPlaneFlat(), glowMaterial(color, opacity), items.length]} renderOrder={1} />
}
