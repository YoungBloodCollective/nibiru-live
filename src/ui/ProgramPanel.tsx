import { useEffect, useMemo, useRef, useState } from 'react'
import { DAYS, festivalNow, fmtTime, LINEUP, LINEUP_IS_DEMO, type SetSlot } from '../data/lineup'
import { POI_BY_ID } from '../data/venue'
import { useStore } from '../state/store'

export function useFestivalNow() {
  const clock = useStore(s => s.clock)
  const [now, setNow] = useState(() => festivalNow())
  useEffect(() => {
    setNow(festivalNow())
    const t = window.setInterval(() => setNow(festivalNow()), 30000)
    return () => window.clearInterval(t)
  }, [clock])
  return now
}

const STAGE_FILTERS = [
  { id: 'all', label: 'Toate' },
  { id: 'nib-155', label: 'Main' },
  { id: 'nib-350', label: 'Center' },
  { id: 'nib-405', label: 'Dome' },
  { id: 'fav', label: 'Remindere' },
]

function stageName(id: string) {
  return POI_BY_ID[id]?.name ?? id
}

function SetRow({ s, live, past, anchor }: { s: SetSlot; live: boolean; past: boolean; anchor?: React.Ref<HTMLLIElement> }) {
  const fav = useStore(st => st.favSets.includes(s.id))
  const toggleFav = useStore(st => st.toggleFav)
  const setTab = useStore(st => st.setTab)
  const select = useStore(st => st.select)
  const fly = useStore(st => st.fly)
  const stage = POI_BY_ID[s.stageId]
  return (
    <li ref={anchor} className={`set ${live ? 'set-live' : ''} ${past ? 'set-past' : ''} ${s.headliner ? 'set-head' : ''}`}>
      <div className="set-time">{fmtTime(s.start)}<small>{fmtTime(s.end)}</small></div>
      <div className="set-body">
        <div className="set-artist">{live && <span className="live-dot">LIVE</span>}{s.artist}{s.headliner && <span className="head-tag">headliner</span>}</div>
        <button className="set-stage" onClick={() => { if (!stage) return; setTab('map'); select({ type: 'poi', id: stage.id }); fly(stage.pos, 300) }}>{stageName(s.stageId)} · {s.genre}</button>
      </div>
      <div className="set-actions">
        <button className={`icon-btn ${fav ? 'icon-on' : ''}`} aria-label={fav ? `Șterge reminderul pentru ${s.artist}` : `Pune reminder pentru ${s.artist}`} aria-pressed={fav} onClick={() => { toggleFav(s.id); useStore.getState().showToast(fav ? 'Reminder șters.' : `Reminder setat pentru ${fmtTime(s.start)}.`) }}>{fav ? '★' : '☆'}</button>
      </div>
    </li>
  )
}

export function ProgramPanel() {
  const now = useFestivalNow()
  const [day, setDay] = useState(now.day)
  const filter = useStore(s => s.stageFilter)
  const setFilter = (stageFilter: string) => useStore.setState({ stageFilter })
  const favs = useStore(s => s.favSets)
  const sets = useMemo(() => {
    return LINEUP.filter(s => s.day === day)
      .filter(s => filter === 'all' || filter === s.stageId || (filter === 'fav' && favs.includes(s.id)))
      .sort((a, b) => a.start - b.start || a.stageId.localeCompare(b.stageId))
  }, [day, filter, favs])
  const isToday = day === now.day
  const firstUpcoming = isToday ? sets.find(s => s.end > now.minutes)?.id : undefined
  const anchorRef = useRef<HTMLLIElement>(null)
  useEffect(() => { anchorRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }, [day, filter, firstUpcoming])
  const liveNow = LINEUP.filter(s => s.day === now.day && s.start <= now.minutes && now.minutes < s.end)
  return (
    <section className="panel">
      <header className="panel-head">
        <div>
          <div className="kicker">Program</div>
          <h2>Cine cântă</h2>
        </div>
        <span className="clock-chip">{now.simulated ? 'demo ' : ''}{fmtTime(now.minutes)}</span>
      </header>
      {LINEUP_IS_DEMO && <p className="demo-note">Program demo pentru Galaxia Festival 2027. Artiștii sunt inventați.</p>}
      {liveNow.length > 0 && (
        <div className="live-strip">
          {liveNow.map(s => (
            <div key={s.id} className="live-card">
              <span className="live-dot">LIVE</span>
              <b>{s.artist}</b>
              <small>{stageName(s.stageId)} · până la {fmtTime(s.end)}</small>
            </div>
          ))}
        </div>
      )}
      <div className="days" role="tablist" aria-label="Zile">
        {DAYS.map((d, i) => (
          <button key={d.iso} role="tab" aria-selected={day === i} className={day === i ? 'day on' : 'day'} onClick={() => setDay(i)}>
            <b>{d.label}</b><small>{d.date}</small>
          </button>
        ))}
      </div>
      <div className="chips chips-inline" role="toolbar" aria-label="Scene">
        {STAGE_FILTERS.map(f => <button key={f.id} className={filter === f.id ? 'chip on' : 'chip'} onClick={() => setFilter(f.id)}>{f.label}</button>)}
      </div>
      {sets.length === 0 ? (
        <p className="muted center">{filter === 'fav' ? 'Apasă ☆ la artiștii pe care vrei să-i vezi și apar aici, și în plan.' : 'Nimic în ziua asta.'}</p>
      ) : (
        <ul className="sets">
          {sets.map(s => <SetRow key={s.id} s={s} anchor={s.id === firstUpcoming ? anchorRef : undefined} live={isToday && s.start <= now.minutes && now.minutes < s.end} past={isToday && s.end <= now.minutes} />)}
        </ul>
      )}
    </section>
  )
}
