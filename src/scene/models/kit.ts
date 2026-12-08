import * as THREE from 'three'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type V2 = [number, number]
export type V3 = [number, number, number]
export type Layer = 'tint' | 'fixed' | 'glow' | 'glowTint' | 'glass'
export type ModelGeo = Partial<Record<Layer, THREE.BufferGeometry>>
export type GroupProps = Omit<ThreeElements['group'], 'children'>

export interface Part { geo: THREE.BufferGeometry; layer: Layer }
export interface PartOpts { r?: V3; s?: V3; layer?: Layer; glow?: number }

export const NEON = { pink: '#ff2fa8', cyan: '#2ff3ff', green: '#7dff4f', yellow: '#ffe14b' } as const
export const NEON_LIST: string[] = [NEON.pink, NEON.cyan, NEON.green, NEON.yellow]
export const GLOW = 2.6

const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _p = new THREE.Vector3()
const _s = new THREE.Vector3()
const _c = new THREE.Color()

export function part(src: THREE.BufferGeometry, color: THREE.ColorRepresentation, p: V3 = [0, 0, 0], o: PartOpts = {}): Part {
  const g = src.index ? src.toNonIndexed() : src
  if (g !== src) src.dispose()
  if (g.getAttribute('uv')) g.deleteAttribute('uv')
  g.clearGroups()
  const r = o.r ?? [0, 0, 0]
  const s = o.s ?? [1, 1, 1]
  _e.set(r[0], r[1], r[2])
  _q.setFromEuler(_e)
  _m.compose(_p.set(p[0], p[1], p[2]), _q, _s.set(s[0], s[1], s[2]))
  g.applyMatrix4(_m)
  const layer = o.layer ?? 'fixed'
  _c.set(color)
  if (layer === 'glow' || layer === 'glowTint') _c.multiplyScalar(o.glow ?? GLOW)
  const n = g.getAttribute('position').count
  const arr = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    arr[i * 3] = _c.r
    arr[i * 3 + 1] = _c.g
    arr[i * 3 + 2] = _c.b
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3))
  return { geo: g, layer }
}

export function place(parts: Part[], p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]): Part[] {
  _e.set(r[0], r[1], r[2])
  _q.setFromEuler(_e)
  _m.compose(_p.set(p[0], p[1], p[2]), _q, _s.set(s[0], s[1], s[2]))
  for (const x of parts) x.geo.applyMatrix4(_m)
  return parts
}

export const B = (w: number, h: number, d: number, c: THREE.ColorRepresentation, p?: V3, o?: PartOpts) => part(new THREE.BoxGeometry(w, h, d), c, p, o)
export const Cy = (rt: number, rb: number, h: number, seg: number, c: THREE.ColorRepresentation, p?: V3, o?: PartOpts) => part(new THREE.CylinderGeometry(rt, rb, h, seg), c, p, o)
export const Co = (r: number, h: number, seg: number, c: THREE.ColorRepresentation, p?: V3, o?: PartOpts) => part(new THREE.ConeGeometry(r, h, seg), c, p, o)
export const Sp = (r: number, ws: number, hs: number, c: THREE.ColorRepresentation, p?: V3, o?: PartOpts) => part(new THREE.SphereGeometry(r, ws, hs), c, p, o)
export const Ic = (r: number, c: THREE.ColorRepresentation, p?: V3, o?: PartOpts) => part(new THREE.IcosahedronGeometry(r, 0), c, p, o)
export const Tor = (r: number, tube: number, rs: number, ts: number, arc: number, c: THREE.ColorRepresentation, p?: V3, o?: PartOpts) => part(new THREE.TorusGeometry(r, tube, rs, ts, arc), c, p, o)

export function beamBox(a: V3, b: V3, t: number, c: THREE.ColorRepresentation, o: PartOpts = {}): Part {
  const va = new THREE.Vector3(...a)
  const vb = new THREE.Vector3(...b)
  const len = va.distanceTo(vb)
  const g = new THREE.BoxGeometry(t, len, t)
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize())
  const e = new THREE.Euler().setFromQuaternion(q)
  const mid = va.add(vb).multiplyScalar(0.5)
  return part(g, c, [mid.x, mid.y, mid.z], { ...o, r: [e.x, e.y, e.z] })
}

export function trussParts(len: number, size: number, c: THREE.ColorRepresentation, axis: 'x' | 'y' | 'z', at: V3, faces: 'side' | 'all' = 'side'): Part[] {
  const t = Math.max(0.06, size * 0.09)
  const h = size / 2
  const out: Part[] = []
  for (const y of [-h, h]) for (const z of [-h, h]) out.push(B(len, t, t, c, [0, y, z]))
  const n = Math.max(1, Math.round(len / (size * 1.6)))
  const seg = len / n
  for (let i = 0; i < n; i++) {
    const x0 = -len / 2 + i * seg
    const x1 = x0 + seg
    const flip = i % 2 === 0
    for (const z of [-h, h]) out.push(beamBox([x0, flip ? -h : h, z], [x1, flip ? h : -h, z], t * 0.6, c))
    if (faces === 'all') for (const y of [-h, h]) out.push(beamBox([x0, y, flip ? -h : h], [x1, y, flip ? h : -h], t * 0.6, c))
  }
  const r: V3 = axis === 'x' ? [0, 0, 0] : axis === 'y' ? [0, 0, Math.PI / 2] : [0, Math.PI / 2, 0]
  return place(out, at, r)
}

export function buildModel(parts: (Part | Part[] | null | false | undefined)[]): ModelGeo {
  const by: Partial<Record<Layer, THREE.BufferGeometry[]>> = {}
  for (const p of parts.flat()) if (p) (by[p.layer] ??= []).push(p.geo)
  const out: ModelGeo = {}
  for (const k of Object.keys(by) as Layer[]) {
    const list = by[k]!
    const merged = mergeGeometries(list, false)
    for (const g of list) g.dispose()
    merged.computeBoundingSphere()
    out[k] = merged
  }
  return out
}

export function lazy<T>(f: () => T): () => T {
  let v: { x: T } | null = null
  return () => (v ??= { x: f() }).x
}

export function cached<T>(f: (key: string) => T): (key: string) => T {
  const m = new Map<string, T>()
  return key => {
    let v = m.get(key)
    if (v === undefined) {
      v = f(key)
      m.set(key, v)
    }
    return v
  }
}

export function hash(i: number, salt = 0) {
  let x = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(salt + 1, 0xc2b2ae35)
  x ^= x >>> 13
  x = Math.imul(x, 0x27d4eb2d)
  x ^= x >>> 15
  return (x >>> 0) / 4294967296
}

const std = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.06, flatShading: true })
const glow = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
const glass = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.32, roughness: 0.08, metalness: 0.3, depthWrite: false })

export const MATS: Record<Layer, THREE.Material> = { tint: std, fixed: std, glow, glowTint: glow, glass }

export const TIME = { value: 0 }
export function useTime() {
  useFrame(({ clock }) => {
    TIME.value = clock.elapsedTime
  })
}

const LED_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const LED_FRAG = /* glsl */ `
uniform float uTime;
uniform float uSeed;
uniform float uIntensity;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform vec2 uRes;
varying vec2 vUv;
float h1(float n) { return fract(sin(n * 127.1 + uSeed * 31.7) * 43758.5453); }
void main() {
  vec2 uv = vUv;
  float t = uTime + uSeed * 7.0;
  float g = 0.5 + 0.5 * sin((uv.x * 1.6 + uv.y * 0.9 - t * 0.35) * 3.14159);
  vec3 base = mix(uA, uB, g);
  float cols = floor(uRes.x / 6.0) + 8.0;
  float id = floor(uv.x * cols);
  float lvl = 0.18 + 0.72 * abs(sin(t * 2.1 + id * 1.7 + h1(id) * 6.0) * sin(t * 0.9 + id * 0.37));
  float bars = step(uv.y, lvl) * step(0.18, fract(uv.x * cols));
  float peak = step(abs(uv.y - lvl - 0.03), 0.012) * step(0.18, fract(uv.x * cols));
  vec2 c = uv - 0.5;
  c.x *= uRes.x / max(uRes.y, 0.001);
  float r = length(c);
  float rings = smoothstep(0.35, 0.5, 0.5 + 0.5 * sin(r * 26.0 - t * 5.0));
  float stripes = smoothstep(0.4, 0.6, 0.5 + 0.5 * sin((uv.x + uv.y) * 14.0 - t * 2.6));
  float phase = mod(t / 7.0, 3.0);
  float wBars = smoothstep(0.0, 0.25, phase) * (1.0 - smoothstep(0.85, 1.1, phase));
  float wRings = smoothstep(0.85, 1.1, phase) * (1.0 - smoothstep(1.85, 2.1, phase));
  float wStr = 1.0 - wBars - wRings;
  vec3 col = base * 0.28;
  col += uC * (bars * 0.75 + peak * 1.3) * wBars;
  col += mix(uA, uC, rings) * rings * 0.85 * wRings;
  col += mix(uB, uC, stripes) * stripes * 0.75 * clamp(wStr, 0.0, 1.0);
  vec2 px = fract(uv * uRes);
  float grid = smoothstep(0.0, 0.2, px.x) * smoothstep(0.0, 0.2, px.y);
  float aa = clamp(1.0 - max(fwidth(uv.x * uRes.x), fwidth(uv.y * uRes.y)) * 1.2, 0.0, 1.0);
  col *= mix(1.0, 0.55 + 0.45 * grid, aa);
  float edge = smoothstep(0.0, 0.02, uv.x) * smoothstep(0.0, 0.02, 1.0 - uv.x) * smoothstep(0.0, 0.03, uv.y) * smoothstep(0.0, 0.03, 1.0 - uv.y);
  gl_FragColor = vec4(col * uIntensity * (0.75 + 0.25 * edge), 1.0);
  #include <colorspace_fragment>
}`

const ledCache = cached(key => {
  const [a, b, c, seed, intensity, rx, ry] = key.split('|')
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: TIME,
      uSeed: { value: Number(seed) },
      uIntensity: { value: Number(intensity) },
      uA: { value: new THREE.Color(a) },
      uB: { value: new THREE.Color(b) },
      uC: { value: new THREE.Color(c) },
      uRes: { value: new THREE.Vector2(Number(rx), Number(ry)) },
    },
    vertexShader: LED_VERT,
    fragmentShader: LED_FRAG,
    toneMapped: false,
  })
})

export function ledMaterial(a: string, b: string, c: string, seed = 0, intensity = 2.2, res: V2 = [96, 48]) {
  return ledCache([a, b, c, seed, intensity, res[0], res[1]].join('|'))
}

const BEAM_VERT = /* glsl */ `
varying float vV;
varying float vF;
void main() {
  vV = uv.y;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normal);
  vF = abs(dot(n, normalize(-mv.xyz)));
  gl_Position = projectionMatrix * mv;
}`

const BEAM_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying float vV;
varying float vF;
void main() {
  float a = pow(vV, 2.2) * pow(vF, 1.6) * uOpacity;
  gl_FragColor = vec4(uColor, a);
  #include <colorspace_fragment>
}`

const beamCache = cached(key => {
  const [color, opacity] = key.split('|')
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color).multiplyScalar(1.6) }, uOpacity: { value: Number(opacity) } },
    vertexShader: BEAM_VERT,
    fragmentShader: BEAM_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
  })
})

export function beamMaterial(color: string, opacity = 0.55) {
  return beamCache(`${color}|${opacity}`)
}

export const beamGeometry = lazy(() => {
  const g = new THREE.ConeGeometry(1, 1, 20, 1, true)
  g.translate(0, -0.5, 0)
  g.rotateX(Math.PI)
  return g
})

const GLOW_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vTint;
void main() {
  vUv = uv;
  vTint = vec3(1.0);
  vec4 p = vec4(position, 1.0);
  #ifdef USE_INSTANCING
  p = instanceMatrix * p;
  #endif
  #ifdef USE_INSTANCING_COLOR
  vTint = instanceColor;
  #endif
  gl_Position = projectionMatrix * modelViewMatrix * p;
}`

const GLOW_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;
varying vec3 vTint;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.0) * uOpacity;
  gl_FragColor = vec4(uColor * vTint, a);
  #include <colorspace_fragment>
}`

const glowCache = cached(key => {
  const [color, opacity] = key.split('|')
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: Number(opacity) } },
    vertexShader: GLOW_VERT,
    fragmentShader: GLOW_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
  })
})

export function glowMaterial(color: string, opacity = 0.5) {
  return glowCache(`${color}|${opacity}`)
}

export const glowPlaneFlat = lazy(() => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2))
export const glowPlaneUpright = lazy(() => new THREE.PlaneGeometry(1, 1))
