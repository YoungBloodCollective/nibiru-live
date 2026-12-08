import { useStore } from '../state/store'
import { EVENT } from '../data/lineup'

export function TopBar() {
  const setTab = useStore(s => s.setTab)
  return (
    <header className="topbar">
      <button className="brand" onClick={() => setTab('map')} aria-label="Harta">
        <span className="brand-name">NIBIRU LIVE</span>
      </button>
      <div className="topbar-right">
        <span className="mesh-pill mesh-on" title={`${EVENT.name}, date demo`}>
          <span className="dot" />
          live · demo
        </span>
        <button className="info-btn" onClick={() => useStore.getState().setInfo(useStore.getState().info === 'about' ? null : 'about')} aria-label="Despre Nibiru Live">i</button>
      </div>
    </header>
  )
}
