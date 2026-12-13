import { POI_BY_ID } from '../data/venue'
import { useStore } from './store'

type Route = { kind: 'poi'; id: string } | { kind: 'stage'; id: string } | { kind: 'plan' } | { kind: 'now' } | { kind: 'map' }

function parseHash(): Route {
  const [kind, id] = window.location.hash.replace(/^#\/?/, '').split('/')
  if (kind === 'poi' && id) return { kind: 'poi', id }
  if (kind === 'stage' && id) return { kind: 'stage', id }
  if (kind === 'plan') return { kind: 'plan' }
  if (kind === 'now') return { kind: 'now' }
  return { kind: 'map' }
}

function hashFor(): string {
  const st = useStore.getState()
  if (st.tab === 'plan') return '#/plan'
  if (st.tab === 'now') return '#/now'
  if (st.tab === 'program') return st.stageFilter.startsWith('nib-') ? `#/stage/${st.stageFilter}` : '#/'
  if (st.selected) return `#/poi/${st.selected.id}`
  return '#/'
}

let applying = false

function apply() {
  const r = parseHash()
  const st = useStore.getState()
  applying = true
  st.openChallenge(null)
  if (r.kind === 'poi' || r.kind === 'stage') {
    const p = POI_BY_ID[r.id]
    if (!p) {
      st.showToast('Locul nu există pe hartă.')
      st.setTab('map')
      st.select(null)
    } else if (r.kind === 'stage') st.openProgram(p.id)
    else {
      st.setTab('map')
      st.select({ type: 'poi', id: p.id })
      st.fly(p.pos, p.cat === 'stage' ? 300 : 190)
    }
  } else if (r.kind === 'plan' || r.kind === 'now') st.setTab(r.kind)
  else {
    if (st.tab !== 'home' && st.tab !== 'profile' && st.tab !== 'gasca') st.setTab('map')
    st.select(null)
  }
  applying = false
}

export function startRouting() {
  apply()
  window.addEventListener('hashchange', apply)
  const unsub = useStore.subscribe((s, prev) => {
    if (applying || (s.tab === prev.tab && s.selected === prev.selected && s.stageFilter === prev.stageFilter)) return
    const h = hashFor()
    if (h === (window.location.hash || '#/')) return
    if (s.selected && s.selected !== prev.selected) history.pushState(null, '', h)
    else history.replaceState(null, '', h)
  })
  return () => {
    unsub()
    window.removeEventListener('hashchange', apply)
  }
}
