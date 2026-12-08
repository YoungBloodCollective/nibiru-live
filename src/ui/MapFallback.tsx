import { Component, type ReactNode } from 'react'
import { CATEGORY, POIS } from '../data/venue'
import { useStore } from '../state/store'

export function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

function FallbackList() {
  const select = useStore(s => s.select)
  const filters = useStore(s => s.filters)
  const list = POIS.filter(p => filters.includes(p.cat)).sort((a, b) => a.name.localeCompare(b.name, 'ro'))
  return (
    <div className="fallback">
      <p className="fallback-note">Harta 3D nu este disponibilă pe acest dispozitiv.</p>
      <ul className="fallback-list">
        {list.map(p => (
          <li key={p.id}>
            <button onClick={() => select({ type: 'poi', id: p.id })}>
              <span className="dot" style={{ background: CATEGORY[p.cat].color }} />
              {p.name}
              <small>{CATEGORY[p.cat].label}</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e: unknown) {
    if (import.meta.env.DEV) console.error(e)
  }
  render() {
    return this.state.failed ? <FallbackList /> : this.props.children
  }
}

export const MapFallback = Object.assign(FallbackList, { Boundary })
