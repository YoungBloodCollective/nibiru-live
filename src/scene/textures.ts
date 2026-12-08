import * as THREE from 'three'

function canvas(size: number, draw: (ctx: CanvasRenderingContext2D, size: number) => void, repeatMeters: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  draw(ctx, size)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(1 / repeatMeters, 1 / repeatMeters)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function rnd(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

function speckle(ctx: CanvasRenderingContext2D, size: number, n: number, r: () => number, colors: string[], maxR: number) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[Math.floor(r() * colors.length)]
    ctx.globalAlpha = 0.25 + r() * 0.35
    ctx.beginPath()
    ctx.arc(r() * size, r() * size, 0.4 + r() * maxR, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

const cache = new Map<string, THREE.Texture>()
const once = (key: string, f: () => THREE.Texture) => {
  if (!cache.has(key)) cache.set(key, f())
  return cache.get(key)!
}

export const pavers = () => once('pavers', () => canvas(256, (ctx, s) => {
  const r = rnd(11)
  ctx.fillStyle = '#cfc6e2'
  ctx.fillRect(0, 0, s, s)
  const rows = 8
  const h = s / rows
  for (let y = 0; y < rows; y++) {
    const off = (y % 2) * h
    for (let x = -1; x < rows / 2 + 1; x++) {
      const l = 222 + Math.floor(r() * 26)
      ctx.fillStyle = `rgb(${l - 6},${l - 12},${l})`
      ctx.fillRect(x * h * 2 + off + 1.5, y * h + 1.5, h * 2 - 3, h - 3)
    }
  }
  speckle(ctx, s, 900, r, ['#ffffff', '#b8aed4', '#e9e2fb'], 1.2)
}, 6))

export const turf = () => once('turf', () => canvas(256, (ctx, s) => {
  const r = rnd(5)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, s, s)
  speckle(ctx, s, 5000, r, ['#c8d4cc', '#eef4ef', '#b4c4ba', '#ffffff', '#a8bcae'], 1.6)
  ctx.globalAlpha = 0.08
  ctx.strokeStyle = '#4f6a58'
  for (let i = 0; i < 60; i++) {
    ctx.beginPath()
    const x = r() * s
    const y = r() * s
    ctx.moveTo(x, y)
    ctx.lineTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}, 24))

export const sand = () => once('sand', () => canvas(256, (ctx, s) => {
  const r = rnd(3)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, s, s)
  speckle(ctx, s, 7000, r, ['#f0dcae', '#fff1cf', '#e2c48d', '#ffffff'], 1.1)
  ctx.globalAlpha = 0.12
  ctx.strokeStyle = '#c9a46a'
  ctx.lineWidth = 2
  for (let y = 0; y < s; y += 14) {
    ctx.beginPath()
    for (let x = 0; x <= s; x += 8) ctx.lineTo(x, y + Math.sin(x * 0.08 + y) * 3)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}, 18))

export const asphalt = () => once('asphalt', () => canvas(256, (ctx, s) => {
  const r = rnd(9)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, s, s)
  speckle(ctx, s, 6000, r, ['#d4d0e2', '#f4f2fa', '#bcb6d2', '#ffffff'], 1)
}, 10))
