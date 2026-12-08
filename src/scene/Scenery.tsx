import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ANCHORS, BUILDING_BY_ID, NIBIRU, VENUE_POLY, type NibiruBuilding } from '../data/layout'
import { CATEGORY, POI_BY_ID } from '../data/venue'
import { OSM } from '../data/osm'
import type { XZ } from '../geo/geo'
import { VENUE_TOP as VT } from './Ground'
import { extrudedPolys, flatPolys, mulberry, pointInPoly, polyline } from './geometry'
import { EssenceStage, FenceLine, FerrisWheel, InstancedLightPoles, InstancedPeople, InstancedTrees, MainStage, Train } from './models'
import { OUTFITS } from './models/People'

const face = (from: XZ, to: XZ) => Math.atan2(to[0] - from[0], to[1] - from[1])

const SPECIAL = new Set(['stage', 'wheel', 'perimeter', 'court_b', 'court_p', 'skate', 'track', 'dedicat'])
const SKIP = new Set(['nib-189', 'nib-350', 'nib-405'])

function centroid(p: XZ[]): XZ {
  return [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length]
}

function colorFor(b: NibiruBuilding) {
  const poi = POI_BY_ID[b.id]
  return poi ? CATEGORY[poi.cat].color : '#6b6f9c'
}

function Buildings() {
  const groups = useMemo(() => {
    const by = new Map<string, { p: XZ[]; h: number }[]>()
    for (const b of NIBIRU.buildings) {
      if ((b.model && SPECIAL.has(b.model)) || SKIP.has(b.id)) continue
      const inside = pointInPoly(centroid(b.ring), VENUE_POLY)
      if (!inside) continue
      const c = colorFor(b)
      const list = by.get(c) ?? []
      list.push({ p: b.ring, h: THREE.MathUtils.clamp(b.h, 3, 12) })
      by.set(c, list)
    }
    return [...by.entries()].map(([color, items]) => ({
      color,
      body: extrudedPolys(items, VT),
      roof: mergeGeometries(items.map(i => flatPolys([i.p], VT + i.h + 0.05))),
    }))
  }, [])
  return (
    <group>
      {groups.map(g => (
        <group key={g.color}>
          <mesh geometry={g.body} castShadow receiveShadow>
            <meshStandardMaterial color="#1c1f3d" emissive={g.color} emissiveIntensity={0.28} roughness={0.7} />
          </mesh>
          <mesh geometry={g.roof}>
            <meshStandardMaterial color={g.color} emissive={g.color} emissiveIntensity={0.55} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Courts() {
  const geos = useMemo(() => {
    const pick = (m: string) => NIBIRU.buildings.filter(b => b.model === m).map(b => b.ring)
    return {
      basket: flatPolys(pick('court_b'), VT + 0.2),
      padel: flatPolys(pick('court_p'), VT + 0.2),
      skate: flatPolys(pick('skate'), VT + 0.2),
      track: flatPolys(pick('track'), VT + 0.2),
    }
  }, [])
  return (
    <group>
      <mesh geometry={geos.basket} receiveShadow><meshStandardMaterial color="#c2562a" roughness={0.8} /></mesh>
      <mesh geometry={geos.padel} receiveShadow><meshStandardMaterial color="#2a6fb8" roughness={0.8} /></mesh>
      <mesh geometry={geos.skate} receiveShadow><meshStandardMaterial color="#3d3f86" emissive="#22d3ee" emissiveIntensity={0.15} roughness={0.4} /></mesh>
      <mesh geometry={geos.track} receiveShadow><meshStandardMaterial color="#2c2c44" roughness={0.9} /></mesh>
    </group>
  )
}

function Perimeters() {
  const rings = useMemo(() => NIBIRU.buildings.filter(b => b.model === 'perimeter').map(b => b.ring), [])
  return <>{rings.map((r, i) => <FenceLine key={i} points={r.map(([x, z]) => [x, z] as [number, number])} closed height={1.2} />)}</>
}

function DomeStage() {
  const b = BUILDING_BY_ID['nib-405']
  const body = useMemo(() => extrudedPolys([{ p: b.ring, h: 5 }], VT), [b])
  const c = centroid(b.ring)
  const glow = useRef<THREE.MeshStandardMaterial>(null)
  useFrame(({ clock }) => { if (glow.current) glow.current.emissiveIntensity = 0.7 + Math.sin(clock.elapsedTime * 1.6) * 0.25 })
  return (
    <group>
      <mesh geometry={body} castShadow receiveShadow><meshStandardMaterial color="#1c1f3d" emissive="#c084fc" emissiveIntensity={0.3} /></mesh>
      <mesh position={[c[0], VT + 5, c[1]]} castShadow>
        <sphereGeometry args={[13, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial ref={glow} color="#3b1f6e" emissive="#c084fc" emissiveIntensity={0.8} roughness={0.35} metalness={0.2} />
      </mesh>
    </group>
  )
}

function Spheres() {
  return (
    <group>
      {NIBIRU.spheres.map((s, i) => (
        <mesh key={i} position={[s.pos[0], VT + (s.dome ? 0 : s.h / 2), s.pos[1]]} castShadow>
          {s.dome ? <sphereGeometry args={[s.h, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /> : <sphereGeometry args={[s.h / 2, 16, 12]} />}
          <meshStandardMaterial color={s.color} emissive={s.color} emissiveIntensity={s.dome ? 0.6 : 0.25} roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}

function MovingTrain() {
  const ref = useRef<THREE.Group>(null)
  const line = useMemo(() => polyline(OSM.rail.reduce((a, b) => (b.length > a.length ? b : a), [] as XZ[])), [])
  useFrame(({ clock }) => {
    if (!ref.current || !line.length) return
    const t = (clock.elapsedTime % 80) / 80
    const { pos, angle } = line.at(t * line.length)
    ref.current.position.set(pos[0], 0.6, pos[1])
    ref.current.rotation.y = angle
  })
  return <group ref={ref}><Train /></group>
}

export function Scenery() {
  const data = useMemo(() => {
    const rnd = mulberry(7)
    const trees = NIBIRU.trees.map(([x, z, kind, h]) => ({
      position: [x, pointInPoly([x, z], VENUE_POLY) ? VT : 0, z] as [number, number, number],
      scale: Math.max(0.45, h / 5),
      kind: (kind ? 'pine' : 'round') as 'pine' | 'round',
    }))
    const people: { position: [number, number, number]; color: string }[] = []
    const crowd = (c: XZ, rx: number, rz: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2
        const d = Math.sqrt(rnd())
        const p: XZ = [c[0] + Math.cos(a) * rx * d, c[1] + Math.sin(a) * rz * d]
        if (pointInPoly(p, VENUE_POLY)) people.push({ position: [p[0], VT, p[1]], color: OUTFITS[Math.floor(rnd() * OUTFITS.length)] })
      }
    }
    crowd(ANCHORS.mainCrowd, 48, 36, 1200)
    const cf = ANCHORS.centerField
    const cs = ANCHORS.centerStage
    const len = Math.hypot(cf[0] - cs[0], cf[1] - cs[1])
    crowd([cs[0] + ((cf[0] - cs[0]) / len) * 40, cs[1] + ((cf[1] - cs[1]) / len) * 40], 24, 24, 260)
    crowd([ANCHORS.domeStage[0] - 26, ANCHORS.domeStage[1] - 6], 16, 16, 120)
    for (const s of NIBIRU.surfaces) {
      if (s.t !== 'piațetă' && s.t !== 'alee') continue
      const c = centroid(s.ring)
      if (!pointInPoly(c, VENUE_POLY)) continue
      const xs = s.ring.map(p => p[0])
      const zs = s.ring.map(p => p[1])
      const area = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...zs) - Math.min(...zs))
      const n = Math.min(80, Math.round(area / 420))
      for (let i = 0; i < n; i++) {
        const p: XZ = [Math.min(...xs) + rnd() * (Math.max(...xs) - Math.min(...xs)), Math.min(...zs) + rnd() * (Math.max(...zs) - Math.min(...zs))]
        if (pointInPoly(p, s.ring)) people.push({ position: [p[0], VT + 0.12, p[1]], color: OUTFITS[Math.floor(rnd() * OUTFITS.length)] })
      }
    }
    const poles: XZ[] = []
    for (let i = 0; i < VENUE_POLY.length; i++) {
      const a = VENUE_POLY[i]
      const b = VENUE_POLY[(i + 1) % VENUE_POLY.length]
      const l = Math.hypot(b[0] - a[0], b[1] - a[1])
      for (let d = 30; d < l; d += 60) poles.push([a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l])
    }
    return { trees, people, poles }
  }, [])
  const wheel = centroid(BUILDING_BY_ID['nib-006'].ring)
  return (
    <group>
      <MainStage position={[ANCHORS.mainStage[0], VT, ANCHORS.mainStage[1]]} rotation={[0, face(ANCHORS.mainStage, ANCHORS.mainField), 0]} />
      <EssenceStage position={[ANCHORS.centerStage[0], VT, ANCHORS.centerStage[1]]} rotation={[0, face(ANCHORS.centerStage, ANCHORS.centerField), 0]} />
      <DomeStage />
      <FerrisWheel position={[wheel[0], VT, wheel[1]]} rotation={[0, 0.35, 0]} />
      <Buildings />
      <Courts />
      <Perimeters />
      <Spheres />
      <FenceLine points={VENUE_POLY.map(([x, z]) => [x, z] as [number, number])} closed height={2.4} />
      <InstancedLightPoles items={data.poles.map(p => ({ position: [p[0], VT, p[1]] as [number, number, number] }))} height={10} />
      <InstancedTrees items={data.trees} />
      <InstancedPeople items={data.people} />
      <MovingTrain />
    </group>
  )
}
