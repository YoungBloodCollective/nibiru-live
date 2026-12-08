import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Static } from './Instanced'
import { B, beamBox, buildModel, cached, Co, Cy, NEON, trussParts, type Part, type V3 } from './kit'
import { InstancedPeople } from './People'

const PIPE = '#a8a2c0'
const SCRIM = '#0d0818'

export function scaffoldWall(width: number, height: number, z: number, depth = 2): Part[] {
  const P: Part[] = []
  const nx = Math.round(width / 3)
  const ny = Math.round(height / 2.5)
  const dx = width / nx
  const dy = height / ny
  for (const zz of [z, z - depth]) {
    for (let i = 0; i <= nx; i++) P.push(B(0.12, height, 0.12, PIPE, [-width / 2 + i * dx, height / 2, zz]))
    for (let j = 1; j <= ny; j++) P.push(B(width, 0.1, 0.1, PIPE, [0, j * dy, zz]))
  }
  for (let i = 0; i <= nx; i += 2) for (let j = 1; j <= ny; j += 2) P.push(B(0.08, 0.08, depth, PIPE, [-width / 2 + i * dx, j * dy, z - depth / 2]))
  for (let i = 0; i < nx; i += 3) {
    const x0 = -width / 2 + i * dx
    for (let j = 0; j < ny; j += 2) P.push(beamBox([x0, j * dy, z - depth], [x0 + dx, (j + 1) * dy, z - depth], 0.06, PIPE))
  }
  for (let j = 0; j < ny; j += 2) P.push(B(width, dy * 0.9, 0.05, SCRIM, [0, j * dy + dy / 2, z - depth - 0.1], { layer: 'glass' }))
  return P
}

function bannerTexture(sub: string) {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 320
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  const draw = () => {
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#0b0712'
    ctx.fillRect(0, 0, 1024, 320)
    ctx.fillStyle = '#c084fc'
    ctx.beginPath()
    ctx.arc(125, 130, 62, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#ff4d9d'
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.ellipse(125, 130, 100, 26, -0.35, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#ffffff'
    ctx.font = '400 150px Anton, Impact, "Arial Narrow", sans-serif'
    ctx.textBaseline = 'middle'
    ctx.fillText('GALAXIA', 250, 135, 730)
    ctx.fillStyle = '#ff6fbf'
    ctx.font = '700 46px Inter, system-ui, sans-serif'
    ctx.fillText(sub, 222, 262, 760)
    t.needsUpdate = true
  }
  draw()
  document.fonts?.load('150px Anton').then(draw).catch(() => {})
  return t
}

const banners = cached(sub => bannerTexture(sub))

export function Banner({ width, height, sub = 'NIBIRU · 15–17 IULIE 2027', position, rotation }: { width: number; height: number; sub?: string; position?: V3; rotation?: V3 }) {
  const tex = banners(sub)
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.55} roughness={0.9} />
    </mesh>
  )
}

const backstageModel = cached(() => {
  const P: Part[] = []
  const container = (x: number, z: number, rot: number, color: string) => {
    const r: V3 = [0, rot, 0]
    P.push(B(6, 2.6, 2.4, color, [x, 1.3, z], { r }))
    P.push(B(6.05, 0.15, 2.45, '#d9d4e6', [x, 2.65, z], { r }))
    P.push(B(0.9, 2, 0.05, '#3a3350', [x + Math.cos(rot) * 1.6, 1.05, z - Math.sin(rot) * 1.6 + 1.22], { r }))
    P.push(B(1.4, 0.7, 0.05, '#ffe7a8', [x - Math.cos(rot) * 1, 1.7, z + 1.22], { r, layer: 'glow', glow: 1.4 }))
  }
  container(-14, -20, 0, '#e8e6ef')
  container(-7, -20, 0, '#e8e6ef')
  container(0, -20, 0, '#2f6fd6')
  container(14, -22, 0.2, '#e8e6ef')
  const truck = (x: number, z: number, rot: number, color: string) => {
    const r: V3 = [0, rot, 0]
    const dx = Math.sin(rot)
    const dz = Math.cos(rot)
    P.push(B(2.5, 3.8, 13, color, [x, 2.3, z], { r }))
    P.push(B(2.5, 2.8, 2.6, '#22263a', [x + dx * 8, 1.9, z + dz * 8], { r }))
    P.push(B(2.2, 0.9, 0.05, '#9fd8ff', [x + dx * 9.3, 2.6, z + dz * 9.3], { r, layer: 'glow', glow: 0.6 }))
    for (const k of [-5, -3.5, 4, 8]) for (const s of [-1, 1]) P.push(Cy(0.5, 0.5, 0.4, 10, '#18151f', [x + dx * k + dz * s * 1.1, 0.5, z + dz * k - dx * s * 1.1], { r: [0, rot, Math.PI / 2] }))
  }
  truck(-22, -30, Math.PI / 2, '#f2f0f7')
  truck(-22, -36, Math.PI / 2, '#151320')
  P.push(B(4, 2.2, 2, '#ffcc22', [18, 1.1, -30]))
  P.push(B(4.1, 0.3, 2.1, '#2a2338', [18, 2.35, -30]))
  P.push(Cy(0.2, 0.2, 1.2, 8, '#2a2338', [19.4, 3, -30]))
  P.push(B(3, 0.08, 0.25, '#18151f', [16, 0.06, -27]))
  P.push(B(0.25, 0.08, 9, '#18151f', [14.6, 0.06, -22.5]))
  P.push(B(5, 0.25, 9, '#3a3350', [0, 1.2, -15.5], { r: [-0.25, 0, 0] }))
  for (let x = -16; x <= 16; x += 4) P.push(B(0.08, 1.1, 0.08, '#9a94b8', [x, 0.55, -26.5]))
  P.push(B(32, 0.9, 0.04, '#1b1033', [0, 0.65, -26.5]))
  return buildModel(P)
})

export function Backstage() {
  return <Static model={backstageModel('b')} color="#ffffff" />
}

const fohModel = cached(() => {
  const P: Part[] = []
  P.push(B(7, 0.3, 6, '#2a2338', [0, 0.15, 0]))
  for (const x of [-3.2, 3.2]) for (const z of [-2.7, 2.7]) P.push(B(0.15, 3.6, 0.15, PIPE, [x, 1.95, z]))
  P.push(Co(5.2, 1.6, 4, '#f2f0f7', [0, 4.55, 0], { r: [0, Math.PI / 4, 0] }))
  P.push(B(5.2, 1, 1.2, '#18151f', [0, 0.8, 0.6]))
  P.push(B(4.6, 0.05, 0.9, '#3a2a55', [0, 1.33, 0.6]))
  for (const x of [-1.6, 0, 1.6]) P.push(B(0.9, 0.55, 0.05, '#7ad8ff', [x, 1.65, 0.1], { r: [-0.3, 0, 0], layer: 'glow', glow: 1.2 }))
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2
    P.push(B(0.08, 1.1, 0.08, '#9a94b8', [Math.cos(a) * 5.4, 0.55, Math.sin(a) * 5.4]))
  }
  P.push(...trussParts(2.4, 0.4, PIPE, 'x', [0, 3.5, 2.7]))
  return buildModel(P)
})

export function FohTent(props: { position: V3 }) {
  return <group position={props.position}><Static model={fohModel('f')} color="#ffffff" /></group>
}

const delayModel = cached(() => {
  const P: Part[] = [...trussParts(13, 0.8, PIPE, 'y', [0, 6.5, 0]), B(2.2, 0.3, 2.2, '#2a2338', [0, 0.15, 0])]
  let y = 12.2
  for (let i = 0; i < 5; i++) {
    P.push(B(1.6, 0.6, 1.1, '#17121f', [0, y, 0.6], { r: [i * 0.05, 0, 0] }))
    y -= 0.62
  }
  P.push(B(1.3, 0.1, 1.3, '#ff3b4f', [0, 13.1, 0], { layer: 'glow', glow: 2 }))
  return buildModel(P)
})

export function DelayTower({ position, rotationY = 0 }: { position: V3; rotationY?: number }) {
  return <group position={position} rotation={[0, rotationY, 0]}><Static model={delayModel('d')} color="#ffffff" /></group>
}

export function Lasers({ origins, color = NEON.green, length = 90, spread = 0.9 }: { origins: V3[]; color?: string; length?: number; spread?: number }) {
  const refs = useRef<(THREE.Group | null)[]>([])
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.06, 0.06, length, 4, 1, true)
    g.translate(0, length / 2, 0)
    g.rotateX(Math.PI / 2)
    return g
  }, [length])
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(3), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), [color])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const on = Math.sin(t * 0.45) > -0.2
    refs.current.forEach((g, i) => {
      if (!g) return
      g.visible = on
      g.rotation.y = Math.sin(t * 0.9 + i) * 0.5
      g.rotation.x = -0.15 - (Math.sin(t * 1.3 + i * 0.7) * 0.5 + 0.5) * 0.25
    })
  })
  const fan = [-2, -1, 0, 1, 2]
  return (
    <>
      {origins.map((o, i) => (
        <group key={i} ref={el => { refs.current[i] = el }} position={o}>
          {fan.map(k => <mesh key={k} geometry={geo} material={mat} rotation={[0, (k * spread) / 4, 0]} />)}
        </group>
      ))}
    </>
  )
}

export function FlameJets({ positions }: { positions: V3[] }) {
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a2e').multiplyScalar(3), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime % 7.5
    refs.current.forEach((m, i) => {
      if (!m) return
      const k = t - i * 0.12
      const h = k > 0 && k < 0.9 ? Math.sin((k / 0.9) * Math.PI) : 0
      m.visible = h > 0.02
      m.scale.set(1, Math.max(0.01, h), 1)
    })
  })
  return (
    <>
      {positions.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, 0.25, 0]}><boxGeometry args={[0.6, 0.5, 0.6]} /><meshStandardMaterial color="#18151f" /></mesh>
          <mesh ref={el => { refs.current[i] = el }} material={mat} position={[0, 0.5, 0]}>
            <coneGeometry args={[0.7, 7, 8, 1, true]} />
          </mesh>
        </group>
      ))}
    </>
  )
}

export function Performers({ spots, colors }: { spots: V3[]; colors?: string[] }) {
  const items = useMemo(() => spots.map((p, i) => ({ position: p, rotationY: 0, color: colors?.[i % colors.length] ?? ['#ffffff', '#ff2fa8', '#16161c', '#ffe14b'][i % 4] })), [spots, colors])
  return <InstancedPeople items={items} near />
}

export function DjBooth({ position, rotationY = 0 }: { position: V3; rotationY?: number }) {
  const model = useMemo(() => djModel('dj'), [])
  return <group position={position} rotation={[0, rotationY, 0]}><Static model={model} color="#ffffff" /></group>
}

const djModel = cached(() =>
  buildModel([
    B(3.4, 1.1, 1.1, '#120a20', [0, 0.55, 0]),
    B(3.42, 0.08, 1.12, '#ffffff', [0, 0.9, 0.0], { layer: 'glowTint', glow: 0.3 }),
    B(3.3, 0.16, 0.05, '#ff2fa8', [0, 0.7, 0.56], { layer: 'glow', glow: 2.5 }),
    B(0.7, 0.05, 0.5, '#2c2534', [-0.9, 1.13, 0]),
    B(0.7, 0.05, 0.5, '#2c2534', [0.9, 1.13, 0]),
    B(0.8, 0.05, 0.45, '#2c2534', [0, 1.13, 0]),
    B(0.5, 0.32, 0.02, '#bfe6ff', [0, 1.3, -0.15], { r: [-0.35, 0, 0], layer: 'glow', glow: 1.2 }),
  ]),
)

export function useHazeTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,255,255,0.5)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
}

export function Haze({ positions, color = '#b48cff', size = 18 }: { positions: V3[]; color?: string; size?: number }) {
  const tex = useHazeTexture()
  const refs = useRef<(THREE.Sprite | null)[]>([])
  useFrame(({ clock }) => {
    refs.current.forEach((s, i) => {
      if (!s) return
      const k = 1 + Math.sin(clock.elapsedTime * 0.3 + i) * 0.12
      s.scale.set(size * k, size * 0.55 * k, 1)
    })
  })
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <>
      {positions.map((p, i) => (
        <sprite key={i} ref={el => { refs.current[i] = el }} position={p}>
          <spriteMaterial map={tex} color={color} transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      ))}
    </>
  )
}

const deckModel = cached(() => {
  const P: Part[] = [
    B(8, 1, 3.6, '#1a1030', [0, 0.5, 0.2]),
    B(8.04, 0.08, 0.08, '#ffffff', [0, 0.96, 2.02], { layer: 'glowTint', glow: 2 }),
    B(2.4, 0.08, 1.6, '#2a2338', [0, 0.5, 3.1], { r: [-0.5, 0, 0] }),
  ]
  for (const x of [-15, -9, -3, 3, 9, 15]) P.push(B(1.2, 0.45, 0.8, '#17121f', [x, 0.22, 5.6], { r: [0.35, 0, 0] }))
  for (const x of [-10, 10]) {
    P.push(B(2.2, 2.4, 1.8, '#17121f', [x, 1.2, -4]))
    P.push(Cy(0.6, 0.6, 0.05, 12, '#2a2338', [x, 1.3, -3.08], { r: [Math.PI / 2, 0, 0] }))
  }
  return buildModel(P)
})

export function StageDeck({ position, color }: { position: V3; color: string }) {
  return <group position={position}><Static model={deckModel('k')} color={color} /></group>
}
