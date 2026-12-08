export interface Anchor {
  el: HTMLElement
  x: number
  y: number
  z: number
}

export const anchors = new Map<string, Anchor>()

export function anchorRef(id: string, x: number, y: number, z: number) {
  return (el: HTMLElement | null) => {
    if (el) anchors.set(id, { el, x, y, z })
    else anchors.delete(id)
  }
}
