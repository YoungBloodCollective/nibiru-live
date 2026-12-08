import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Beam, Glow, Static } from './Instanced'
import { Backstage, Banner, StageDeck, DelayTower, DjBooth, FlameJets, FohTent, Haze, Lasers, Performers, scaffoldWall } from './StageDressing'
import { B, buildModel, cached, Cy, ledMaterial, NEON, NEON_LIST, part, Sp, Tor, trussParts, useTime, type GroupProps, type Part } from './kit'

const TRUSS = '#cfc8ea'
const DARK = '#140a26'
const DECK = '#2a1452'
const SPEAKER = '#17121f'

function curvedRoof(width: number, depth: number, rise: number, y: number, z: number, color: string, segs = 6): Part[] {
  const half = depth / 2
  const R = (half * half + rise * rise) / (2 * rise)
  const a = Math.asin(half / R)
  const out: Part[] = []
  for (let i = 0; i < segs; i++) {
    const th = -a + ((i + 0.5) * 2 * a) / segs
    const chord = 2 * R * Math.sin(a / segs) + 0.08
    out.push(B(width, 0.35, chord, color, [0, y - R + R * Math.cos(th), z + R * Math.sin(th)], { r: [th, 0, 0] }))
  }
  return out
}

function lineArray(x: number, z: number, top: number, n = 8): Part[] {
  const out: Part[] = [B(2.6, 0.2, 2, TRUSS, [x, top + 0.2, z])]
  let y = top - 0.5
  let zz = z
  for (let i = 0; i < n; i++) {
    const tilt = i * i * 0.012
    out.push(B(2.2, 0.85, 1.5, SPEAKER, [x, y, zz], { r: [tilt, 0, 0] }))
    out.push(B(1.9, 0.5, 0.04, '#2a2338', [x, y, zz + 0.76], { r: [tilt, 0, 0] }))
    y -= 0.86 * Math.cos(tilt)
    zz += 0.86 * Math.sin(tilt) * 0.6
  }
  return out
}

const mainStageModel = cached(() => {
  const P: Part[] = []
  P.push(B(52, 2.4, 18, DECK, [0, 1.2, -2]))
  P.push(B(51.6, 0.1, 17.6, DARK, [0, 2.45, -2]))
  P.push(B(10, 2.4, 3, DECK, [0, 1.2, 8.5]))
  P.push(B(9.6, 0.1, 2.8, DARK, [0, 2.45, 8.5]))
  P.push(B(52, 0.22, 0.08, '#ffffff', [0, 2.2, 7.04], { layer: 'glowTint' }))
  P.push(B(10, 0.22, 0.08, '#ffffff', [0, 2.2, 10.04], { layer: 'glowTint' }))
  for (const s of [-1, 1]) {
    P.push(B(7, 2.4, 10, '#1d0f3a', [s * 29.5, 1.2, -6]))
    P.push(B(0.08, 0.22, 10, '#ffffff', [s * 33.04, 2.2, -6], { layer: 'glowTint' }))
    P.push(B(7, 0.22, 0.08, '#ffffff', [s * 29.5, 2.2, -0.96], { layer: 'glowTint' }))
    P.push(...trussParts(13, 0.8, TRUSS, 'y', [s * 29.5, 8.9, -7.4]))
    P.push(B(7.6, 11.6, 0.5, '#0b0614', [s * 29.5, 14.5, -6.9], { r: [0, -s * 0.18, 0] }))
  }
  P.push(...scaffoldWall(54, 28, -11.6, 2))
  P.push(B(54, 2.4, 0.4, '#120822', [0, 1.2, -11.2]))
  P.push(B(31.2, 16.2, 0.4, '#0b0614', [0, 15.5, -10.75]))
  for (const x of [-15.9, 15.9]) P.push(B(0.25, 16.4, 0.12, '#ffffff', [x, 15.5, -10.5], { layer: 'glowTint' }))
  for (const x of [-26.5, 26.5]) for (const z of [-10.5, 6]) P.push(...trussParts(28.6, 1.2, TRUSS, 'y', [x, 14.3, z]))
  for (const z of [-10.5, -2.25, 6]) P.push(...trussParts(54.2, 1.2, TRUSS, 'x', [0, 28.6, z], 'all'))
  for (const x of [-26.5, -13, 0, 13, 26.5]) P.push(...trussParts(16.5, 1.0, TRUSS, 'z', [x, 28.6, -2.25]))
  P.push(...curvedRoof(57, 19, 2.6, 31.9, -2.25, '#231842'))
  for (let i = 0; i <= 6; i++) {
    const zz = -2.25 - 9.5 + (i * 19) / 6
    const off = zz + 2.25
    P.push(B(57.4, 0.14, 0.16, '#5a5478', [0, 31.9 - (2.6 * off * off) / 90 + 0.22, zz]))
  }
  P.push(B(57, 0.25, 0.1, '#ffffff', [0, 29.55, 7.3], { layer: 'glowTint' }))
  for (const s of [-1, 1]) P.push(...lineArray(s * 22, 5.2, 27.8))
  for (const x of [-20, -16.5, 16.5, 20]) {
    P.push(B(3, 2, 2.2, SPEAKER, [x, 1, 9.2]))
    P.push(Cy(0.7, 0.7, 0.05, 12, '#2a2338', [x, 1, 10.32], { r: [Math.PI / 2, 0, 0] }))
  }
  for (let i = 0; i < 6; i++) {
    const x = -20 + i * 8
    P.push(Cy(0.45, 0.55, 0.9, 8, '#221b30', [x, 27.4, 6]))
    P.push(Cy(0.36, 0.36, 0.1, 8, '#ffffff', [x, 26.9, 6], { layer: 'glow', glow: 3 }))
  }
  for (let i = 0; i < 12; i++) {
    const x = -24 + i * (48 / 11)
    P.push(Cy(0.3, 0.3, 0.6, 8, '#221b30', [x, 27.6, -10.5]))
    P.push(B(0.42, 0.06, 0.42, NEON_LIST[i % 4], [x, 27.25, -10.5], { layer: 'glow', glow: 3 }))
  }
  for (let x = -24; x <= 24.01; x += 2) {
    P.push(B(0.1, 1.15, 0.1, '#9a94b8', [x, 0.58, 12.6]))
    P.push(B(0.08, 0.6, 1.2, '#9a94b8', [x, 0.3, 12.0], { r: [0.45, 0, 0] }))
  }
  P.push(B(48.1, 0.1, 0.1, '#bdb7d8', [0, 1.15, 12.6]))
  P.push(B(48, 0.85, 0.04, '#5b5478', [0, 0.6, 12.6]))
  P.push(B(48, 0.08, 1.3, '#5b5478', [0, 0.04, 12.0]))
  return buildModel(P)
})

const BEAM_X = [-20, -12, -4, 4, 12, 20]

export interface MainStageProps extends GroupProps {
  color?: string
  screenColors?: [string, string, string]
  beams?: boolean
  beamColors?: string[]
  light?: boolean
}

export function MainStage({ color = NEON.pink, screenColors = [NEON.pink, '#6a2cff', NEON.cyan], beams = true, beamColors = NEON_LIST, light = false, ...g }: MainStageProps) {
  useTime()
  const beamRefs = useRef<(THREE.Group | null)[]>([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    beamRefs.current.forEach((b, i) => {
      if (!b) return
      b.rotation.x = 0.38 + Math.sin(t * 0.7 + i * 0.8) * 0.32
      b.rotation.z = Math.sin(t * 0.55 + i * 1.1) * 0.55 + (i - 2.5) * 0.08
    })
  })
  const [a, b2, c] = screenColors
  const screen = ledMaterial(a, b2, c, 0, 2.2, [120, 60])
  const side = ledMaterial(c, a, b2, 1.3, 2.0, [32, 48])
  return (
    <group {...g}>
      <Static model={mainStageModel('main')} color={color} />
      <mesh position={[0, 15.5, -10.5]} material={screen}>
        <planeGeometry args={[30, 15]} />
      </mesh>
      {[-1, 1].map(s => (
        <mesh key={s} position={[s * 29.5 + -s * 0.05, 14.5, -6.62]} rotation={[0, -s * 0.18, 0]} material={side}>
          <planeGeometry args={[7, 11]} />
        </mesh>
      ))}
      {beams &&
        BEAM_X.map((x, i) => (
          <Beam key={i} ref={el => { beamRefs.current[i] = el }} position={[x, 26.9, 6]} color={beamColors[i % beamColors.length]} length={70} radius={4.2} opacity={0.5} />
        ))}
      <Banner width={30} height={9.4} position={[0, 19, -13.75]} rotation={[0, Math.PI, 0]} />
      <Banner width={28} height={8.8} position={[0, 32.35, -2.25]} rotation={[-Math.PI / 2, 0, 0]} />
      {[-1, 1].map(s => <Banner key={s} width={15} height={4.7} sub="MAIN STAGE" position={[s * 27.3, 22, -2.2]} rotation={[0, (s * Math.PI) / 2, 0]} />)}
      <Backstage />
      <StageDeck position={[0, 2.5, 0]} color={color} />
      <DjBooth position={[0, 3.5, 0.5]} />
      {[[-7, 3.5], [6, 4.2], [11, 2]].map(([x, z]) => <Glow key={x} color="#ffe6f4" size={[5, 5]} opacity={0.35} position={[x, 2.56, z]} />)}
      <Performers spots={[[0, 3.5, -0.3], [-7, 2.5, 3.5], [6, 2.5, 4.2], [11, 2.5, 2]]} />
      <FlameJets positions={[[-22, 2.5, 6.3], [-12, 2.5, 6.3], [12, 2.5, 6.3], [22, 2.5, 6.3]]} />
      <Lasers origins={[[-17, 27.6, 6.4], [17, 27.6, 6.4]]} length={60} />
      <Haze positions={[[-14, 6, 7], [14, 6, 7], [0, 9, 3]]} />
      <FohTent position={[0, 0, 40]} />
      {[-1, 1].map(s => <DelayTower key={s} position={[s * 26, 0, 64]} />)}
      <Glow color={color} size={[70, 26]} opacity={0.35} position={[0, 0.08, 6]} />
      <Glow color="#7a3cff" size={[50, 18]} opacity={0.3} position={[0, 2.55, -2]} />
      <Glow color="#b36bff" size={[56, 10]} opacity={0.12} upright position={[0, 5.5, 4]} />
      <Glow color={color} size={[44, 7]} opacity={0.1} upright position={[0, 3.6, 10.5]} />
      {light && <pointLight position={[0, 14, 16]} color={color} intensity={5000} distance={150} decay={2} />}
    </group>
  )
}

const essenceModel = cached(() => {
  const P: Part[] = []
  P.push(B(26, 1.8, 13, DECK, [0, 0.9, -1]))
  P.push(B(25.6, 0.1, 12.6, DARK, [0, 1.85, -1]))
  P.push(B(26, 0.2, 0.08, '#ffffff', [0, 1.6, 5.54], { layer: 'glowTint' }))
  const R = 13
  for (const z of [4.2, -6.2]) {
    for (const [r, dz] of [[R - 0.5, -0.5], [R - 0.5, 0.5], [R + 0.5, -0.5], [R + 0.5, 0.5]] as const) {
      P.push(Tor(r, 0.09, 4, 28, Math.PI, TRUSS, [0, 1.8, z + dz]))
    }
    for (let i = 0; i <= 18; i++) {
      const a = (i / 18) * Math.PI
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      P.push(B(1.05, 0.08, 0.08, TRUSS, [ca * R, 1.8 + sa * R, z - 0.5], { r: [0, 0, a] }))
      P.push(B(1.05, 0.08, 0.08, TRUSS, [ca * R, 1.8 + sa * R, z + 0.5], { r: [0, 0, a] }))
      P.push(B(0.08, 0.08, 1.05, TRUSS, [ca * (R + (i % 2 ? 0.5 : -0.5)), 1.8 + sa * (R + (i % 2 ? 0.5 : -0.5)), z]))
    }
  }
  P.push(Tor(R - 0.75, 0.12, 4, 40, Math.PI, '#ffffff', [0, 1.8, 4.75], { layer: 'glowTint' }))
  const segs = 9
  for (let i = 0; i < segs; i++) {
    const a = ((i + 0.5) / segs) * Math.PI
    const chord = 2 * (R + 0.7) * Math.sin(Math.PI / segs / 2) + 0.1
    P.push(B(chord, 0.3, 11, '#1b1033', [Math.cos(a) * (R + 0.7), 1.8 + Math.sin(a) * (R + 0.7), -1], { r: [0, 0, a - Math.PI / 2] }))
  }
  const half = new THREE.Shape()
  half.absarc(0, 0, R - 0.6, 0, Math.PI, false)
  half.lineTo(R - 0.6, 0)
  P.push(part(new THREE.ExtrudeGeometry(half, { depth: 0.4, bevelEnabled: false, curveSegments: 20 }), '#120822', [0, 1.8, -6.6]))
  P.push(Cy(5.2, 5.2, 0.3, 32, '#0b0614', [0, 8.2, -6.05], { r: [Math.PI / 2, 0, 0] }))
  for (const s of [-1, 1]) {
    P.push(B(2.2, 3.2, 1.8, SPEAKER, [s * 10.6, 3.4, 3.2]))
    P.push(Cy(0.6, 0.6, 0.05, 10, '#2a2338', [s * 10.6, 3.2, 4.12], { r: [Math.PI / 2, 0, 0] }))
    P.push(B(1.6, 1.4, 1.2, SPEAKER, [s * 8.5, 0.7, 6.8]))
  }
  for (const a of [Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75]) {
    const x = Math.cos(a) * (R - 0.9)
    const y = 1.8 + Math.sin(a) * (R - 0.9) - 0.6
    P.push(Cy(0.4, 0.5, 0.8, 8, '#221b30', [x, y, 4.2]))
    P.push(Cy(0.32, 0.32, 0.08, 8, '#ffffff', [x, y - 0.44, 4.2], { layer: 'glow', glow: 3 }))
  }
  for (let x = -12; x <= 12.01; x += 2) P.push(B(0.1, 1.1, 0.1, '#9a94b8', [x, 0.55, 8.6]))
  P.push(B(24.1, 0.1, 0.1, '#bdb7d8', [0, 1.1, 8.6]))
  P.push(B(24, 0.8, 0.04, '#5b5478', [0, 0.6, 8.6]))
  return buildModel(P)
})

export interface EssenceStageProps extends GroupProps {
  color?: string
  screenColors?: [string, string, string]
  beams?: boolean
}

export function EssenceStage({ color = NEON.cyan, screenColors = [NEON.cyan, '#3a1fff', NEON.green], beams = true, ...g }: EssenceStageProps) {
  useTime()
  const refs = useRef<(THREE.Group | null)[]>([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    refs.current.forEach((b, i) => {
      if (!b) return
      b.rotation.x = 0.35 + Math.sin(t * 0.8 + i) * 0.3
      b.rotation.z = (i - 1) * 0.35 + Math.sin(t * 0.6 + i * 2) * 0.4
    })
  })
  const [a, b2, c] = screenColors
  const ring = ledMaterial(a, c, b2, 2.1, 2.4, [80, 6])
  const disc = ledMaterial(b2, a, c, 3.7, 2.0, [48, 48])
  return (
    <group {...g}>
      <Static model={essenceModel('essence')} color={color} />
      <mesh position={[0, 8.2, -5.75]} material={ring}>
        <torusGeometry args={[5.6, 0.45, 6, 56]} />
      </mesh>
      <mesh position={[0, 8.2, -5.88]} material={disc}>
        <circleGeometry args={[4.6, 40]} />
      </mesh>
      {beams &&
        [0.25, 0.5, 0.75].map((f, i) => (
          <Beam key={i} ref={el => { refs.current[i] = el }} position={[Math.cos(Math.PI * f) * 12.1, 1.8 + Math.sin(Math.PI * f) * 12.1 - 1.05, 4.2]} color={[color, NEON.pink, NEON.green][i]} length={50} radius={3.4} opacity={0.5} />
        ))}
      <DjBooth position={[0, 1.85, -0.5]} />
      <Performers spots={[[0, 1.85, -1.3], [-5, 1.85, 2], [5, 1.85, 2.4]]} colors={['#16161c', '#2ff3ff', '#ffffff']} />
      <Lasers origins={[[0, 14.4, 4.4]]} color={NEON.cyan} length={70} spread={1.3} />
      <Haze positions={[[0, 5, 5]]} color="#7ad8ff" size={22} />
      <Glow color={color} size={[36, 16]} opacity={0.35} position={[0, 0.08, 5]} />
      <Glow color="#5a3cff" size={[24, 10]} opacity={0.28} position={[0, 1.95, -1]} />
      <Glow color="#7a5cff" size={[26, 6]} opacity={0.1} upright position={[0, 4, 3]} />
    </group>
  )
}

const tramModel = cached(() => {
  const P: Part[] = []
  for (const x of [-4.6, 4.6]) {
    P.push(B(2.8, 0.55, 2.1, '#1d1726', [x, 0.62, 0]))
    for (const dx of [-0.85, 0.85]) for (const z of [-1.08, 1.08]) P.push(Cy(0.42, 0.42, 0.18, 10, '#2c2534', [x + dx, 0.42, z], { r: [Math.PI / 2, 0, 0] }))
  }
  P.push(B(14, 1.3, 2.7, '#ffffff', [0, 1.55, 0], { layer: 'tint' }))
  P.push(B(14.04, 0.16, 2.74, '#fff1cf', [0, 2.27, 0]))
  P.push(B(13.4, 0.95, 2.7, '#ffbf6b', [0, 2.82, 0], { layer: 'glow', glow: 1.5 }))
  for (let i = 0; i <= 10; i++) P.push(B(0.22, 1.0, 2.76, '#ffffff', [-6.6 + i * 1.32, 2.82, 0], { layer: 'tint' }))
  P.push(B(14, 0.42, 2.7, '#ffffff', [0, 3.51, 0], { layer: 'tint' }))
  P.push(B(14.3, 0.18, 2.95, '#e9e0cc', [0, 3.8, 0]))
  P.push(B(13.6, 0.08, 2.7, '#4a3324', [0, 3.92, 0]))
  for (const s of [-1, 1]) {
    P.push(Cy(1.35, 1.35, 1.3, 12, '#ffffff', [s * 7, 1.55, 0], { s: [0.6, 1, 1], layer: 'tint' }))
    P.push(Cy(1.33, 1.33, 0.95, 12, '#ffbf6b', [s * 7, 2.82, 0], { s: [0.6, 1, 1], layer: 'glow', glow: 1.5 }))
    P.push(Cy(1.35, 1.35, 0.42, 12, '#ffffff', [s * 7, 3.51, 0], { s: [0.6, 1, 1], layer: 'tint' }))
    P.push(Cy(1.45, 1.45, 0.18, 12, '#e9e0cc', [s * 7, 3.8, 0], { s: [0.62, 1, 1] }))
    P.push(Cy(1.37, 1.37, 0.16, 12, '#fff1cf', [s * 7, 2.27, 0], { s: [0.6, 1, 1] }))
    P.push(Sp(0.2, 8, 6, '#fff6d0', [s * 7.75, 1.4, 0.55], { layer: 'glow', glow: 2.5 }))
    P.push(Sp(0.2, 8, 6, '#fff6d0', [s * 7.75, 1.4, -0.55], { layer: 'glow', glow: 2.5 }))
    P.push(B(0.5, 1.2, 0.5, SPEAKER, [s * 6.2, 4.55, -0.7]))
  }
  for (let x = -6.6; x <= 6.61; x += 1.65) for (const z of [-1.35, 1.35]) P.push(B(0.07, 1.0, 0.07, '#d8d0ff', [x, 4.45, z]))
  for (const z of [-1.35, 1.35]) P.push(B(13.3, 0.07, 0.07, '#d8d0ff', [0, 4.95, z]))
  for (const x of [-6.65, 6.65]) P.push(B(0.07, 0.07, 2.7, '#d8d0ff', [x, 4.95, 0]))
  for (let i = 0; i < 16; i++) P.push(Sp(0.09, 5, 4, NEON_LIST[i % 4], [-6.4 + i * 0.85, 5.05, 1.35], { layer: 'glow', glow: 3 }))
  P.push(B(3.2, 1.0, 0.9, '#120a20', [0, 4.45, 0.3]))
  for (const x of [-1, 0, 1]) P.push(B(0.6, 0.08, 0.5, '#2c2534', [x, 5.0, 0.3]))
  P.push(B(1.4, 0.04, 0.3, NEON.cyan, [0, 5.05, 0.05], { layer: 'glow', glow: 1.5 }))
  for (let i = 0; i < 6; i++) P.push(B(0.06, 0.06, 1, '#2c2534', [7.95, 0.6 + i * 0.6, 0]))
  for (const z of [-0.5, 0.5]) P.push(B(0.07, 4.1, 0.07, '#2c2534', [7.95, 2.05, z]))
  return buildModel(P)
})

export interface TramStageProps extends GroupProps {
  color?: string
  accent?: string
  beams?: boolean
}

export function TramStage({ color = '#ffcc22', accent = NEON.green, beams = true, ...g }: TramStageProps) {
  const refs = useRef<(THREE.Group | null)[]>([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    refs.current.forEach((b, i) => {
      if (!b) return
      b.rotation.x = 0.3 + Math.sin(t * 0.9 + i * 2) * 0.3
      b.rotation.z = (i ? 1 : -1) * 0.3 + Math.sin(t * 0.7 + i) * 0.35
    })
  })
  return (
    <group {...g}>
      <Static model={tramModel('tram')} color={color} />
      <TramAccent accent={accent} />
      <Performers spots={[[0, 3.96, -0.45]]} colors={['#ffe14b']} />
      {beams &&
        [-1, 1].map((s, i) => (
          <group key={s} position={[s * 6.2, 5.2, 0.7]}>
            <mesh position={[0, 0.15, 0]}>
              <cylinderGeometry args={[0.25, 0.3, 0.4, 8]} />
              <meshStandardMaterial color="#221b30" />
            </mesh>
            <Beam ref={el => { refs.current[i] = el }} color={i ? NEON.pink : accent} length={34} radius={2.4} opacity={0.5} />
          </group>
        ))}
      <Glow color={accent} size={[22, 12]} opacity={0.3} position={[0, 0.06, 3]} />
      <Glow color="#ffb35c" size={[18, 6]} opacity={0.18} position={[0, 0.05, 0]} />
    </group>
  )
}

function TramAccent({ accent }: { accent: string }) {
  const model = useMemo(() => tramAccentModel('a'), [])
  return <Static model={model} color={accent} castShadow={false} />
}

const tramAccentModel = cached(() =>
  buildModel([
    B(13.8, 0.1, 0.1, '#ffffff', [0, 0.95, 1.4], { layer: 'glowTint' }),
    B(13.8, 0.1, 0.1, '#ffffff', [0, 0.95, -1.4], { layer: 'glowTint' }),
    B(13.3, 0.08, 0.06, '#ffffff', [0, 4.06, 1.4], { layer: 'glowTint' }),
    B(13.3, 0.08, 0.06, '#ffffff', [0, 4.06, -1.4], { layer: 'glowTint' }),
    B(3.1, 0.7, 0.04, '#ffffff', [0, 4.42, 0.77], { layer: 'glowTint', glow: 1.8 }),
  ]),
)
