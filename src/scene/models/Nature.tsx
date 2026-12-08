import { useMemo } from 'react'
import { InstancedModel, type InstanceItem } from './Instanced'
import { B, buildModel, Co, Cy, hash, Ic, lazy, Sp, type Part } from './kit'

export type TreeKind = 'round' | 'pine'
export interface TreeItem extends InstanceItem {
  kind?: TreeKind
}

const ROUND = ['#3fa66b', '#2f8f5f', '#4cbf7a', '#5aa84a', '#3a9a78']
const PINE = ['#1f6e4e', '#2a7d55', '#1b5e45', '#2f6e5e']

const trunkModel = lazy(() => buildModel([Cy(0.22, 0.34, 3.4, 6, '#5a3d2b', [0, 1.7, 0])]))

const roundModel = lazy(() =>
  buildModel([
    Ic(2.5, '#ffffff', [0, 5.0, 0], { layer: 'tint' }),
    Ic(1.8, '#d6d6d6', [1.3, 4.1, 0.7], { layer: 'tint' }),
    Ic(1.7, '#e8e8e8', [-1.1, 4.4, -0.6], { layer: 'tint' }),
    Ic(1.4, '#f4f4f4', [0.2, 6.6, -0.3], { layer: 'tint' }),
  ]),
)

const pineModel = lazy(() =>
  buildModel([
    Co(2.3, 3.0, 7, '#d0d0d0', [0, 3.4, 0], { layer: 'tint' }),
    Co(1.85, 2.6, 7, '#e8e8e8', [0, 5.1, 0], { layer: 'tint', r: [0, 0.4, 0] }),
    Co(1.3, 2.3, 7, '#ffffff', [0, 6.8, 0], { layer: 'tint', r: [0, 0.8, 0] }),
  ]),
)

export function InstancedTrees({ items }: { items: TreeItem[] }) {
  const g = useMemo(() => {
    const trunks: InstanceItem[] = []
    const round: InstanceItem[] = []
    const pine: InstanceItem[] = []
    items.forEach((it, i) => {
      const kind = it.kind ?? (hash(i, 21) > 0.6 ? 'pine' : 'round')
      const s = it.scale ?? 0.8 + hash(i, 22) * 0.5
      const rotationY = it.rotationY ?? hash(i, 23) * Math.PI * 2
      const pal = kind === 'pine' ? PINE : ROUND
      const item: InstanceItem = { position: it.position, rotationY, scale: s, color: it.color ?? pal[Math.floor(hash(i, 24) * pal.length)] }
      trunks.push({ position: it.position, rotationY, scale: kind === 'pine' ? (typeof s === 'number' ? [s, s * 0.8, s] : s) : s })
      ;(kind === 'pine' ? pine : round).push(item)
    })
    return { trunks, round, pine }
  }, [items])
  return (
    <>
      <InstancedModel model={trunkModel()} items={g.trunks} />
      <InstancedModel model={roundModel()} items={g.round} />
      <InstancedModel model={pineModel()} items={g.pine} />
    </>
  )
}

const palmModel = lazy(() => {
  const P: Part[] = []
  const segs = 6
  let x = 0
  let y = 0
  for (let i = 0; i < segs; i++) {
    const h = 1.35
    const lean = 0.05 + i * 0.035
    const r = 0.3 - i * 0.025
    P.push(Cy(r - 0.02, r, h, 6, i % 2 ? '#a58560' : '#8f7150', [x + Math.sin(lean) * h * 0.5, y + h * 0.5, 0], { r: [0, 0, -lean] }))
    x += Math.sin(lean) * h
    y += Math.cos(lean) * h * 0.98
  }
  const top: [number, number, number] = [x, y, 0]
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2
    const droop = 0.55 + (i % 2) * 0.25
    const len = 3.6
    const dx = Math.cos(a)
    const dz = Math.sin(a)
    P.push(B(len, 0.06, 0.75, i % 2 ? '#ffffff' : '#d8d8d8', [top[0] + dx * len * 0.45 * Math.cos(droop), top[1] - Math.sin(droop) * len * 0.35, top[2] + dz * len * 0.45 * Math.cos(droop)], { r: [0, -a, -droop * 0.75], layer: 'tint' }))
  }
  for (let i = 0; i < 3; i++) P.push(Sp(0.18, 5, 4, '#5a3d2b', [top[0] + Math.cos(i * 2.1) * 0.25, top[1] - 0.2, Math.sin(i * 2.1) * 0.25]))
  return buildModel(P)
})

export function InstancedPalms({ items }: { items: InstanceItem[] }) {
  const g = useMemo(
    () => items.map((it, i) => ({ ...it, rotationY: it.rotationY ?? hash(i, 31) * Math.PI * 2, scale: it.scale ?? 0.85 + hash(i, 32) * 0.35, color: it.color ?? ['#3fae5a', '#4cc46a', '#2f9a52'][i % 3] })),
    [items],
  )
  return <InstancedModel model={palmModel()} items={g} />
}
