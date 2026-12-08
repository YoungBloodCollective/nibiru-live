import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOUNDS, CAMP_POLY, VENUE_POLY } from '../data/layout'
import { OSM } from '../data/osm'
import type { XZ } from '../geo/geo'
import { extrudedPolys, pointInPoly, ribbons } from './geometry'

const ROAD_W: Record<string, number> = { tertiary: 9, unclassified: 7, residential: 6, living_street: 5, service: 4 }

const inBounds = ([x, z]: XZ, pad = 0) => x > BOUNDS.minX + pad && x < BOUNDS.maxX - pad && z > BOUNDS.minZ + pad && z < BOUNDS.maxZ - pad
const SAND = OSM.areas.filter(a => a.k === 'beach').map(a => a.p)
const blocked = (p: XZ) => pointInPoly(p, VENUE_POLY) || pointInPoly(p, CAMP_POLY) || pointInPoly(p, OSM.sea) || SAND.some(s => pointInPoly(p, s))

function centroid(p: XZ[]): XZ {
  return [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length]
}

export function Town() {
  const geos = useMemo(() => {
    const houses = OSM.buildings.filter(b => b.p.every(q => inBounds(q, 4)) && !blocked(centroid(b.p))).map(b => ({ p: b.p, h: Math.max(5, b.h * 1.1) }))
    const roads = OSM.roads
      .filter(r => ROAD_W[r.k])
      .map(r => ({ p: r.p.filter(q => inBounds(q, 2)), w: ROAD_W[r.k] }))
      .filter(r => r.p.length > 1 && !r.p.some(blocked))
    return { houses: extrudedPolys(houses, 0), roads: ribbons(roads, 0.18) }
  }, [])
  return (
    <group>
      <mesh geometry={geos.roads} receiveShadow><meshStandardMaterial color="#7752a6" emissive="#7752a6" emissiveIntensity={0.25} roughness={0.8} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={geos.houses} castShadow receiveShadow><meshStandardMaterial color="#3563d8" emissive="#14287a" emissiveIntensity={0.55} roughness={0.75} /></mesh>
    </group>
  )
}

function planetTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 0, 512)
  g.addColorStop(0, '#ff9fd0')
  g.addColorStop(0.5, '#f06bb0')
  g.addColorStop(1, '#c43f8c')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 1024, 512)
  let seed = 7
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 46; i++) {
    const x = r() * 1024
    const y = 40 + r() * 432
    const w = 40 + r() * 130
    const h = 18 + r() * 60
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((r() - 0.5) * 1.2)
    ctx.fillStyle = r() > 0.45 ? 'rgba(255, 210, 236, 0.55)' : 'rgba(176, 40, 120, 0.4)'
    ctx.beginPath()
    ctx.moveTo(-w / 2, 0)
    ctx.bezierCurveTo(-w / 3, -h, w / 3, -h * 0.6, w / 2, 0)
    ctx.bezierCurveTo(w / 4, h * 0.7, -w / 4, h * 0.5, -w / 2, 0)
    ctx.fill()
    ctx.restore()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = THREE.RepeatWrapping
  return t
}

function haloTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(128, 128, 60, 128, 128, 128)
  g.addColorStop(0, 'rgba(255, 140, 210, 0.55)')
  g.addColorStop(0.5, 'rgba(255, 110, 200, 0.18)')
  g.addColorStop(1, 'rgba(255, 110, 200, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

export function Planet({ position = [760, 300, 980] as [number, number, number], radius = 210 }) {
  const ref = useRef<THREE.Mesh>(null)
  const tex = useMemo(planetTexture, [])
  const halo = useMemo(haloTexture, [])
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.03 })
  return (
    <group position={position}>
      <mesh ref={ref} rotation={[0.25, 0, 0.18]}>
        <sphereGeometry args={[radius, 64, 48]} />
        <meshStandardMaterial map={tex} emissive="#ff4fa8" emissiveIntensity={0.35} emissiveMap={tex} roughness={0.85} fog={false} />
      </mesh>
      <sprite scale={[radius * 3.1, radius * 3.1, 1]}>
        <spriteMaterial map={halo} transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </sprite>
    </group>
  )
}
