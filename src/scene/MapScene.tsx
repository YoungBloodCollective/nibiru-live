import { isDesktop, useDesktop } from '../ui/useDesktop'
import { Capacitor } from '@capacitor/core'
import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MapControls, PerformanceMonitor, Stars } from '@react-three/drei'
import * as THREE from 'three'
import type { MapControls as MapControlsImpl } from 'three-stdlib'
import { useStore } from '../state/store'
import { Markers } from './Markers'
import { Ground } from './Ground'
import { Scenery } from './Scenery'
import { Planet, Town } from './Surroundings'
import { Effects, useQuality } from './Effects'
import { PALETTE } from './palette'
import { HOME, fitHomeDistance, fovFor } from './home'
import { BOUNDS } from '../data/layout'

const HOME_TARGET = new THREE.Vector3(HOME.target[0], 0, HOME.target[1])

function HomeFit() {
  const camera = useThree(s => s.camera) as THREE.PerspectiveCamera
  const controls = useThree(s => s.controls) as unknown as MapControlsImpl | null
  const size = useThree(s => s.size)
  const done = useRef(false)
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height)
    camera.fov = fovFor(aspect)
    camera.updateProjectionMatrix()
    const d = fitHomeDistance(aspect)
    if (!done.current && controls) {
      done.current = true
      controls.target.copy(HOME_TARGET)
      camera.position.set(HOME.target[0] + HOME.dir[0] * d, HOME.dir[1] * d, HOME.target[1] + HOME.dir[2] * d)
      controls.update()
    }
  }, [size, camera, controls])
  useFrame(() => {
    if (!controls) return
    const t = controls.target
    const cx = THREE.MathUtils.clamp(t.x, BOUNDS.minX + 100, BOUNDS.maxX - 300)
    const cz = THREE.MathUtils.clamp(t.z, BOUNDS.minZ + 100, BOUNDS.maxZ - 100)
    if (cx !== t.x || cz !== t.z) {
      camera.position.x += cx - t.x
      camera.position.z += cz - t.z
      t.set(cx, 0, cz)
    }
  })
  return null
}


type Mode = 'tilt' | 'free' | 'flat'

function ViewMode({ onMode }: { onMode: (m: Mode) => void }) {
  const controls = useThree(s => s.controls) as unknown as MapControlsImpl | null
  const camera = useThree(s => s.camera)
  const view = useStore(s => s.view)
  const first = useRef(true)
  const anim = useRef<{ from: THREE.Vector3; to: THREE.Vector3; t: number; lock: boolean } | null>(null)
  useEffect(() => {
    if (!controls) return
    if (first.current) { first.current = false; if (view === '3d') return }
    const d = camera.position.distanceTo(controls.target)
    const g = new THREE.Vector3(HOME.dir[0], 0, HOME.dir[2]).normalize()
    const to = view === '2d'
      ? controls.target.clone().add(new THREE.Vector3(g.x * d * 0.002, Math.min(2600, d * 1.25), g.z * d * 0.002))
      : controls.target.clone().add(new THREE.Vector3(HOME.dir[0], HOME.dir[1], HOME.dir[2]).multiplyScalar(Math.max(80, d / 1.25)))
    onMode('free')
    anim.current = { from: camera.position.clone(), to, t: 0, lock: view === '2d' }
  }, [view, controls, camera, onMode])
  useFrame((_, dt) => {
    const a = anim.current
    if (!a || !controls) return
    a.t = Math.min(1, a.t + dt / 0.9)
    const e = a.t < 0.5 ? 4 * a.t ** 3 : 1 - (-2 * a.t + 2) ** 3 / 2
    camera.position.lerpVectors(a.from, a.to, e)
    controls.update()
    if (a.t >= 1) {
      anim.current = null
      onMode(a.lock ? 'flat' : 'tilt')
    }
  })
  return null
}

function CameraRig() {
  const controls = useThree(s => s.controls) as unknown as MapControlsImpl | null
  const camera = useThree(s => s.camera)
  const flyTo = useStore(s => s.flyTo)
  const anim = useRef<{ fromT: THREE.Vector3; toT: THREE.Vector3; fromP: THREE.Vector3; toP: THREE.Vector3; t: number } | null>(null)

  useEffect(() => {
    if (!flyTo || !controls) return
    const dir = camera.position.clone().sub(controls.target).normalize()
    const dist = flyTo.zoom ?? Math.min(camera.position.distanceTo(controls.target), 420)
    const ground = new THREE.Vector3(dir.x, 0, dir.z).normalize()
    const lift = useStore.getState().selected && !isDesktop() ? dist * 0.28 : 0
    const toT = new THREE.Vector3(flyTo.pos[0], 0, flyTo.pos[1]).addScaledVector(ground, lift)
    anim.current = { fromT: controls.target.clone(), toT, fromP: camera.position.clone(), toP: toT.clone().add(dir.multiplyScalar(dist)), t: 0 }
  }, [flyTo, controls, camera])

  useEffect(() => {
    if (!controls) return
    const stop = () => { anim.current = null }
    controls.addEventListener('start', stop)
    return () => controls.removeEventListener('start', stop)
  }, [controls])

  useFrame((_, dt) => {
    const a = anim.current
    if (!a || !controls) return
    a.t = Math.min(1, a.t + dt / 1.1)
    const e = a.t < 0.5 ? 4 * a.t ** 3 : 1 - (-2 * a.t + 2) ** 3 / 2
    controls.target.lerpVectors(a.fromT, a.toT, e)
    camera.position.lerpVectors(a.fromP, a.toP, e)
    controls.update()
    if (a.t >= 1) anim.current = null
  })
  return null
}

const NATIVE_APP = Capacitor.isNativePlatform()
const INTRANET_UI = !new URLSearchParams(location.search).has('clasic')

function Ticker() {
  const invalidate = useThree(s => s.invalidate)
  const tab = useStore(s => s.tab)
  const desk = useDesktop()
  const fps = tab === 'map' || tab === 'program' || desk ? (NATIVE_APP ? 30 : 60) : INTRANET_UI ? 0 : 4
  useEffect(() => {
    if (!fps) return
    let raf = 0
    let last = 0
    const loop = (t: number) => {
      if (t - last >= 1000 / fps - 2) { last = t; invalidate() }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [fps, invalidate])
  return null
}

export function MapScene() {
  const select = useStore(s => s.select)
  const detected = useQuality()
  const lite = useStore(s => s.lite)
  const [fallback, setFallback] = useState(false)
  const quality = lite || fallback ? 'low' : detected
  const maxDpr = Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : quality === 'mid' ? 1.5 : 1)
  const [dpr, setDpr] = useState(maxDpr)
  const [mode, setMode] = useState<Mode>('tilt')
  const flat = mode === 'flat'
  return (
    <Canvas
      frameloop="demand"
      shadows={detected === 'high' && !lite}
      dpr={Math.min(dpr, maxDpr)}
      camera={{ fov: 32, near: 10, far: 9000, position: [HOME.target[0] + HOME.dir[0] * HOME.dist, HOME.dir[1] * HOME.dist, HOME.target[1] + HOME.dir[2] * HOME.dist] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => select(null)}
    >
      <color attach="background" args={[PALETTE.bg]} />
      <fog attach="fog" args={[PALETTE.bg, 2600, 6500]} />
      <Stars radius={3000} depth={600} count={1200} factor={40} fade speed={0.3} />
      <hemisphereLight args={['#d8d0ff', '#20104a', 1.15]} />
      <ambientLight intensity={0.5} color="#c8bcff" />
      <directionalLight
        position={[-500, 700, -600]}
        intensity={1.1}
        color="#e6e0ff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-800}
        shadow-camera-right={800}
        shadow-camera-top={800}
        shadow-camera-bottom={-800}
        shadow-camera-far={3000}
        shadow-bias={-0.0004}
      />
      <Suspense fallback={null}>
        <Ground />
        <Town />
        <Planet position={[285, 100, 200]} radius={72} />
        <Scenery />
        <Markers />
      </Suspense>
      <MapControls
        makeDefault
        target={HOME_TARGET}
        enableDamping
        dampingFactor={0.08}
        minDistance={60}
        maxDistance={2600}
        maxPolarAngle={flat ? 0.004 : 1.25}
        minPolarAngle={mode === 'tilt' ? 0.15 : 0}
        enableRotate={!flat}
        screenSpacePanning={false}
      />
      <Ticker />
      <CameraRig />
      <ViewMode onMode={setMode} />
      <HomeFit />
      <PerformanceMonitor
        factor={1}
        flipflops={4}
        onChange={({ factor }) => setDpr(Math.round((0.8 + (maxDpr - 0.8) * factor) * 20) / 20)}
        onFallback={() => { setFallback(true); setDpr(1) }}
      />
      <Effects quality={quality} />
    </Canvas>
  )
}
