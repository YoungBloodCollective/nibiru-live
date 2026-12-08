import { useMemo } from 'react'
import { Glow, InstancedModel, Static, type InstanceItem } from './Instanced'
import { B, buildModel, cached, Cy, hash, NEON, NEON_LIST, place, Sp, Tor, type GroupProps, type ModelGeo, type Part } from './kit'

export type FoodBoothVariant = 'stall' | 'truck'

const stallModel = (): ModelGeo => {
  const P: Part[] = []
  P.push(B(7, 3, 4.6, '#3a2760', [0, 1.5, -0.7]))
  P.push(B(7.3, 0.3, 5, '#241640', [0, 3.15, -0.6]))
  P.push(B(5.8, 1.5, 0.05, '#ffcf8a', [0, 1.95, 1.62], { layer: 'glow', glow: 1.5 }))
  for (const s of [-1, 1]) P.push(B(0.6, 3, 0.3, '#2c1d4a', [s * 3.2, 1.5, 1.75]))
  P.push(B(7, 1.05, 0.7, '#2b1d40', [0, 0.53, 2.25]))
  P.push(B(7.2, 0.08, 0.9, '#d8ccff', [0, 1.09, 2.3]))
  P.push(B(6.4, 0.5, 0.04, '#ffffff', [0, 0.5, 2.62], { layer: 'tint' }))
  for (let i = 0; i < 7; i++) {
    const x = -3 + i
    const white = i % 2 === 1
    P.push(B(1, 0.08, 1.9, white ? '#f7f3ff' : '#ffffff', [x, 2.82, 2.6], { r: [0.32, 0, 0], layer: white ? 'fixed' : 'tint' }))
    P.push(B(1, 0.32, 0.05, white ? '#f7f3ff' : '#ffffff', [x, 2.38, 3.52], { layer: white ? 'fixed' : 'tint' }))
  }
  P.push(B(5.2, 1.2, 0.3, '#120a20', [0, 3.95, 1.2]))
  P.push(B(4.8, 0.85, 0.05, '#ffffff', [0, 3.95, 1.37], { layer: 'glowTint', glow: 2.2 }))
  for (const s of [-1, 1]) P.push(B(0.1, 0.8, 0.1, '#d8ccff', [s * 2.2, 3.4, 1.2]))
  for (let i = 0; i < 3; i++) P.push(Cy(0.18, 0.18, 0.3, 8, ['#ff8a3d', '#ffe14b', '#7dff4f'][i], [-1.5 + i * 1.5, 1.3, 2.3]))
  return buildModel(P)
}

const truckModel = (): ModelGeo => {
  const P: Part[] = []
  P.push(B(5.6, 2.7, 2.5, '#ffffff', [-0.6, 1.95, 0], { layer: 'tint' }))
  P.push(B(1.6, 1.7, 2.4, '#ffffff', [3, 1.45, 0], { layer: 'tint' }))
  P.push(B(0.06, 0.8, 2.1, '#1b2440', [3.81, 1.85, 0]))
  P.push(B(1.2, 0.7, 2.42, '#1b2440', [3, 1.95, 0]))
  P.push(B(5.7, 0.25, 2.6, '#2a1c44', [-0.6, 0.55, 0]))
  for (const x of [-2.2, 1.0, 3.0]) for (const z of [-1.2, 1.2]) P.push(Cy(0.42, 0.42, 0.3, 10, '#1d1726', [x, 0.42, z], { r: [Math.PI / 2, 0, 0] }))
  P.push(B(3.8, 1.2, 0.05, '#ffcf8a', [-0.8, 2.15, 1.26], { layer: 'glow', glow: 1.5 }))
  P.push(B(3.9, 0.08, 1.3, '#f7f3ff', [-0.8, 3.0, 1.85], { r: [-0.35, 0, 0] }))
  P.push(B(3.9, 0.12, 0.6, '#d8ccff', [-0.8, 1.45, 1.5]))
  P.push(B(5.4, 0.18, 2.3, '#2a1c44', [-0.6, 3.39, 0]))
  P.push(B(3.6, 0.9, 0.18, '#120a20', [-0.6, 3.9, 0]))
  P.push(B(3.4, 0.7, 0.05, '#ffffff', [-0.6, 3.9, 0.12], { layer: 'glowTint', glow: 2.2 }))
  for (const z of [-0.7, 0.7]) P.push(Sp(0.14, 6, 4, '#fff6d0', [3.82, 0.95, z], { layer: 'glow', glow: 2 }))
  return buildModel(P)
}

const boothCache = cached(k => (k === 'truck' ? truckModel() : stallModel()))

export function foodBoothGeometry(variant: FoodBoothVariant = 'stall'): ModelGeo {
  return boothCache(variant)
}

export interface FoodBoothItem extends InstanceItem {
  variant?: FoodBoothVariant
}

export function InstancedFoodBooths({ items }: { items: FoodBoothItem[] }) {
  const groups = useMemo(() => {
    const stall: InstanceItem[] = []
    const truck: InstanceItem[] = []
    items.forEach((it, i) => (it.variant === 'truck' ? truck : stall).push({ ...it, color: it.color ?? NEON_LIST[i % NEON_LIST.length] }))
    return { stall, truck }
  }, [items])
  return (
    <>
      <InstancedModel model={foodBoothGeometry('stall')} items={groups.stall} />
      <InstancedModel model={foodBoothGeometry('truck')} items={groups.truck} />
    </>
  )
}

export interface FoodBoothProps extends GroupProps {
  color?: string
  variant?: FoodBoothVariant
  glow?: boolean
}

export function FoodBooth({ color = NEON.pink, variant = 'stall', glow = true, ...g }: FoodBoothProps) {
  return (
    <group {...g}>
      <Static model={foodBoothGeometry(variant)} color={color} />
      {glow && <Glow color="#ffb35c" size={[9, 6]} opacity={0.25} position={[0, 0.05, 3]} />}
    </group>
  )
}

const BOTTLES = ['#2f9a4a', '#c97b1e', '#5b8de0', '#e8e4ff', '#8a2f5a', '#d9b44a']

const barModel = cached(() => {
  const P: Part[] = []
  P.push(B(10, 1.1, 1.1, '#1c1030', [0, 0.55, 0.6]))
  P.push(B(10.2, 0.1, 1.35, '#ffffff', [0, 1.15, 0.6], { layer: 'glowTint', glow: 1.6 }))
  for (let i = 0; i < 5; i++) P.push(B(0.12, 0.9, 0.04, '#ffffff', [-4 + i * 2, 0.55, 1.17], { layer: 'glowTint', glow: 2 }))
  P.push(B(9.6, 2.6, 0.45, '#24163d', [0, 1.6, -1.7]))
  for (const y of [1.2, 2.0, 2.75]) P.push(B(9.2, 0.06, 0.5, '#ffcf8a', [0, y - 0.05, -1.4], { layer: 'glow', glow: 1.4 }))
  let k = 0
  for (const y of [1.2, 2.0]) for (let x = -4.3; x <= 4.31; x += 0.45) {
    const h = 0.32 + hash(k, 3) * 0.18
    P.push(Cy(0.07, 0.09, h, 5, BOTTLES[k++ % BOTTLES.length], [x, y + h / 2, -1.35]))
  }
  for (let i = 0; i < 4; i++) P.push(Cy(0.04, 0.04, 0.4, 5, '#d8ccff', [-1.5 + i, 1.4, 0.25]))
  for (let i = 0; i < 6; i++) {
    const x = -3.75 + i * 1.5
    P.push(Cy(0.04, 0.06, 0.75, 6, '#9a94b8', [x, 0.38, 1.85]))
    P.push(Cy(0.24, 0.24, 0.08, 8, '#2c1d4a', [x, 0.78, 1.85]))
  }
  for (const x of [-5.2, 5.2]) for (const z of [-2, 1.6]) P.push(B(0.18, 3.6, 0.18, '#3a2760', [x, 1.8, z]))
  P.push(B(11, 0.25, 4.2, '#1b1033', [0, 3.72, -0.2]))
  P.push(B(11.05, 0.18, 0.06, '#ffffff', [0, 3.6, 1.92], { layer: 'glowTint' }))
  return buildModel(P)
})

export interface BarCounterProps extends GroupProps {
  color?: string
}

export function BarCounter({ color = NEON.cyan, ...g }: BarCounterProps) {
  return (
    <group {...g}>
      <Static model={barModel('bar')} color={color} />
      <Glow color={color} size={[14, 6]} opacity={0.25} position={[0, 0.05, 1.5]} />
    </group>
  )
}

const toiletModel = cached(() =>
  buildModel([
    B(1.2, 2.2, 1.2, '#ffffff', [0, 1.1, 0], { layer: 'tint' }),
    B(1.28, 0.14, 1.28, '#e8e4ff', [0, 2.27, 0]),
    Cy(0.06, 0.06, 0.4, 6, '#e8e4ff', [0.35, 2.5, -0.35]),
    B(0.85, 1.9, 0.04, '#bfbfbf', [0, 1.05, 0.61], { layer: 'tint' }),
    B(0.08, 0.08, 0.05, '#7dff4f', [0.3, 1.2, 0.64], { layer: 'glow', glow: 2.5 }),
    B(1.22, 0.06, 1.22, '#2a2350', [0, 0.03, 0]),
  ]),
)

export interface ToiletBlockProps extends GroupProps {
  count?: number
  color?: string
}

export function ToiletBlock({ count = 6, color = '#2f7dff', ...g }: ToiletBlockProps) {
  const items = useMemo<InstanceItem[]>(() => Array.from({ length: count }, (_, i) => ({ position: [(i - (count - 1) / 2) * 1.35, 0], color: i % 5 === 4 ? '#3aa0ff' : color })), [count, color])
  return (
    <group {...g}>
      <InstancedModel model={toiletModel('t')} items={items} color={color} />
      <Glow color="#9fd0ff" size={[count * 1.35 + 3, 4]} opacity={0.15} position={[0, 0.04, 1.2]} />
    </group>
  )
}

const LIDL_BLUE = '#0050aa'

function lidlLogo(x: number, y: number, z: number, s = 1): Part[] {
  return [
    B(4.4 * s, 4.4 * s, 0.25, '#0a5cc0', [x, y, z]),
    B(4.0 * s, 4.0 * s, 0.05, '#1a62c8', [x, y, z + 0.13], { layer: 'glow', glow: 0.7 }),
    Cy(1.55 * s, 1.55 * s, 0.1, 32, '#ffe100', [x, y, z + 0.2], { r: [Math.PI / 2, 0, 0], layer: 'glow', glow: 0.95 }),
    Tor(1.82 * s, 0.24 * s, 4, 40, Math.PI * 2, '#ff0a14', [x, y, z + 0.24], { layer: 'glow', glow: 1.6 }),
  ]
}

const lidlModel = cached(() => {
  const P: Part[] = []
  P.push(B(26, 7, 16, LIDL_BLUE, [0, 3.5, -1]))
  P.push(B(26.4, 0.8, 16.4, '#003e86', [0, 7.4, -1]))
  P.push(B(25.6, 0.05, 15.6, '#3a4660', [0, 7.06, -1]))
  P.push(B(18, 3.2, 0.1, '#ffd9a0', [-3, 1.9, 7.03], { layer: 'glow', glow: 1.5 }))
  for (let i = 0; i <= 9; i++) P.push(B(0.14, 3.3, 0.16, '#d8e2f0', [-12 + i * 2, 1.9, 7.06]))
  P.push(B(18.2, 0.18, 0.18, '#d8e2f0', [-3, 3.55, 7.06]))
  P.push(B(14, 0.35, 3.2, '#e9eef6', [-3, 4.2, 8.6]))
  P.push(B(14, 0.08, 3.0, '#ffe9b0', [-3, 4.0, 8.6], { layer: 'glow', glow: 1.2 }))
  P.push(B(14.05, 0.3, 0.1, '#ffe100', [-3, 4.2, 10.2]))
  for (const x of [-9.8, 3.8]) P.push(Cy(0.12, 0.12, 4, 8, '#d8e2f0', [x, 2, 10]))
  P.push(...lidlLogo(8.5, 4.4, 7.05, 0.9))
  P.push(B(26.1, 0.25, 0.1, '#ffe100', [0, 6.9, 7.03]))
  P.push(B(26.1, 0.12, 0.1, '#e60a14', [0, 6.7, 7.03]))
  for (const [x, z] of [[-7, -4], [0, -3], [6, -6]] as const) P.push(B(3, 1.2, 2.2, '#9aa6ba', [x, 8.4, z]))
  P.push(Cy(0.22, 0.22, 9, 8, '#c9d2e0', [14.5, 4.5, 10]))
  P.push(...place(lidlLogo(0, 0, 0.15, 0.75), [14.5, 9.5, 10]))
  P.push(...place(lidlLogo(0, 0, 0.15, 0.75), [14.5, 9.5, 10], [0, Math.PI, 0]))
  for (let i = 0; i < 5; i++) P.push(B(0.6, 0.9, 1.0, '#c0c8d6', [-11 + i * 0.7, 0.45, 9.5]))
  P.push(B(4, 2.6, 1.8, '#2b3a55', [-9.5, 1.3, 10.2]))
  return buildModel(P)
})

export function LidlStore(g: GroupProps) {
  return (
    <group {...g}>
      <Static model={lidlModel('lidl')} />
      <Glow color="#ffc477" size={[30, 14]} opacity={0.3} position={[-3, 0.05, 11]} />
    </group>
  )
}
