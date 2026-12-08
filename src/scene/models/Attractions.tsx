import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Glow, Static } from './Instanced'
import { B, beamBox, buildModel, cached, Co, Cy, lazy, MATS, NEON, NEON_LIST, Tor, type GroupProps, type Layer, type Part } from './kit'

const HUB = 22
const RIM = 18
const CABINS = 16
const BULBS = 72
const STEEL = '#e8e4ff'

const wheelFrameModel = cached(() => {
  const P: Part[] = []
  for (const z of [-2.6, 2.6]) {
    for (const s of [-1, 1]) P.push(beamBox([s * 9.5, 0, z], [0, HUB, z * 0.55], 0.75, STEEL))
    P.push(beamBox([-6.2, 7, z * 0.85], [6.2, 7, z * 0.85], 0.4, STEEL))
    P.push(beamBox([-3.4, 13.5, z * 0.72], [3.4, 13.5, z * 0.72], 0.35, STEEL))
    P.push(B(2, 0.6, 2, '#3a2a5c', [-9.5, 0.3, z]))
    P.push(B(2, 0.6, 2, '#3a2a5c', [9.5, 0.3, z]))
  }
  P.push(Cy(0.55, 0.55, 3.4, 10, '#bdb6dc', [0, HUB, 0], { r: [Math.PI / 2, 0, 0] }))
  P.push(B(14, 0.7, 6.5, '#3a2a5c', [0, 0.35, 0.6]))
  P.push(B(14.1, 0.12, 0.08, '#ffffff', [0, 0.62, 3.86], { layer: 'glowTint' }))
  for (let i = 0; i < 4; i++) P.push(B(4, 0.18, 0.6, '#5b4a86', [0, 0.09 + i * 0.18, 4.4 + (3 - i) * 0.6]))
  P.push(B(2.2, 2.6, 2, '#2c1d4a', [5.5, 2, -1.8]))
  P.push(B(2.3, 0.6, 0.05, '#ffffff', [5.5, 2.9, -0.78], { layer: 'glowTint' }))
  return buildModel(P)
})

const wheelRotorModel = cached(() => {
  const P: Part[] = []
  for (const z of [-1.25, 1.25]) {
    P.push(Tor(RIM, 0.26, 4, 64, Math.PI * 2, STEEL, [0, 0, z]))
    P.push(Tor(RIM - 1.6, 0.16, 4, 64, Math.PI * 2, STEEL, [0, 0, z]))
    for (let i = 0; i < CABINS; i++) {
      const a = (i / CABINS) * Math.PI * 2
      P.push(beamBox([Math.cos(a) * 1.4, Math.sin(a) * 1.4, z * 0.6], [Math.cos(a) * RIM, Math.sin(a) * RIM, z], 0.18, STEEL))
      const a2 = a + Math.PI / CABINS
      P.push(beamBox([Math.cos(a) * (RIM - 1.6), Math.sin(a) * (RIM - 1.6), z], [Math.cos(a2) * RIM, Math.sin(a2) * RIM, z], 0.12, STEEL))
    }
  }
  for (let i = 0; i < CABINS; i++) {
    const a = (i / CABINS) * Math.PI * 2
    P.push(B(0.2, 0.2, 2.7, STEEL, [Math.cos(a) * RIM, Math.sin(a) * RIM, 0]))
    P.push(beamBox([Math.cos(a) * 1.8, Math.sin(a) * 1.8, 1.42], [Math.cos(a) * (RIM - 1.8), Math.sin(a) * (RIM - 1.8), 1.42], 0.1, '#ffffff', { layer: 'glowTint' }))
  }
  P.push(Cy(1.7, 1.7, 3.2, 14, '#bdb6dc', [0, 0, 0], { r: [Math.PI / 2, 0, 0] }))
  P.push(Cy(1.2, 1.2, 0.1, 14, '#ffffff', [0, 0, 1.65], { r: [Math.PI / 2, 0, 0], layer: 'glowTint' }))
  return buildModel(P)
})

const cabinModel = lazy(() =>
  buildModel([
    B(0.12, 0.9, 0.12, '#bdb6dc', [0, -0.45, 0]),
    Cy(0.2, 1.3, 0.45, 8, '#ffffff', [0, -1.0, 0], { layer: 'tint' }),
    Cy(1.15, 1.15, 1.2, 8, '#ffd9a0', [0, -1.82, 0], { layer: 'glow', glow: 1.3 }),
    Cy(1.2, 1.2, 0.18, 8, '#ffffff', [0, -1.27, 0], { layer: 'tint' }),
    Cy(1.2, 1.0, 0.7, 8, '#ffffff', [0, -2.75, 0], { layer: 'tint' }),
  ]),
)

const bulbGeo = lazy(() => new THREE.BoxGeometry(0.45, 0.45, 0.45))
const bulbMat = lazy(() => new THREE.MeshBasicMaterial({ toneMapped: false }))

export interface FerrisWheelProps extends GroupProps {
  color?: string
  speed?: number
  cabinColors?: string[]
}

export function FerrisWheel({ color = NEON.pink, speed = 0.12, cabinColors = NEON_LIST, ...g }: FerrisWheelProps) {
  const rotor = useRef<THREE.Group>(null)
  const bulbs = useRef<THREE.InstancedMesh>(null)
  const cabins = useRef<Partial<Record<Layer, THREE.InstancedMesh | null>>>({})
  const model = cabinModel()
  const layers = useMemo(() => Object.keys(model) as Layer[], [model])
  const angle = useRef(0)
  const palette = useRef(NEON_LIST.map(c => new THREE.Color(c)))

  useLayoutEffect(() => {
    const b = bulbs.current
    if (b) {
      const m = new THREE.Matrix4()
      for (let i = 0; i < BULBS; i++) {
        const a = (i / BULBS) * Math.PI * 2
        m.makeRotationZ(a).setPosition(Math.cos(a) * (RIM + 0.4), Math.sin(a) * (RIM + 0.4), 1.25)
        b.setMatrixAt(i, m)
        b.setColorAt(i, palette.current[i % 4])
      }
      b.instanceMatrix.needsUpdate = true
      b.computeBoundingSphere()
    }
    const c = new THREE.Color()
    for (const l of layers) {
      const im = cabins.current[l]
      if (!im) continue
      if (l === 'tint') for (let i = 0; i < CABINS; i++) im.setColorAt(i, c.set(cabinColors[i % cabinColors.length]))
      if (im.instanceColor) im.instanceColor.needsUpdate = true
    }
  }, [cabinColors, layers])

  useFrame(({ clock }, dt) => {
    angle.current += dt * speed
    const a0 = angle.current
    if (rotor.current) rotor.current.rotation.z = a0
    const m = new THREE.Matrix4()
    for (const l of layers) {
      const im = cabins.current[l]
      if (!im) continue
      for (let i = 0; i < CABINS; i++) {
        const a = a0 + (i / CABINS) * Math.PI * 2
        const sway = Math.sin(clock.elapsedTime * 1.3 + i) * 0.03
        m.makeRotationZ(sway).setPosition(Math.cos(a) * RIM, HUB + Math.sin(a) * RIM, 0)
        im.setMatrixAt(i, m)
      }
      im.instanceMatrix.needsUpdate = true
      if (!im.boundingSphere) im.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, HUB, 0), RIM + 4)
    }
    const b = bulbs.current
    if (b) {
      const t = clock.elapsedTime
      const c = new THREE.Color()
      for (let i = 0; i < BULBS; i++) {
        const k = Math.floor(i / 3 + t * 5) % 4
        const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(i * 0.35 - t * 6))
        b.setColorAt(i, c.copy(palette.current[k]).multiplyScalar(1 + 2.2 * pulse))
      }
      if (b.instanceColor) b.instanceColor.needsUpdate = true
    }
  })

  return (
    <group {...g}>
      <Static model={wheelFrameModel('f')} color={color} />
      <group ref={rotor} position={[0, HUB, 0]}>
        <Static model={wheelRotorModel('r')} color={color} />
        <instancedMesh ref={bulbs} args={[bulbGeo(), bulbMat(), BULBS]} />
      </group>
      {layers.map(l => (
        <instancedMesh key={l} ref={el => { cabins.current[l] = el }} args={[model[l]!, MATS[l], CABINS]} castShadow={l === 'tint'} frustumCulled={false} />
      ))}
      <Glow color={color} size={[44, 18]} opacity={0.28} position={[0, 0.08, 0]} />
    </group>
  )
}

const DECK_Y = 5

const vipModel = cached(() => {
  const P: Part[] = []
  for (const x of [-20, -10, 0, 10, 20]) for (const z of [-5.5, 5.5]) P.push(Cy(0.35, 0.35, DECK_Y, 8, '#c9c3e6', [x, DECK_Y / 2, z]))
  for (const x of [-15, 5]) for (const z of [-5.5, 5.5]) {
    P.push(beamBox([x - 5, 0.4, z], [x + 5, DECK_Y - 0.4, z], 0.18, '#a49cc8'))
    P.push(beamBox([x + 5, 0.4, z], [x - 5, DECK_Y - 0.4, z], 0.18, '#a49cc8'))
  }
  P.push(B(45, 0.6, 14, '#ffffff', [0, DECK_Y + 0.3, 0], { layer: 'tint' }))
  P.push(B(44.6, 0.06, 13.6, '#1c3f78', [0, DECK_Y + 0.63, 0]))
  P.push(B(45.1, 0.14, 0.08, '#ffffff', [0, DECK_Y + 0.1, 7.02], { layer: 'glowTint' }))
  P.push(B(45.1, 0.14, 0.08, '#ffffff', [0, DECK_Y + 0.1, -7.02], { layer: 'glowTint' }))
  P.push(B(0.08, 0.14, 14.1, '#ffffff', [22.52, DECK_Y + 0.1, 0], { layer: 'glowTint' }))
  P.push(B(0.08, 0.14, 14.1, '#ffffff', [-22.52, DECK_Y + 0.1, 0], { layer: 'glowTint' }))
  const ry = DECK_Y + 0.66 + 0.55
  P.push(B(42, 1.1, 0.06, '#9fe8ff', [-1.5, ry, 6.95], { layer: 'glass' }))
  P.push(B(1, 1.1, 0.06, '#9fe8ff', [22, ry, 6.95], { layer: 'glass' }))
  P.push(B(45, 1.1, 0.06, '#9fe8ff', [0, ry, -6.95], { layer: 'glass' }))
  for (const x of [-22.45, 22.45]) P.push(B(0.06, 1.1, 13.9, '#9fe8ff', [x, ry, 0], { layer: 'glass' }))
  P.push(B(42, 0.08, 0.12, '#e8e4ff', [-1.5, ry + 0.58, 6.95]))
  P.push(B(45, 0.08, 0.12, '#e8e4ff', [0, ry + 0.58, -6.95]))
  for (const x of [-22.45, 22.45]) P.push(B(0.12, 0.08, 13.9, '#e8e4ff', [x, ry + 0.58, 0]))
  const steps = 14
  const rise = (DECK_Y + 0.6) / steps
  for (let i = 0; i < steps; i++) {
    const x = 20.4 - (steps - 1 - i) * 0.62
    P.push(B(0.64, 0.12, 2, '#d8d0ff', [x - 0.62, rise * (i + 1) - 0.06, 8.1]))
  }
  for (const z of [7.1, 9.1]) P.push(beamBox([11.6, 0, z], [20.6, DECK_Y + 0.6, z], 0.25, '#8b84b0'))
  P.push(beamBox([11.6, 1.1, 9.15], [20.6, DECK_Y + 1.7, 9.15], 0.08, '#e8e4ff'))
  P.push(beamBox([11.6, 0.1, 9.15], [20.6, DECK_Y + 0.7, 9.15], 0.06, '#ffffff', { layer: 'glowTint' }))
  const top = DECK_Y + 0.66
  const sofa = (x: number, z: number, rot: number, c: string) => {
    const g = [B(3, 0.45, 1, c, [0, 0.22, 0]), B(3, 0.55, 0.25, c, [0, 0.6, -0.4]), B(0.25, 0.35, 1, c, [-1.4, 0.55, 0]), B(0.25, 0.35, 1, c, [1.4, 0.55, 0])]
    P.push(...placeAll(g, x, top, z, rot))
  }
  for (const [x, z] of [[-16, 1.5], [-7, -2], [2, 1.5]] as const) {
    sofa(x, z - 1.4, 0, '#f2eefc')
    sofa(x, z + 1.4, Math.PI, '#f2eefc')
    P.push(Cy(0.6, 0.6, 0.4, 10, '#2a2350', [x, top + 0.2, z]))
    P.push(Cy(0.55, 0.55, 0.04, 10, NEON.yellow, [x, top + 0.42, z], { layer: 'glow', glow: 1.6 }))
  }
  P.push(B(7, 1.1, 1.2, '#1c1030', [13.5, top + 0.55, -4.6]))
  P.push(B(7.2, 0.08, 1.4, '#ffffff', [13.5, top + 1.14, -4.6], { layer: 'glowTint', glow: 1.8 }))
  P.push(B(7, 2.2, 0.4, '#24163d', [13.5, top + 1.1, -6.3]))
  for (const x of [-11.5, 7.5]) {
    P.push(Cy(0.05, 0.05, 2.6, 6, '#e8e4ff', [x, top + 1.3, -4]))
    P.push(Co(2.2, 0.8, 8, '#fff6e8', [x, top + 2.6, -4]))
  }
  P.push(B(24, 0.3, 0.3, '#2c1d4a', [-6, DECK_Y - 0.15, 0]))
  P.push(B(38, 0.08, 0.08, '#ffffff', [0, DECK_Y - 0.05, 6.6], { layer: 'glowTint', glow: 1.4 }))
  return buildModel(P)
})

function placeAll(parts: Part[], x: number, y: number, z: number, rot: number): Part[] {
  const m = new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z)
  for (const p of parts) p.geo.applyMatrix4(m)
  return parts
}

export interface VipPlatformProps extends GroupProps {
  color?: string
  accent?: string
}

export function VipPlatform({ color = '#2ea4ff', accent = '#ffc94b', ...g }: VipPlatformProps) {
  return (
    <group {...g}>
      <Static model={vipModel('vip')} color={color} />
      <VipAccent accent={accent} />
      <Glow color={accent} size={[52, 20]} opacity={0.22} position={[0, 0.06, 0]} />
      <Glow color={color} size={[44, 12]} opacity={0.18} position={[0, DECK_Y + 0.7, 0]} />
    </group>
  )
}

function VipAccent({ accent }: { accent: string }) {
  return <Static model={vipAccentModel('a')} color={accent} castShadow={false} />
}

const vipAccentModel = cached(() =>
  buildModel([
    B(45.2, 0.1, 0.1, '#ffffff', [0, DECK_Y + 0.64, 7.05], { layer: 'glowTint' }),
    B(45.2, 0.1, 0.1, '#ffffff', [0, DECK_Y + 0.64, -7.05], { layer: 'glowTint' }),
    B(0.1, 0.1, 14.2, '#ffffff', [22.55, DECK_Y + 0.64, 0], { layer: 'glowTint' }),
    B(0.1, 0.1, 14.2, '#ffffff', [-22.55, DECK_Y + 0.64, 0], { layer: 'glowTint' }),
  ]),
)
