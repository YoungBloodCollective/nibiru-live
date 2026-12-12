import { useMemo, useRef } from 'react'
import { Line } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../state/store'
import { anchors } from './overlay'
import { POI_BY_ID } from '../data/venue'

function levelFor(dist: number) {
  if (dist > 1900) return 0
  if (dist > 520) return 1
  return 2
}

const TOP_SAFE = 112
const BOTTOM_SAFE = 70

function Projector() {
  const camera = useThree(s => s.camera)
  const size = useThree(s => s.size)
  const controls = useThree(s => s.controls) as unknown as { target: THREE.Vector3 } | null
  const v = useMemo(() => new THREE.Vector3(), [])
  const lastLod = useRef(-1)
  const shown = useMemo(() => new Map<string, { x: number; z: number }>(), [])
  const lastT = useRef(0)
  useFrame(({ clock }) => {
    const dt = Math.min(0.2, clock.elapsedTime - lastT.current)
    lastT.current = clock.elapsedTime
    const k = 1 - Math.exp(-dt * 5)
    const d = controls ? camera.position.distanceTo(controls.target) : camera.position.length()
    const lod = levelFor(d * Math.max(1, Math.pow(900 / Math.max(320, size.width), 0.75)))
    if (lod !== lastLod.current) {
      lastLod.current = lod
      useStore.setState({ lod })
    }
    for (const [id, a] of anchors) {
      let ax = a.x
      let az = a.z
      if (id === 'me' || id.startsWith('friend:')) {
        const ahead = a.t0 ? Math.min(4, Math.max(0, (Date.now() - a.t0) / 1000)) : 0
        const tx = a.x + (a.vx ?? 0) * ahead
        const tz = a.z + (a.vz ?? 0) * ahead
        const s = shown.get(id)
        if (!s || Math.hypot(s.x - tx, s.z - tz) > 400) shown.set(id, { x: tx, z: tz })
        else {
          s.x += (tx - s.x) * k
          s.z += (tz - s.z) * k
          ax = s.x
          az = s.z
        }
      }
      v.set(ax, a.y, az).project(camera)
      const x = (v.x * 0.5 + 0.5) * size.width
      const y = (-v.y * 0.5 + 0.5) * size.height
      const hidden = v.z > 1 || x < -80 || x > size.width + 80 || y < TOP_SAFE || y > size.height - BOTTOM_SAFE
      if (hidden) {
        if (a.el.style.visibility !== 'hidden') a.el.style.visibility = 'hidden'
        continue
      }
      a.el.style.visibility = 'visible'
      a.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`
      a.el.style.zIndex = String(1000 - Math.round(v.z * 1000))
    }
  })
  return null
}

function MeMarker() {
  const me = useStore(s => s.me)
  const ring = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!ring.current) return
    const t = (clock.elapsedTime % 1.6) / 1.6
    ring.current.scale.setScalar(1 + t * 3)
    ;(ring.current.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - t)
  })
  if (!me.pos) return null
  return (
    <group position={[me.pos[0], 0.5, me.pos[1]]}>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4, 5.5, 32]} />
        <meshBasicMaterial color="#7dff4f" transparent depthWrite={false} />
      </mesh>
      <mesh position={[0, 2, 0]}>
        <sphereGeometry args={[2.6, 16, 16]} />
        <meshStandardMaterial color="#7dff4f" emissive="#7dff4f" emissiveIntensity={1.2} toneMapped={false} />
      </mesh>
    </group>
  )
}

function SelectedRing() {
  const selected = useStore(s => s.selected)
  const pos = useStore(s => (s.selected ? POI_BY_ID[s.selected.id]?.pos : undefined))
  const ring = useRef<THREE.Mesh>(null)
  const halo = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    const t = (clock.elapsedTime % 1.8) / 1.8
    if (halo.current) {
      halo.current.scale.setScalar(1 + t * 0.6)
      ;(halo.current.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - t)
    }
  })
  if (!selected || !pos) return null
  const r = POI_BY_ID[selected.id]?.cat === 'stage' ? 26 : 13
  return (
    <group position={[pos[0], 1.8, pos[1]]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh ref={ring} renderOrder={5}>
        <ringGeometry args={[r, r * 1.22, 64]} />
        <meshBasicMaterial color="#ffa0d1" transparent opacity={0.95} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={halo} renderOrder={4}>
        <ringGeometry args={[r * 1.22, r * 1.5, 64]} />
        <meshBasicMaterial color="#ffa0d1" transparent opacity={0.4} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

function RouteLine() {
  const route = useStore(s => s.route)
  const me = useStore(s => s.me.pos)
  const curve = useMemo(() => {
    if (!route || !me) return null
    const a = new THREE.Vector3(me[0], 3, me[1])
    const b = new THREE.Vector3(route.to[0], 3, route.to[1])
    const mid = a.clone().add(b).multiplyScalar(0.5).setY(Math.min(60, 10 + a.distanceTo(b) * 0.08))
    return new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(40)
  }, [route, me])
  if (!curve) return null
  return <Line points={curve} color="#ffa0d1" lineWidth={4} dashed dashSize={6} gapSize={4} />
}

export function Markers() {
  return (
    <group>
      <Projector />
      <RouteLine />
      <SelectedRing />
      <MeMarker />
    </group>
  )
}
