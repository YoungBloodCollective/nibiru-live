import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Static } from './Instanced'
import { B, beamBox, buildModel, Cy, lazy, part, Sp, Tor, type GroupProps, type Part, type V2 } from './kit'

const HULL: V2[] = [[-4.6, -35], [4.6, -35], [5.6, -24], [5.8, 6], [5.0, 18], [3.2, 28], [0, 36], [-3.2, 28], [-5.0, 18], [-5.8, 6], [-5.6, -24]]
const GREY = '#8a8f9c'
const GREY_L = '#a3a8b4'
const GREY_D = '#6c717e'
const FREE = 4

function hullShape(scale = 1, flipZ = false) {
  return new THREE.Shape(HULL.map(([x, z]) => new THREE.Vector2(x * scale, (flipZ ? -z : z) * scale)))
}

const shipModel = lazy(() => {
  const P: Part[] = []
  P.push(part(new THREE.ExtrudeGeometry(hullShape(), { depth: FREE + 1.5, bevelEnabled: false }), GREY, [0, FREE, 0], { r: [Math.PI / 2, 0, 0] }))
  P.push(part(new THREE.ExtrudeGeometry(hullShape(1.012), { depth: 0.7, bevelEnabled: false }), '#3a2a36', [0, 0.45, 0], { r: [Math.PI / 2, 0, 0] }))
  P.push(part(new THREE.ShapeGeometry(hullShape(0.96, true)), '#5c6170', [0, FREE + 0.03, 0], { r: [-Math.PI / 2, 0, 0] }))
  P.push(B(8.6, 3.6, 17, GREY, [0, FREE + 1.8, -4]))
  P.push(B(7.6, 2.6, 7, GREY_L, [0, FREE + 4.9, 1.2]))
  P.push(B(7.64, 0.55, 0.05, '#cfefff', [0, FREE + 5.3, 4.72], { layer: 'glow', glow: 1.2 }))
  for (const s of [-1, 1]) {
    P.push(B(0.05, 0.55, 5.5, '#cfefff', [s * 3.82, FREE + 5.3, 1.2], { layer: 'glow', glow: 1 }))
    P.push(B(2, 0.3, 1.6, GREY_L, [s * 4.6, FREE + 4.1, 3.6]))
    P.push(Sp(0.13, 6, 4, s < 0 ? '#ff2030' : '#30ff70', [s * 5.55, FREE + 4.4, 3.6], { layer: 'glow', glow: 3 }))
    P.push(B(0.9, 0.9, 4, '#ff7a1a', [s * 4.55, FREE + 2.6, -6]))
    for (let i = 0; i < 12; i++) P.push(B(0.05, 0.35, 0.5, '#ffd9a0', [s * (hullHalfWidth(-20 + i * 3.2) + 0.03), 2.6, -20 + i * 3.2], { layer: 'glow', glow: 1.6 }))
  }
  P.push(B(6.6, 1.6, 5.5, GREY_L, [0, FREE + 7, 0.4]))
  P.push(Cy(0.28, 0.5, 11, 6, GREY_D, [0, FREE + 13, -0.6]))
  P.push(B(7, 0.2, 0.2, GREY_D, [0, FREE + 14.5, -0.6]))
  P.push(B(4, 0.15, 0.15, GREY_D, [0, FREE + 16.8, -0.6]))
  P.push(Sp(1.1, 10, 7, '#e8eaf0', [0, FREE + 19, -0.6]))
  P.push(Sp(0.14, 6, 4, '#ff2030', [0, FREE + 20.2, -0.6], { layer: 'glow', glow: 3 }))
  P.push(B(1.6, 1.0, 0.3, '#2a2d36', [0, FREE + 9.8, 1.4], { r: [-0.15, 0, 0] }))
  P.push(B(3.2, 4.2, 4.6, GREY_D, [0, FREE + 5.6, -8.6], { r: [-0.08, 0, 0] }))
  P.push(B(3.3, 0.5, 4.7, '#2a2d36', [0, FREE + 7.8, -8.8], { r: [-0.08, 0, 0] }))
  P.push(B(8.2, 3.6, 7, GREY, [0, FREE + 1.8, -16]))
  P.push(B(5.4, 3, 0.1, '#3a3e48', [0, FREE + 1.6, -12.48]))
  P.push(Cy(2, 2.2, 0.9, 12, GREY, [0, FREE + 0.45, 19]))
  P.push(B(2.6, 1.4, 3.2, GREY_L, [0, FREE + 1.6, 19]))
  P.push(Cy(0.2, 0.2, 6, 8, GREY_D, [0, FREE + 1.7, 22.8], { r: [Math.PI / 2, 0, 0] }))
  P.push(B(4.2, 0.6, 5, GREY_D, [0, FREE + 0.3, 12]))
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) P.push(B(0.8, 0.08, 0.8, '#3a3e48', [-1.2 + i * 0.8, FREE + 0.64, 10.6 + j * 2.8]))
  P.push(B(2, 1.6, 2, GREY_L, [0, FREE + 4.4, -13.6]))
  P.push(Cy(0.5, 0.5, 2.2, 8, GREY_D, [0, FREE + 6.3, -13.6]))
  const pad: Part[] = [
    Tor(3.4, 0.14, 3, 32, Math.PI * 2, '#f2f2f2', [0, FREE + 0.08, -27], { r: [Math.PI / 2, 0, 0] }),
    B(0.35, 0.05, 2.6, '#f2f2f2', [-0.8, FREE + 0.08, -27]),
    B(0.35, 0.05, 2.6, '#f2f2f2', [0.8, FREE + 0.08, -27]),
    B(1.3, 0.05, 0.35, '#f2f2f2', [0, FREE + 0.08, -27]),
  ]
  P.push(...pad)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    P.push(Sp(0.1, 5, 3, '#7dff4f', [Math.cos(a) * 4.2, FREE + 0.1, -27 + Math.sin(a) * 4.2], { layer: 'glow', glow: 2.5 }))
  }
  for (const s of [-1, 1]) {
    for (let z = -33; z <= 26; z += 3) P.push(B(0.06, 0.9, 0.06, GREY_L, [s * hullHalfWidth(z) * 0.96, FREE + 0.45, z]))
  }
  P.push(beamBox([0, FREE + 0.5, 34], [0, FREE + 3.5, 35.5], 0.12, GREY_D))
  P.push(beamBox([0, FREE + 4, -34.5], [0, FREE + 7, -34.8], 0.1, GREY_D))
  return buildModel(P)
})

function hullHalfWidth(z: number) {
  for (let i = 0; i < 5; i++) {
    const [x0, z0] = HULL[i + 1]
    const [x1, z1] = HULL[i + 2] ?? HULL[i + 1]
    if (z >= z0 && z <= z1) return x0 + ((x1 - x0) * (z - z0)) / Math.max(1e-6, z1 - z0)
  }
  return 4.6
}

export interface WarshipProps extends GroupProps {
  bob?: boolean
}

export function Warship({ bob = true, ...g }: WarshipProps) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!ref.current || !bob) return
    const t = clock.elapsedTime
    ref.current.rotation.z = Math.sin(t * 0.45) * 0.018
    ref.current.rotation.x = Math.sin(t * 0.31 + 1) * 0.008
    ref.current.position.y = Math.sin(t * 0.6) * 0.18
  })
  return (
    <group {...g}>
      <group ref={ref}>
        <Static model={shipModel()} />
      </group>
    </group>
  )
}
