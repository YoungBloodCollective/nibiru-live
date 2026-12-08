import { useEffect } from 'react'
import { CHALLENGES } from '../data/challenges'
import { fmtTime, LINEUP } from '../data/lineup'
import { POI_BY_ID } from '../data/venue'
import { useStore } from '../state/store'
import { useNow } from './NowPanel'

function go(poiId: string) {
  const st = useStore.getState()
  const p = POI_BY_ID[poiId]
  if (!p) return
  st.setTab('map')
  st.select({ type: 'poi', id: p.id })
  st.fly(p.pos, p.cat === 'stage' ? 300 : 190)
}

export function PlanPanel() {
  const now = useNow()
  const favs = useStore(s => s.favSets)
  const rewards = useStore(s => s.rewards).filter(r => r.win)
  const stamps = useStore(s => s.stamps)
  const toggleFav = useStore(s => s.toggleFav)
  useEffect(() => { useStore.getState().track('plan_open') }, [])
  const reminders = LINEUP.filter(s => favs.includes(s.id)).sort((a, b) => a.day - b.day || a.start - b.start)
  const inProgress = CHALLENGES.filter(c => c.type === 'stamp' && !rewards.some(r => r.challengeId === c.id) && stamps.some(s => s.challengeId === c.id))
  const reset = () => {
    if (window.confirm('Ștergi tot din plan și pornești demo-ul de la zero?')) {
      useStore.getState().resetDemo()
      useStore.getState().showToast('Demo resetat.')
    }
  }
  return (
    <section className="panel">
      <header className="panel-head">
        <div>
          <div className="kicker">Fără cont, doar pe telefonul tău</div>
          <h2>Planul meu</h2>
        </div>
      </header>

      <h3 className="plan-h">Urmează</h3>
      {reminders.length ? (
        <ul className="sets">
          {reminders.map(s => {
            const past = s.day === now.day && s.end <= now.minutes
            const live = s.day === now.day && s.start <= now.minutes && now.minutes < s.end
            return (
              <li key={s.id} className={`set ${live ? 'set-live' : ''} ${past ? 'set-past' : ''}`}>
                <div className="set-time">{fmtTime(s.start)}<small>{fmtTime(s.end)}</small></div>
                <div className="set-body">
                  <div className="set-artist">{live && <span className="live-dot">LIVE</span>}{s.artist}</div>
                  <button className="set-stage" onClick={() => go(s.stageId)}>{POI_BY_ID[s.stageId]?.name} · {s.genre}</button>
                </div>
                <button className="icon-btn" aria-label={`Șterge reminderul pentru ${s.artist}`} onClick={() => toggleFav(s.id)}>×</button>
              </li>
            )
          })}
        </ul>
      ) : <p className="plan-empty">Nu ai nimic în plan. Adaugă o scenă.</p>}

      <h3 className="plan-h">Provocări</h3>
      {rewards.length || inProgress.length ? (
        <ul className="plan-list">
          {rewards.map(r => {
            const c = CHALLENGES.find(x => x.id === r.challengeId)
            return (
              <li key={`${r.challengeId}-${r.ts}`} className="plan-item">
                <div><b>{r.label}</b><small>{c?.title} · {POI_BY_ID[r.poiId]?.name}</small></div>
                <code>{r.code}</code>
              </li>
            )
          })}
          {inProgress.map(c => {
            const have = stamps.filter(s => s.challengeId === c.id).length
            return (
              <li key={c.id} className="plan-item">
                <div><b>{c.title}</b><small>{have} din {c.requiredStamps} stampile · {c.reward}</small></div>
                <button className="btn btn-small" onClick={() => go(c.poiIds.find(id => !stamps.some(s => s.challengeId === c.id && s.poiId === id)) ?? c.poiIds[0])}>Următorul stand</button>
              </li>
            )
          })}
        </ul>
      ) : <p className="plan-empty">Nu ai provocări completate. Începe cu un sponsor.</p>}

      <h3 className="plan-h">Comenzi</h3>
      <p className="plan-empty">Nu ai comenzi. Precomanda la food vine în curând.</p>

      <button className="btn btn-ghost btn-block plan-reset" onClick={reset}>Resetează demo</button>
    </section>
  )
}
