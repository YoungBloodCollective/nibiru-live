import { useEffect } from 'react'
import { EVENT } from '../data/lineup'
import { listen } from '../state/bus'
import { useStore } from '../state/store'

export function useBus() {
  useEffect(() => listen(m => {
    const st = useStore.getState()
    if (m.type === 'announce') st.addAnnouncement(m.text, m.ts)
    if (m.type === 'reset') {
      st.resetDemo(true)
      st.setClock(EVENT.demoStart)
      st.select(null)
      st.setInfo(null)
      st.setTab('map')
    }
  }), [])
}

export function Announce() {
  const a = useStore(s => s.announcements[0])
  const seen = useStore(s => s.announceSeen)
  if (!a || a.ts <= seen) return null
  return (
    <div className="announce" role="status" key={a.ts}>
      <div>
        <div className="announce-k">Anunț de la organizator</div>
        <p>{a.text}</p>
      </div>
      <button onClick={() => useStore.getState().dismissAnnouncement()} aria-label="Închide anunțul">×</button>
    </div>
  )
}
