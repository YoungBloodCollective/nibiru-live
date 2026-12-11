import { useEffect, useState } from 'react'
import { festivalNow, fmtTime } from '../data/lineup'
import { CATEGORY, MAP_CATS, POI_BY_ID } from '../data/venue'
import { useCrowd } from '../state/crowd'
import { suggestions, type Suggestion } from '../state/now'
import { useStore } from '../state/store'

export function useNow() {
  const clock = useStore(s => s.clock)
  const [now, setNow] = useState(() => festivalNow())
  useEffect(() => {
    setNow(festivalNow())
    const t = window.setInterval(() => setNow(festivalNow()), 60000)
    return () => window.clearInterval(t)
  }, [clock])
  return now
}

function openPoi(s: Suggestion) {
  const st = useStore.getState()
  const p = POI_BY_ID[s.poiId]
  if (!p) return
  st.setTab('map')
  st.select({ type: 'poi', id: p.id })
  st.fly(p.pos, p.cat === 'stage' ? 300 : 190)
}

export function useSuggestions(max: number, allCats = false) {
  const now = useNow()
  const crowd = useCrowd()
  const rewards = useStore(s => s.rewards)
  const stamps = useStore(s => s.stamps)
  const filters = useStore(s => s.filters)
  return { now, list: suggestions(now, crowd, rewards, stamps, allCats ? MAP_CATS : filters, max) }
}

export function NowTicker() {
  const { list } = useSuggestions(window.innerWidth >= 900 ? 5 : 3)
  if (!list.length) return null
  return (
    <div className="ticker" role="list" aria-label="Acum la Nibiru">
      {list.map(s => (
        <button key={s.id} role="listitem" className={`tick tick-${s.kind}`} style={{ '--c': CATEGORY[s.cat].color } as React.CSSProperties} onClick={() => openPoi(s)}>
          <span className="tick-label">{s.label}</span>
          <span className="tick-text">{s.text}</span>
        </button>
      ))}
    </div>
  )
}

export function NowPanel() {
  const { now, list } = useSuggestions(6, true)
  const news = useStore(s => s.announcements)
  return (
    <section className="panel">
      <header className="panel-head">
        <div>
          <div className="kicker">Acum la Nibiru · {fmtTime(now.minutes)}</div>
          <h2>Ce faci acum?</h2>
        </div>
      </header>
      {news.length > 0 && (
        <ul className="now-list now-news" aria-label="Anunțuri de la organizator">
          {news.slice(0, 3).map(a => (
            <li key={a.ts} className="now-card now-announce">
              <span className="tick-label">De la organizator · {fmtTime(a.clock)}</span>
              <b>{a.text}</b>
            </li>
          ))}
        </ul>
      )}
      <ul className="now-list">
        {list.map(s => (
          <li key={s.id}>
            <button className={`now-card tick-${s.kind}`} style={{ '--c': CATEGORY[s.cat].color } as React.CSSProperties} onClick={() => openPoi(s)}>
              <span className="tick-label">{s.label}</span>
              <b>{s.text}</b>
              <small>{CATEGORY[s.cat].label} · vezi pe hartă</small>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
