import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { composeItem } from './Instanced'
import { hash, lazy, NEON_LIST, TIME, useTime, type V2, type V3 } from './kit'
import { useStore } from '../../state/store'

const SKIN = 0
const SHIRT = 1
const PANTS = 2
const HAIR = 3
const SHOE = 4
const LIGHT = 5
const EYE = 6

interface PieceOpts { p?: V3; r?: V3; s?: V3; wave?: boolean }

function piece(src: THREE.BufferGeometry, kind: number, o: PieceOpts = {}) {
  const g = src.index ? src.toNonIndexed() : src
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...(o.p ?? [0, 0, 0])),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r ?? [0, 0, 0]))),
    new THREE.Vector3(...(o.s ?? [1, 1, 1])),
  )
  g.applyMatrix4(m)
  const n = g.getAttribute('position').count
  g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(n).fill(kind), 1))
  g.setAttribute('aWave', new THREE.BufferAttribute(new Float32Array(n).fill(o.wave ? 1 : 0), 1))
  return g
}

function box(w: number, h: number, d: number) {
  const g = new THREE.BoxGeometry(w, h, d)
  const idx = g.index!.array
  g.setIndex([...idx.slice(0, 18), ...idx.slice(24)])
  return g
}

const quad = (w: number, h: number) => new THREE.PlaneGeometry(w, h)

type Hair = 'short' | 'long' | 'bun' | 'cap'
type Arms = 'down' | 'up' | 'phone' | 'hip'

function body(hair: Hair, arms: Arms, skirt = false) {
  const P: THREE.BufferGeometry[] = []
  for (const s of [-1, 1]) P.push(piece(box(0.12, 0.6, 0.14), PANTS, { p: [s * 0.085, 0.4, 0] }))
  P.push(piece(box(0.32, 0.1, 0.24), SHOE, { p: [0, 0.05, 0.03] }))
  if (skirt) P.push(piece(new THREE.CylinderGeometry(0.16, 0.26, 0.3, 6, 1, true), SHIRT, { p: [0, 0.62, 0], s: [1, 1, 0.8] }))
  P.push(piece(new THREE.CylinderGeometry(0.2, 0.16, 0.5, 6, 1, false).toNonIndexed(), SHIRT, { p: [0, 0.95, 0], s: [1, 1, 0.72] }))
  P.push(piece(new THREE.SphereGeometry(0.2, 7, 5), SKIN, { p: [0, 1.42, 0] }))
  for (const s of [-1, 1]) P.push(piece(quad(0.045, 0.07), EYE, { p: [s * 0.072, 1.44, 0.195] }))
  if (hair === 'cap') {
    P.push(piece(new THREE.SphereGeometry(0.214, 7, 2, 0, Math.PI * 2, 0, Math.PI * 0.5), SHIRT, { p: [0, 1.44, -0.01] }))
    P.push(piece(quad(0.24, 0.16), SHIRT, { p: [0, 1.47, 0.21], r: [-Math.PI / 2, 0, 0] }))
  } else {
    P.push(piece(new THREE.SphereGeometry(0.216, 7, 3, 0, Math.PI * 2, 0, Math.PI * 0.55), HAIR, { p: [0, 1.43, -0.02], r: [-0.42, 0, 0] }))
    if (hair === 'long') P.push(piece(box(0.36, 0.36, 0.1), HAIR, { p: [0, 1.3, -0.13], r: [0.1, 0, 0] }))
    if (hair === 'bun') P.push(piece(new THREE.SphereGeometry(0.09, 5, 3), HAIR, { p: [0, 1.66, -0.1] }))
  }
  for (const s of [-1, 1]) {
    const up = arms === 'up' || (arms === 'phone' && s === 1)
    if (up) {
      P.push(piece(box(0.085, 0.5, 0.09), SKIN, { p: [s * 0.31, 1.39, 0.02], r: [0, 0, -s * 0.28], wave: true }))
      if (arms === 'phone') P.push(piece(quad(0.07, 0.12), LIGHT, { p: [s * 0.39, 1.68, 0.07], r: [0, 0, -s * 0.28], wave: true }))
    } else if (arms === 'hip') {
      P.push(piece(box(0.085, 0.26, 0.09), SKIN, { p: [s * 0.32, 1.03, 0], r: [0, 0, s * 0.7] }))
      P.push(piece(box(0.085, 0.24, 0.09), SKIN, { p: [s * 0.32, 0.85, 0], r: [0, 0, -s * 0.5] }))
    } else {
      P.push(piece(box(0.09, 0.5, 0.1), SKIN, { p: [s * 0.265, 0.92, 0], r: [0, 0, s * 0.1] }))
    }
  }
  const g = mergeGeometries(P)!
  P.forEach(p => p.dispose())
  return g
}

const VARIANTS = lazy(() => [
  { w: 0.22, geo: body('short', 'down') },
  { w: 0.18, geo: body('long', 'up') },
  { w: 0.14, geo: body('cap', 'phone') },
  { w: 0.14, geo: body('bun', 'down', true) },
  { w: 0.12, geo: body('short', 'up') },
  { w: 0.1, geo: body('long', 'hip', true) },
  { w: 0.1, geo: body('cap', 'down') },
])

const VERT_HEAD = /* glsl */ `
uniform float uTime;
attribute float aPart;
attribute float aWave;
varying float vPart;
vec3 bpLin(vec3 c) { return pow(c, vec3(2.2)); }
float bpHash(float x) { return fract(sin(x) * 43758.5453); }
`

const COLOR = /* glsl */ `
  float pid = instanceMatrix[3].x * 0.73 + instanceMatrix[3].z * 1.31;
  float h1 = bpHash(pid * 12.9898);
  float h2 = bpHash(pid * 78.233);
  float h3 = bpHash(pid * 39.425);
  vec3 skin = h1 < 0.25 ? vec3(0.99, 0.84, 0.72) : h1 < 0.5 ? vec3(0.9, 0.68, 0.52) : h1 < 0.75 ? vec3(0.7, 0.48, 0.33) : vec3(0.45, 0.3, 0.2);
  vec3 hair = h2 < 0.3 ? vec3(0.1, 0.08, 0.07) : h2 < 0.52 ? vec3(0.38, 0.22, 0.12) : h2 < 0.68 ? vec3(0.98, 0.86, 0.5) : h2 < 0.8 ? vec3(1.0, 0.42, 0.75) : h2 < 0.9 ? vec3(0.35, 0.9, 1.0) : vec3(0.92, 0.92, 0.96);
  vec3 pants = h3 < 0.35 ? vec3(0.2, 0.27, 0.5) : h3 < 0.6 ? vec3(0.12, 0.12, 0.15) : h3 < 0.8 ? vec3(0.92, 0.9, 0.85) : vec3(0.8, 0.66, 0.45);
  vec3 shoe = h1 > 0.45 ? vec3(0.96) : vec3(0.15);
  vec3 shirt = vec3(1.0);
#ifdef USE_INSTANCING_COLOR
  shirt = instanceColor.rgb;
#endif
  vPart = aPart;
  vColor = vec4(1.0);
  vColor.rgb = aPart < 0.5 ? bpLin(skin) : aPart < 1.5 ? shirt : aPart < 2.5 ? bpLin(pants) : aPart < 3.5 ? bpLin(hair) : aPart < 4.5 ? bpLin(shoe) : aPart < 5.5 ? vec3(1.0, 0.96, 0.85) : vec3(0.02, 0.02, 0.04);
`

const MOVE = /* glsl */ `
#include <begin_vertex>
#ifdef USE_INSTANCING
  float ph = instanceMatrix[3].x * 0.73 + instanceMatrix[3].z * 1.31;
  float beat = uTime * 3.6 + ph;
  float jumper = step(0.45, fract(ph * 0.37));
  if (aWave > 0.5) {
    float side = sign(transformed.x);
    vec2 pivot = vec2(side * 0.24, 1.15);
    float a = -side * (0.5 + 0.5 * sin(beat)) * 0.4;
    vec2 q = transformed.xy - pivot;
    transformed.xy = pivot + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a));
  }
  transformed.x += sin(beat * 0.5) * 0.05 * transformed.y;
  transformed.y += jumper * abs(sin(beat)) * 0.2 + (1.0 - jumper) * abs(sin(beat)) * 0.04;
#endif
`

const peopleMat = lazy(() => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true })
  m.onBeforeCompile = shader => {
    shader.uniforms.uTime = TIME
    shader.vertexShader = VERT_HEAD + shader.vertexShader.replace('#include <color_vertex>', COLOR).replace('#include <begin_vertex>', MOVE)
    shader.fragmentShader = 'varying float vPart;\n' + shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
  totalEmissiveRadiance += vPart > 5.5 ? vec3(0.0) : vPart > 4.5 ? vColor.rgb * 3.0 : vPart > 0.5 && vPart < 1.5 ? vColor.rgb * 0.28 : vColor.rgb * 0.1;`,
    )
  }
  m.customProgramCacheKey = () => 'bp-people-v3'
  return m
})

export const OUTFITS = ['#ff2fa8', '#2ff3ff', '#7dff4f', '#ffe14b', '#ffffff', '#16161c', '#ff7a2e', '#b28bff', '#ff4f6d', '#3a6bff', '#2fd8a0', '#ffd0e8']

export interface PersonItem {
  position: V2 | V3
  rotationY?: number
  color?: THREE.ColorRepresentation
}

const CELL = 140

type Entry = { it: PersonItem; i: number }

function VariantMesh({ geo, items, cull }: { geo: THREE.BufferGeometry; items: Entry[]; cull: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const mat = new THREE.Matrix4()
    const c = new THREE.Color()
    items.forEach(({ it, i }, k) => {
      const s = 1.15 + hash(i, 51) * 0.22
      m.setMatrixAt(k, composeItem({ position: it.position, rotationY: it.rotationY ?? hash(i, 52) * Math.PI * 2, scale: s }, mat))
      m.setColorAt(k, c.set(it.color ?? NEON_LIST[i % 4]))
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    m.computeBoundingSphere()
    if (m.boundingSphere) m.boundingSphere.radius += 3
  }, [items])
  if (!items.length) return null
  return <instancedMesh key={items.length} ref={ref} args={[geo, peopleMat(), items.length]} frustumCulled={cull} />
}

const FAR_GEO = lazy(() => {
  const P = [
    piece(box(0.24, 0.62, 0.14), PANTS, { p: [0, 0.37, 0] }),
    piece(box(0.38, 0.52, 0.26), SHIRT, { p: [0, 0.94, 0] }),
    piece(box(0.34, 0.3, 0.32), SKIN, { p: [0, 1.38, 0] }),
    piece(box(0.37, 0.14, 0.35), HAIR, { p: [0, 1.58, -0.01] }),
  ]
  const g = mergeGeometries(P)!
  P.forEach(p => p.dispose())
  return g
})

export function InstancedPeople({ items, near: forceNear }: { items: PersonItem[]; near?: boolean }) {
  useTime()
  const lod = useStore(s => s.lod)
  const near = forceNear ?? lod >= 2
  const variants = VARIANTS()
  const all = useMemo(() => items.map((it, i) => ({ it, i })), [items])
  const cells = useMemo(() => {
    const total = variants.reduce((a, v) => a + v.w, 0)
    const map = new Map<string, Entry[][]>()
    all.forEach(e => {
      let r = hash(e.i, 53) * total
      let k = 0
      while (k < variants.length - 1 && r > variants[k].w) { r -= variants[k].w; k++ }
      const key = `${Math.floor(e.it.position[0] / CELL)}:${Math.floor((e.it.position.length === 3 ? e.it.position[2] : e.it.position[1]) / CELL)}`
      if (!map.has(key)) map.set(key, variants.map(() => []))
      map.get(key)![k].push(e)
    })
    return [...map.entries()]
  }, [all, variants])
  return (
    <>
      <group visible={!near}><VariantMesh geo={FAR_GEO()} items={all} cull={false} /></group>
      <group visible={near}>
        {cells.map(([key, groups]) => groups.map((g, k) => <VariantMesh key={`${key}-${k}`} geo={variants[k].geo} items={g} cull />))}
      </group>
    </>
  )
}
