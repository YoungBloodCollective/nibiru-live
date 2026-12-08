import { useStore, type Tab } from '../state/store'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'map', label: 'Hartă', icon: '◈' },
  { id: 'now', label: 'Acum', icon: '◉' },
  { id: 'plan', label: 'Plan', icon: '☰' },
]

export function NavTabs({ className }: { className: string }) {
  const tab = useStore(s => s.tab)
  const setTab = useStore(s => s.setTab)
  const count = useStore(s => s.favSets.length + s.rewards.filter(r => r.win).length)
  return (
    <nav className={className}>
      {TABS.map(t => (
        <button key={t.id} className={tab === t.id || (t.id === 'map' && tab === 'program') ? 'on' : ''} onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}>
          <span className="nav-ico" aria-hidden>{t.icon}</span>
          <span>{t.label}</span>
          {t.id === 'plan' && count > 0 && <span className="badge">{count}</span>}
        </button>
      ))}
    </nav>
  )
}

export function BottomNav() {
  return <NavTabs className="bottomnav" />
}
