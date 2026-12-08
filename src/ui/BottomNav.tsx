import { useStore, type Tab } from '../state/store'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'map', label: 'Hartă', icon: '◈' },
  { id: 'program', label: 'Program', icon: '♫' },
]

export function BottomNav() {
  const tab = useStore(s => s.tab)
  const setTab = useStore(s => s.setTab)
  return (
    <nav className="bottomnav">
      {TABS.map(t => (
        <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
          <span className="nav-ico">{t.icon}</span>
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  )
}
