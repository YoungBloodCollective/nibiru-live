import { Suspense, useMemo, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { Effects, useQuality } from '../Effects'
import {
  BarCounter, Barricade, Bus, EssenceStage, FenceLine, FerrisWheel, FoodBooth, GlampingTent, HelipadMarking, Helicopter, InstancedBarricades, InstancedCars,
  InstancedFoodBooths, InstancedGlampingTents, InstancedLightPoles, InstancedPalms, InstancedPeople, InstancedTents, InstancedTrees, InstancedUmbrellas, LidlStore,
  LightPole, MainStage, NEON_LIST, ParkingLines, parkingStalls, ToiletBlock, Train, TramStage, Umbrella, VipPlatform, Warship, type InstanceItem, type PersonItem, type TentItem, type TreeItem, type V2,
} from './index'

const grid = (nx: number, nz: number, step: number): V2[] => {
  const out: V2[] = []
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) out.push([(i - (nx - 1) / 2) * step, (j - (nz - 1) / 2) * step])
  return out
}

const TENTS: TentItem[] = grid(6, 4, 4).map(([x, z], i) => ({ position: [x, z], rotationY: i * 0.4, kind: i % 2 ? 'dome' : 'aframe' }))
const GLAMP: InstanceItem[] = grid(2, 1, 9).map(p => ({ position: p, rotationY: 0.3 }))
const STALLS = parkingStalls({ width: 28, depth: 17 })
const CARS: InstanceItem[] = STALLS.filter((_, i) => i % 4 !== 2).map(s => ({ position: s.position, rotationY: s.rotationY }))
const TREES: TreeItem[] = grid(5, 3, 7).map(([x, z], i) => ({ position: [x + (i % 2) * 2, z] }))
const PALMS: InstanceItem[] = grid(3, 2, 7).map(p => ({ position: p }))
const PEOPLE: PersonItem[] = Array.from({ length: 400 }, (_, i) => {
  const a = i * 2.399
  const r = Math.sqrt(i / 400) * 14
  return { position: [Math.cos(a) * r, 0, Math.sin(a) * r * 0.7], color: NEON_LIST[i % 4] }
})
const BOOTHS = grid(3, 2, 10).map(([x, z], i) => ({ position: [x, z] as V2, rotationY: 0, color: NEON_LIST[i % 4], variant: i === 4 ? ('truck' as const) : ('stall' as const) }))
const BARRICADES: InstanceItem[] = Array.from({ length: 6 }, (_, i) => ({ position: [(i - 2.5) * 2.1, 0] }))
const POLES: InstanceItem[] = grid(3, 1, 10).map((p, i) => ({ position: p, color: NEON_LIST[i] }))
const UMBRELLAS: InstanceItem[] = grid(3, 2, 4).map(p => ({ position: p }))
const FENCE: V2[] = [[-14, -6], [6, -6], [14, 2], [14, 8]]

interface Entry {
  name: string
  w: number
  node: ReactNode
}

const ROWS: Entry[][] = [
  [
    { name: 'MainStage', w: 80, node: <MainStage /> },
    { name: 'EssenceStage', w: 40, node: <EssenceStage /> },
    { name: 'FerrisWheel', w: 30, node: <FerrisWheel /> },
    { name: 'VipPlatform', w: 52, node: <VipPlatform /> },
  ],
  [
    { name: 'TramStage', w: 24, node: <TramStage /> },
    { name: 'LidlStore', w: 34, node: <LidlStore /> },
    { name: 'Warship', w: 30, node: <Warship rotation={[0, Math.PI / 2, 0]} /> },
    { name: 'Train (4 cars)', w: 30, node: <Train /> },
    { name: 'Bus', w: 16, node: <Bus /> },
    { name: 'Helicopter (flying)', w: 18, node: <Helicopter flying altitude={8} /> },
    { name: 'HelipadMarking', w: 24, node: <HelipadMarking /> },
  ],
  [
    { name: 'FoodBooth stall', w: 10, node: <FoodBooth /> },
    { name: 'FoodBooth truck', w: 10, node: <FoodBooth variant="truck" color="#2ff3ff" /> },
    { name: 'InstancedFoodBooths', w: 34, node: <InstancedFoodBooths items={BOOTHS} /> },
    { name: 'BarCounter', w: 16, node: <BarCounter /> },
    { name: 'ToiletBlock ×8', w: 16, node: <ToiletBlock count={8} /> },
    { name: 'GlampingTent', w: 10, node: <GlampingTent /> },
    { name: 'InstancedGlampingTents', w: 20, node: <InstancedGlampingTents items={GLAMP} /> },
    { name: 'InstancedTents', w: 26, node: <InstancedTents items={TENTS} /> },
  ],
  [
    { name: 'InstancedCars + ParkingLines', w: 34, node: <><ParkingLines width={28} depth={17} /><InstancedCars items={CARS} /></> },
    { name: 'InstancedTrees', w: 36, node: <InstancedTrees items={TREES} /> },
    { name: 'InstancedPalms', w: 22, node: <InstancedPalms items={PALMS} /> },
    { name: 'InstancedPeople ×400', w: 32, node: <InstancedPeople items={PEOPLE} /> },
  ],
  [
    { name: 'Barricade', w: 6, node: <Barricade /> },
    { name: 'InstancedBarricades', w: 16, node: <InstancedBarricades items={BARRICADES} /> },
    { name: 'FenceLine', w: 32, node: <FenceLine points={FENCE} scrim="#ff2fa8" /> },
    { name: 'LightPole', w: 8, node: <LightPole /> },
    { name: 'InstancedLightPoles', w: 28, node: <InstancedLightPoles items={POLES} /> },
    { name: 'Umbrella', w: 6, node: <Umbrella /> },
    { name: 'InstancedUmbrellas', w: 14, node: <InstancedUmbrellas items={UMBRELLAS} /> },
  ],
]

const ROW_Z = [0, 75, 125, 165, 200]
const GAP = 14

const PLACED = ROWS.flatMap((row, r) => {
  const total = row.reduce((s, e) => s + e.w, 0) + GAP * (row.length - 1)
  let x = -total / 2
  return row.map(e => {
    const cx = x + e.w / 2
    x += e.w + GAP
    return { ...e, x: cx, z: ROW_Z[r], labelZ: r === 0 ? 30 : 18 }
  })
})

function Layout() {
  return (
    <>
      {PLACED.map(e => (
        <group key={e.name} position={[e.x, 0, e.z]}>
          {e.node}
        </group>
      ))}
    </>
  )
}

const LABEL_STYLE: CSSProperties = { position: 'absolute', left: 0, top: 0, font: '600 11px system-ui, sans-serif', color: '#fff', background: 'rgba(26,8,56,.78)', border: '1px solid rgba(255,47,168,.6)', padding: '2px 6px', borderRadius: 6, whiteSpace: 'nowrap', pointerEvents: 'none', willChange: 'transform' }

function LabelProjector({ els }: { els: RefObject<(HTMLDivElement | null)[]> }) {
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size }) => {
    PLACED.forEach((e, i) => {
      const el = els.current?.[i]
      if (!el) return
      v.set(e.x, 0.5, e.z + e.labelZ).project(camera)
      const hidden = v.z > 1 || Math.abs(v.x) > 1.2 || Math.abs(v.y) > 1.2
      el.style.display = hidden ? 'none' : 'block'
      el.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`
    })
  })
  return null
}

function focusView(): { target: [number, number, number]; position: [number, number, number] } {
  const q = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('focus')
  const e = q ? PLACED.find(p => p.name.toLowerCase().startsWith(q.toLowerCase())) : undefined
  if (!e) return { target: [0, 0, 100], position: [-120, 160, 330] }
  const d = Math.max(30, e.w * 1.3)
  return { target: [e.x, d * 0.12, e.z], position: [e.x - d * 0.55, d * 0.6, e.z + d] }
}

export function ModelGallery() {
  const quality = useQuality()
  const view = useMemo(focusView, [])
  const labels = useRef<(HTMLDivElement | null)[]>([])
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#1a0838', overflow: 'hidden' }}>
      <Canvas shadows dpr={[1, 2]} camera={{ fov: 35, near: 1, far: 4000, position: view.position }} gl={{ antialias: true }}>
        <color attach="background" args={['#1a0838']} />
        <fog attach="fog" args={['#1a0838', 600, 1600]} />
        <hemisphereLight args={['#c8b4ff', '#2a0f5c', 0.9]} />
        <ambientLight intensity={0.35} color="#b9a6ff" />
        <directionalLight position={[-300, 400, 200]} intensity={1.6} color="#ffd9f2" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-250} shadow-camera-right={250} shadow-camera-top={250} shadow-camera-bottom={-250} shadow-camera-far={1200} shadow-bias={-0.0004} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 100]} receiveShadow>
          <planeGeometry args={[700, 400]} />
          <meshStandardMaterial color="#4b2391" />
        </mesh>
        <Suspense fallback={null}>
          <Layout />
        </Suspense>
        <OrbitControls makeDefault target={view.target} maxPolarAngle={1.45} />
        <Effects quality={quality} />
        <LabelProjector els={labels} />
      </Canvas>
      {PLACED.map((e, i) => (
        <div key={e.name} ref={el => { labels.current[i] = el }} style={LABEL_STYLE}>{e.name}</div>
      ))}
    </div>
  )
}
