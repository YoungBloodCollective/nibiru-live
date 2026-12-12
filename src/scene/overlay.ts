export interface Anchor {
  el: HTMLElement
  x: number
  y: number
  z: number
  vx?: number
  vz?: number
  t0?: number
}

export const anchors = new Map<string, Anchor>()

export function anchorRef(id: string, x: number, y: number, z: number, vel?: { vx: number; vz: number; t0: number }) {
  return (el: HTMLElement | null) => {
    if (el) anchors.set(id, { el, x, y, z, ...vel })
    else anchors.delete(id)
  }
}
