import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { BOUNDS, CAMP_POLY, NIBIRU, VENUE_POLY } from '../data/layout'
import { OSM } from '../data/osm'
import type { XZ } from '../geo/geo'
import { pointInPoly, ribbons } from './geometry'
import { asphalt, pavers, sand, turf } from './textures'

const SEA: XZ[][] = [OSM.sea]
const BEACH: XZ[][] = OSM.areas.filter(a => a.k === 'beach').map(a => a.p)
const PARKING: XZ[][] = OSM.areas.filter(a => a.k === 'parking').map(a => a.p)

const B = BOUNDS
const W = B.maxX - B.minX
const D = B.maxZ - B.minZ
const CX = (B.minX + B.maxX) / 2
const CZ = (B.minZ + B.maxZ) / 2

export const VENUE_TOP = 1.5

export const GROUND = {
  land: '#2e0c60',
  landEdge: '#14062e',
  venue: '#1f5039',
  venueEdge: '#2a2850',
  camp: '#1f5039',
  plaza: '#5d6196',
  road: '#7752a6',
  roadEdge: '#5a3d8c',
  parkingRoad: '#3a3c66',
  sand: '#5a4a72',
  seaDeep: '#0b042e',
  seaShallow: '#1a0f52',
  ballast: '#1e1440',
}

function clipPoly(poly: XZ[], pad = 0): XZ[] {
  const lim: [0 | 1, number, boolean][] = [[0, B.minX + pad, true], [0, B.maxX - pad, false], [1, B.minZ + pad, true], [1, B.maxZ - pad, false]]
  let pts = poly
  for (const [axis, val, keepGreater] of lim) {
    const out: XZ[] = []
    for (let i = 0; i < pts.length; i++) {
      const cur = pts[i]
      const prev = pts[(i + pts.length - 1) % pts.length]
      const cin = keepGreater ? cur[axis] >= val : cur[axis] <= val
      const pin = keepGreater ? prev[axis] >= val : prev[axis] <= val
      if (cin !== pin) {
        const t = (val - prev[axis]) / (cur[axis] - prev[axis])
        const q: XZ = [prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])]
        q[axis] = val
        out.push(q)
      }
      if (cin) out.push(cur)
    }
    pts = out
  }
  return pts
}

function clipLine(line: XZ[]): XZ[] {
  const inside = (p: XZ) => p[0] >= B.minX && p[0] <= B.maxX && p[1] >= B.minZ && p[1] <= B.maxZ
  const out: XZ[] = []
  for (let i = 0; i < line.length; i++) {
    const p = line[i]
    if (inside(p)) { out.push(p); continue }
    const q = line[i - 1] ?? line[i + 1]
    if (!q || !inside(q)) continue
    let lo = 0
    let hi = 1
    for (let k = 0; k < 24; k++) {
      const m = (lo + hi) / 2
      const r: XZ = [q[0] + (p[0] - q[0]) * m, q[1] + (p[1] - q[1]) * m]
      if (inside(r)) lo = m
      else hi = m
    }
    out.push([q[0] + (p[0] - q[0]) * lo, q[1] + (p[1] - q[1]) * lo])
  }
  return out
}

function shapeOf(rings: XZ[][]) {
  const toShape = (r: XZ[]) => {
    const s = new THREE.Shape()
    r.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)))
    s.closePath()
    return s
  }
  const shape = toShape(rings[0])
  for (const h of rings.slice(1)) shape.holes.push(toShape(h) as unknown as THREE.Path)
  return shape
}

function chaikin(ring: XZ[], iterations = 2): XZ[] {
  let pts = ring
  for (let k = 0; k < iterations; k++) {
    const out: XZ[] = []
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]
      const b = pts[(i + 1) % pts.length]
      out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75])
    }
    pts = out
  }
  return pts
}

function flat(shapes: XZ[][][], y: number) {
  const geos = shapes.filter(s => s[0]?.length >= 3).map(s => {
    const g = new THREE.ShapeGeometry(shapeOf(s), 2)
    g.rotateX(-Math.PI / 2)
    g.translate(0, y, 0)
    return g
  })
  return geos.length ? mergeGeometries(geos) : new THREE.BufferGeometry()
}

function slab(poly: XZ[], h: number, y = 0) {
  const g = new THREE.ExtrudeGeometry(shapeOf([poly]), { depth: h, bevelEnabled: false })
  g.rotateX(-Math.PI / 2)
  g.translate(0, y, 0)
  return g
}

const groundVert = /* glsl */ `
varying vec2 vXZ;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vXZ = wp.xz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`

const groundFrag = /* glsl */ `
uniform vec3 uA;
uniform vec3 uB;
varying vec2 vXZ;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  float t = clamp((vXZ.x - vXZ.y + 900.0) / 2200.0, 0.0, 1.0);
  vec3 col = mix(uA, uB, t);
  float n = hash(floor(vXZ * 0.5));
  col *= 0.96 + n * 0.06;
  gl_FragColor = vec4(col, 1.0);
}`

const seaVert = groundVert
const seaFrag = /* glsl */ `
uniform float uTime;
uniform vec3 uDeep;
uniform vec3 uShallow;
varying vec2 vXZ;
void main() {
  float w = sin(vXZ.x * 0.05 + uTime * 0.7) * 0.5 + sin(vXZ.y * 0.065 - uTime * 0.55 + vXZ.x * 0.012) * 0.5;
  float streak = smoothstep(0.9, 0.99, sin((vXZ.x * 0.6 - vXZ.y) * 0.035 + uTime * 0.35 + w * 1.4));
  float depth = clamp((vXZ.x + vXZ.y * 0.3 - 250.0) / 650.0, 0.0, 1.0);
  vec3 col = mix(uShallow, uDeep, depth);
  col += streak * 0.06;
  vec2 g = abs(fract(vXZ / 60.0) - 0.5);
  float grid = 1.0 - smoothstep(0.0, 0.012, min(g.x, g.y));
  col += grid * vec3(0.10, 0.07, 0.22);
  gl_FragColor = vec4(col, 1.0);
}`

function Sea() {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const geo = useMemo(() => flat(SEA.map(p => [clipPoly(p)]), -0.8), [])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uDeep: { value: new THREE.Color(GROUND.seaDeep) }, uShallow: { value: new THREE.Color(GROUND.seaShallow) } }), [])
  useFrame((_, dt) => { if (mat.current) mat.current.uniforms.uTime.value += dt })
  return (
    <mesh geometry={geo} receiveShadow>
      <shaderMaterial ref={mat} vertexShader={seaVert} fragmentShader={seaFrag} uniforms={uniforms} />
    </mesh>
  )
}

function Foam() {
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  const geo = useMemo(() => {
    const shore = OSM.sea.filter(p => p[0] > B.minX + 1 && p[0] < B.maxX - 1 && p[1] > B.minZ + 1 && p[1] < B.maxZ - 1)
    return ribbons([{ p: clipLine(shore), w: 5 }], -0.3)
  }, [])
  useFrame(({ clock }) => { if (mat.current) mat.current.opacity = 0.45 + Math.sin(clock.elapsedTime * 1.4) * 0.2 })
  return <mesh geometry={geo}><meshBasicMaterial ref={mat} color="#8f7ae0" transparent opacity={0.5} depthWrite={false} side={THREE.DoubleSide} /></mesh>
}

function Rail() {
  const line = useMemo(() => clipLine(OSM.rail.reduce((a, b) => (b.length > a.length ? b : a), [] as XZ[])), [])
  const geos = useMemo(() => {
    const [a, b] = [line[0], line[line.length - 1]]
    const dx = b[0] - a[0]
    const dz = b[1] - a[1]
    const len = Math.hypot(dx, dz)
    const nx = -dz / len
    const nz = dx / len
    const off = (k: number) => line.map(([x, z]) => [x + nx * k, z + nz * k] as XZ)
    const sleepers: THREE.BufferGeometry[] = []
    for (let d = 0; d < len; d += 2.2) {
      const g = new THREE.BoxGeometry(3.4, 0.25, 0.55)
      g.rotateY(Math.atan2(dx, dz))
      g.translate(a[0] + (dx / len) * d, 0.35, a[1] + (dz / len) * d)
      sleepers.push(g)
    }
    return {
      ballast: ribbons([{ p: line, w: 6 }], 0.1),
      rails: ribbons([{ p: off(0.8), w: 0.35 }, { p: off(-0.8), w: 0.35 }], 0.55),
      sleepers: mergeGeometries(sleepers),
    }
  }, [line])
  return (
    <group>
      <mesh geometry={geos.ballast} receiveShadow><meshStandardMaterial color={GROUND.ballast} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={geos.sleepers}><meshStandardMaterial color="#5a4a6e" /></mesh>
      <mesh geometry={geos.rails}><meshStandardMaterial color="#e8e4ff" metalness={0.7} roughness={0.25} side={THREE.DoubleSide} /></mesh>
    </group>
  )
}

const SURFACE: Record<string, { color: string; y: number; tex?: 'turf' | 'pavers' | 'sand' }> = {
  'iarbă': { color: '#1f5039', y: 0.04, tex: 'turf' },
  'nisip': { color: '#5a4a72', y: 0.06, tex: 'sand' },
  'beton': { color: '#45486f', y: 0.08 },
  'alee': { color: '#5d6196', y: 0.1, tex: 'pavers' },
  'piațetă': { color: '#6a6ea6', y: 0.12, tex: 'pavers' },
  'terasă': { color: '#7a5f8f', y: 0.14, tex: 'pavers' },
}

function centroid(p: XZ[]): XZ {
  return [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length]
}

function Surfaces() {
  const layers = useMemo(() => Object.entries(SURFACE).map(([t, cfg]) => {
    const rings = NIBIRU.surfaces.filter(s => s.t === t)
    const inside = rings.filter(r => pointInPoly(centroid(r.ring), VENUE_POLY)).map(r => [r.ring])
    const outside = rings.filter(r => !pointInPoly(centroid(r.ring), VENUE_POLY)).map(r => [clipPoly(r.ring)])
    const geo = mergeGeometries([flat(inside, VENUE_TOP + cfg.y), flat(outside, cfg.y)].filter(g => g.getAttribute('position')))
    return { t, cfg, geo }
  }), [])
  const tex = { turf: turf(), pavers: pavers(), sand: sand() }
  return (
    <group>
      {layers.map(({ t, cfg, geo }) => geo && (
        <mesh key={t} geometry={geo} receiveShadow>
          <meshStandardMaterial color={cfg.color} map={cfg.tex ? tex[cfg.tex] : undefined} roughness={0.85} polygonOffset polygonOffsetFactor={-1 - cfg.y * 20} />
        </mesh>
      ))}
    </group>
  )
}

export function Ground() {
  const geos = useMemo(() => ({
    sand: flat(BEACH.map(p => [clipPoly(chaikin(p))]), -0.5),
    venue: slab(VENUE_POLY, VENUE_TOP),
    camp: slab(CAMP_POLY, 0.8),
    parking: flat(PARKING.map(p => [clipPoly(p)]), 0.15),
  }), [])
  const groundUniforms = useMemo(() => ({ uA: { value: new THREE.Color('#2a0b58') }, uB: { value: new THREE.Color('#3a1478') } }), [])
  return (
    <group>
      <mesh position={[CX, -12, CZ]} receiveShadow>
        <boxGeometry args={[W, 22, D]} />
        <meshStandardMaterial color={GROUND.landEdge} roughness={1} />
      </mesh>
      <mesh position={[CX, -0.95, CZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <shaderMaterial vertexShader={groundVert} fragmentShader={groundFrag} uniforms={groundUniforms} />
      </mesh>
      <Sea />
      <mesh geometry={geos.sand} receiveShadow><meshStandardMaterial color={GROUND.sand} map={sand()} roughness={1} /></mesh>
      <Foam />
      <mesh geometry={geos.parking} receiveShadow><meshStandardMaterial color={GROUND.parkingRoad} map={asphalt()} roughness={0.9} /></mesh>
      <mesh geometry={geos.camp} receiveShadow castShadow><meshStandardMaterial color={GROUND.camp} map={turf()} roughness={0.95} /></mesh>
      <mesh geometry={geos.venue} receiveShadow castShadow><meshStandardMaterial color={GROUND.venue} map={turf()} roughness={0.9} /></mesh>
      <Surfaces />
      <Rail />
    </group>
  )
}
