import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Glow, InstancedModel, Static, type InstanceItem } from './Instanced'
import { B, beamBox, buildModel, cached, Cy, hash, lazy, part, Sp, type GroupProps, type Part } from './kit'

export const CAR_COLORS = ['#e8e4ff', '#2a2350', '#ff5a7a', '#5bb8ff', '#c9c3e6', '#ffd23f', '#1e1838', '#7a7f8c', '#ff8a3d']
const TIRE = '#15121c'
const GLASS = '#1b2440'

const carModel = cached(k => {
  const lit = k === 'lit'
  const P: Part[] = []
  P.push(B(1.8, 0.6, 4.3, '#ffffff', [0, 0.63, 0], { layer: 'tint' }))
  P.push(B(1.74, 0.1, 1.2, '#e0e0e0', [0, 0.98, 1.45], { layer: 'tint', r: [0.12, 0, 0] }))
  P.push(B(1.62, 0.5, 2.1, GLASS, [0, 1.18, -0.3]))
  for (const x of [-0.78, 0.78]) for (const z of [-1.3, -0.3, 0.7]) P.push(B(0.08, 0.5, 0.1, '#ffffff', [x, 1.18, z], { layer: 'tint' }))
  P.push(B(1.6, 0.08, 2.0, '#ffffff', [0, 1.46, -0.32], { layer: 'tint' }))
  for (const x of [-0.82, 0.82]) for (const z of [-1.35, 1.35]) P.push(Cy(0.33, 0.33, 0.24, 10, TIRE, [x, 0.33, z], { r: [0, 0, Math.PI / 2] }))
  for (const z of [-2.17, 2.17]) P.push(B(1.82, 0.18, 0.1, '#2a2340', [0, 0.42, z]))
  for (const x of [-0.6, 0.6]) {
    P.push(B(0.36, 0.12, 0.05, lit ? '#fff6d0' : '#d8d4c4', [x, 0.78, 2.16], lit ? { layer: 'glow', glow: 3 } : {}))
    P.push(B(0.36, 0.12, 0.05, lit ? '#ff2030' : '#8a1a28', [x, 0.78, -2.16], lit ? { layer: 'glow', glow: 2.5 } : {}))
  }
  return buildModel(P)
})

export function carGeometry(lights = false) {
  return carModel(lights ? 'lit' : 'off')
}

export function InstancedCars({ items, lights = false }: { items: InstanceItem[]; lights?: boolean }) {
  const g = useMemo(() => items.map((it, i) => (it.color ? it : { ...it, color: CAR_COLORS[Math.floor(hash(i, 41) * CAR_COLORS.length)] })), [items])
  return <InstancedModel model={carGeometry(lights)} items={g} />
}

const busModel = lazy(() => {
  const P: Part[] = []
  P.push(B(2.5, 2.6, 12, '#ffffff', [0, 1.78, 0], { layer: 'tint' }))
  P.push(B(2.52, 0.32, 12.02, '#2a2340', [0, 0.62, 0]))
  P.push(B(2.52, 1.0, 10.2, '#fff1c8', [0, 2.35, -0.6], { layer: 'glow', glow: 1.3 }))
  for (let i = 0; i <= 8; i++) P.push(B(2.56, 1.04, 0.16, '#ffffff', [0, 2.35, -5.7 + i * 1.275], { layer: 'tint' }))
  P.push(B(2.3, 1.35, 0.06, GLASS, [0, 2.3, 6.01]))
  P.push(B(1.6, 0.3, 0.05, '#ffb000', [0, 2.9, 6.03], { layer: 'glow', glow: 2.2 }))
  P.push(B(0.06, 2.1, 1.1, GLASS, [1.26, 1.55, 4.7]))
  P.push(B(2.3, 0.08, 11.6, '#e8e4ff', [0, 3.1, 0]))
  P.push(B(1.6, 0.35, 2.6, '#d8d0ff', [0, 3.3, -1.5]))
  for (const x of [-1.12, 1.12]) for (const z of [-3.9, 3.9]) P.push(Cy(0.5, 0.5, 0.32, 12, TIRE, [x, 0.5, z], { r: [0, 0, Math.PI / 2] }))
  for (const x of [-0.85, 0.85]) {
    P.push(B(0.4, 0.18, 0.05, '#fff6d0', [x, 1.0, 6.02], { layer: 'glow', glow: 3 }))
    P.push(B(0.3, 0.4, 0.05, '#ff2030', [x, 1.1, -6.02], { layer: 'glow', glow: 2.4 }))
  }
  P.push(B(2.54, 0.12, 12.04, '#2a2340', [0, 1.62, 0]))
  return buildModel(P)
})

export interface BusProps extends GroupProps {
  color?: string
}

export function Bus({ color = '#ffd23f', ...g }: BusProps) {
  return (
    <group {...g}>
      <Static model={busModel()} color={color} />
      <Glow color="#fff1c8" size={[5, 14]} opacity={0.12} position={[0, 0.04, 0]} />
    </group>
  )
}

const CAR_LEN = 20
const GAP = 0.8
const NOSE = 2.4

const trainCarModel = lazy(() => {
  const P: Part[] = []
  P.push(B(2.9, 3.5, CAR_LEN, '#f4f1ff', [0, 2.35, 0]))
  P.push(B(2.94, 0.55, CAR_LEN + 0.02, '#ffffff', [0, 1.3, 0], { layer: 'tint' }))
  P.push(B(2.94, 0.14, CAR_LEN + 0.02, '#ffffff', [0, 3.72, 0], { layer: 'tint' }))
  P.push(B(2.92, 0.95, CAR_LEN - 1.6, '#e6fbff', [0, 2.72, 0], { layer: 'glow', glow: 1.4 }))
  for (let z = -8.8; z <= 8.81; z += 1.6) P.push(B(2.96, 1.0, 0.2, '#f4f1ff', [0, 2.72, z]))
  for (const z of [-5.6, 5.6]) {
    P.push(B(2.96, 2.4, 1.4, '#ffffff', [0, 1.95, z], { layer: 'tint' }))
    P.push(B(2.98, 0.9, 0.9, GLASS, [0, 2.55, z]))
  }
  P.push(B(2.6, 0.35, CAR_LEN - 0.6, '#c9c3e6', [0, 4.27, 0]))
  P.push(B(1.4, 0.4, 3, '#9a94b8', [0, 4.6, -4]))
  for (const z of [-7, 7]) {
    P.push(B(2.2, 0.6, 3, '#1d1726', [0, 0.48, z]))
    for (const x of [-1.05, 1.05]) for (const dz of [-0.9, 0.9]) P.push(Cy(0.45, 0.45, 0.2, 10, '#2c2534', [x, 0.45, z + dz], { r: [0, 0, Math.PI / 2] }))
  }
  for (const z of [-CAR_LEN / 2 - 0.2, CAR_LEN / 2 + 0.2]) P.push(B(2.2, 3, 0.5, '#2a2340', [0, 2.2, z]))
  return buildModel(P)
})

const noseModel = lazy(() => {
  const P: Part[] = []
  const s = new THREE.Shape([new THREE.Vector2(0, 0.6), new THREE.Vector2(NOSE, 0.6), new THREE.Vector2(NOSE, 1.7), new THREE.Vector2(2.0, 2.4), new THREE.Vector2(0.9, 3.9), new THREE.Vector2(0, 4.1)])
  P.push(part(new THREE.ExtrudeGeometry(s, { depth: 2.9, bevelEnabled: false }), '#f4f1ff', [1.45, 0, CAR_LEN / 2], { r: [0, -Math.PI / 2, 0] }))
  P.push(B(2.94, 0.55, NOSE - 0.05, '#ffffff', [0, 1.3, CAR_LEN / 2 + NOSE / 2 - 0.01], { layer: 'tint' }))
  P.push(B(2.6, 1.75, 0.06, GLASS, [0, 3.15, CAR_LEN / 2 + 1.47], { r: [-0.633, 0, 0] }))
  for (const x of [-0.9, 0.9]) P.push(B(0.42, 0.2, 0.05, '#fff6d0', [x, 1.25, CAR_LEN / 2 + NOSE + 0.02], { layer: 'glow', glow: 3 }))
  P.push(B(1.2, 0.12, 0.05, '#ff2030', [0, 2.05, CAR_LEN / 2 + 2.16], { layer: 'glow', glow: 2 }))
  return buildModel(P)
})

export interface TrainCarProps extends GroupProps {
  color?: string
  lead?: boolean
}

export function TrainCar({ color = '#ffd23f', lead = false, ...g }: TrainCarProps) {
  return (
    <group {...g}>
      <Static model={trainCarModel()} color={color} />
      {lead && <Static model={noseModel()} color={color} />}
    </group>
  )
}

export interface TrainProps extends GroupProps {
  color?: string
  cars?: number
}

export function trainLength(cars = 4) {
  return cars * CAR_LEN + (cars - 1) * GAP
}

export function Train({ color = '#ffd23f', cars = 4, ...g }: TrainProps) {
  const items = useMemo(() => {
    const L = trainLength(cars)
    return Array.from({ length: cars }, (_, i): InstanceItem => ({ position: [0, 0, L / 2 - CAR_LEN / 2 - i * (CAR_LEN + GAP)], color }))
  }, [cars, color])
  const noses = useMemo<InstanceItem[]>(() => {
    const L = trainLength(cars)
    return [
      { position: [0, 0, L / 2 - CAR_LEN / 2], color },
      { position: [0, 0, -L / 2 + CAR_LEN / 2], rotationY: Math.PI, color },
    ]
  }, [cars, color])
  return (
    <group {...g}>
      <InstancedModel model={trainCarModel()} items={items} color={color} />
      <InstancedModel model={noseModel()} items={noses} color={color} />
    </group>
  )
}

const heliModel = lazy(() => {
  const P: Part[] = []
  P.push(Sp(1, 14, 9, '#ffffff', [0, 1.65, 0.2], { s: [1.25, 1.2, 2.3], layer: 'tint' }))
  P.push(Sp(1, 12, 7, GLASS, [0, 1.9, 1.15], { s: [1.08, 0.88, 1.45] }))
  P.push(Cy(0.17, 0.42, 5.6, 8, '#ffffff', [0, 2.0, -4.3], { r: [-Math.PI / 2, 0, 0], layer: 'tint' }))
  P.push(B(0.1, 1.6, 1.0, '#ffffff', [0, 2.6, -6.95], { r: [0.45, 0, 0], layer: 'tint' }))
  P.push(B(1.8, 0.06, 0.5, '#ffffff', [0, 2.0, -6.1], { layer: 'tint' }))
  P.push(B(1.1, 0.55, 1.8, '#d9d9d9', [0, 2.85, -0.5], { layer: 'tint' }))
  P.push(B(1.6, 0.05, 0.12, '#2a2340', [0, 1.05, 0.2]))
  for (const x of [-0.95, 0.95]) {
    P.push(B(0.1, 0.1, 4.2, '#2a2340', [x, 0.06, 0.2]))
    for (const z of [-1, 1.2]) P.push(beamBox([x, 0.06, z], [x * 0.6, 0.75, z * 0.8], 0.08, '#2a2340'))
  }
  P.push(Cy(0.09, 0.12, 0.55, 6, '#2a2340', [0, 3.35, -0.2]))
  P.push(Sp(0.09, 6, 4, '#ff2030', [-1.25, 1.65, 0.2], { layer: 'glow', glow: 3 }))
  P.push(Sp(0.09, 6, 4, '#30ff70', [1.25, 1.65, 0.2], { layer: 'glow', glow: 3 }))
  P.push(Sp(0.08, 6, 4, '#ffffff', [0, 2.2, -7.4], { layer: 'glow', glow: 3 }))
  return buildModel(P)
})

const rotorModel = lazy(() => {
  const P: Part[] = [Cy(0.25, 0.25, 0.2, 8, '#2a2340')]
  for (let k = 0; k < 4; k++) P.push(place1(B(5.6, 0.05, 0.32, '#2a2340'), 2.9, k))
  return buildModel(P)
})

function place1(p: Part, off: number, k: number): Part {
  p.geo.translate(off, 0, 0)
  p.geo.rotateY((k * Math.PI) / 2)
  return p
}

const tailRotorModel = lazy(() => buildModel([B(0.05, 1.4, 0.14, '#2a2340'), B(0.05, 0.14, 1.4, '#2a2340')]))
const discGeo = lazy(() => new THREE.CircleGeometry(5.8, 32).rotateX(-Math.PI / 2))
const discMat = lazy(() => new THREE.MeshBasicMaterial({ color: '#d8d0ff', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }))
const strobeMat = lazy(() => new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff2030').multiplyScalar(4), toneMapped: false }))

export interface HelicopterProps extends GroupProps {
  color?: string
  flying?: boolean
  altitude?: number
  spinning?: boolean
}

export function Helicopter({ color = '#ffd23f', flying = false, altitude = 25, spinning = true, ...g }: HelicopterProps) {
  const body = useRef<THREE.Group>(null)
  const rotor = useRef<THREE.Group>(null)
  const tail = useRef<THREE.Group>(null)
  const strobe = useRef<THREE.Mesh>(null)
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    const sp = spinning || flying ? 26 : 0
    if (rotor.current) rotor.current.rotation.y += dt * sp
    if (tail.current) tail.current.rotation.x += dt * sp * 1.6
    if (body.current) {
      body.current.position.y = flying ? altitude + Math.sin(t * 0.9) * 0.7 : 0
      body.current.rotation.x = flying ? 0.06 + Math.sin(t * 0.6) * 0.02 : 0
      body.current.rotation.z = flying ? Math.sin(t * 0.7) * 0.04 : 0
    }
    if (strobe.current) strobe.current.visible = t % 1.2 < 0.12
  })
  return (
    <group {...g}>
      <group ref={body}>
        <Static model={heliModel()} color={color} />
        <group ref={rotor} position={[0, 3.62, -0.2]}>
          <Static model={rotorModel()} castShadow={flying} />
          {(spinning || flying) && <mesh geometry={discGeo()} material={discMat()} />}
        </group>
        <group ref={tail} position={[0.18, 2.6, -7.15]}>
          <Static model={tailRotorModel()} />
        </group>
        <mesh ref={strobe} position={[0, 3.12, -1.3]} material={strobeMat()}>
          <sphereGeometry args={[0.12, 6, 4]} />
        </mesh>
      </group>
    </group>
  )
}
