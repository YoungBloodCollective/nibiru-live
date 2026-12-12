import { catLabel, CATEGORY, MAP_CATS, nearestPlace, POI_BY_ID, type Poi } from '../data/venue'
import { bearingLabel, dist, fmtDist, walkMinutes, type XZ } from '../geo/geo'
import { locateMe, moveMeTo } from '../state/location'
import { fmtTime, stageNowNext } from '../data/lineup'
import { useFestivalNow } from './ProgramPanel'
import { useStore } from '../state/store'
import { HOME } from '../scene/home'
import { Icon } from './Icon'
import { Explore, useExplore } from './Explore'
import { fasterAlternative, fmtPeople, levelLabel, stageLevelLabel, useCrowd } from '../state/crowd'
import { tNow as T } from '../intranet/i18n'
import { useEffect } from 'react'
import { CHALLENGE_BY_POI } from '../data/challenges'
import { FOOD_BY_POI } from '../data/food'
import { ACTIVITY_BY_POI } from '../data/activities'
import { queueFor } from './OrderSheet'
import { useBest } from './ActivitySheet'
import { NowTicker } from './NowPanel'

function PinBar() {
  const filters = useStore(s => s.filters)
  const toggle = useStore(s => s.toggleFilter)
  const view = useStore(s => s.view)
  const setView = useStore(s => s.setView)
  return (
    <div className="pinbar" role="toolbar" aria-label={T('Ce vezi pe hartă', 'What the map shows')}>
      <div className="viewtoggle" role="group" aria-label={T('Mod hartă', 'Map mode')}>
        <button className={view === '3d' ? 'on' : ''} aria-pressed={view === '3d'} onClick={() => setView('3d')}>3D</button>
        <button className={view === '2d' ? 'on' : ''} aria-pressed={view === '2d'} onClick={() => setView('2d')}>2D</button>
      </div>
      {MAP_CATS.map(c => {
        const on = filters.includes(c)
        return (
          <button key={c} className={`pinbar-btn ${on ? 'on' : ''}`} style={{ '--c': CATEGORY[c].color } as React.CSSProperties} onClick={() => toggle(c)} aria-pressed={on} aria-label={catLabel(c)} title={catLabel(c)}>
            <Icon name={c} size={17} />
          </button>
        )
      })}
    </div>
  )
}

function DistanceLine({ to }: { to: XZ }) {
  const me = useStore(s => s.me.pos)
  if (!me) return <p className="muted">{T('Nu știu încă unde ești.', 'I don’t know where you are yet.')} <button className="link" onClick={() => void locateMe()}>{T('Activează locația', 'Turn on location')}</button></p>
  const d = dist(me, to)
  if (d < 15) return <p className="dist"><b>{T('Ești chiar lângă.', 'You’re right there.')}</b></p>
  return <p className="dist"><b>{fmtDist(d)}</b> {T('spre', 'to the')} {bearingLabel(me, to)} · ~{walkMinutes(d)} {T('min pe jos', 'min walk')}</p>
}

async function showRoute(to: XZ, label: string) {
  const st = useStore.getState()
  const me = st.me.pos ?? (await locateMe())
  if (!me) return
  st.setRoute({ to, label })
  st.select(null)
  const d = dist(me, to)
  st.fly([(me[0] + to[0]) / 2, (me[1] + to[1]) / 2], Math.min(1600, Math.max(320, d * 1.8)))
}

const GENERIC = new Set(['wc', 'medic', 'entry'])
const INTRANET = !new URLSearchParams(location.search).has('clasic')

export async function sharePoi(id: string, text: string) {
  const st = useStore.getState()
  const url = `${location.origin}/#/poi/${id}`
  if (navigator.share) {
    try {
      await navigator.share({ title: POI_BY_ID[id]?.name, text, url })
      st.track('share', { poiId: id })
    } catch (e) {
      if ((e as Error).name !== 'AbortError') st.showToast(T('Nu am putut deschide distribuirea.', 'Could not open sharing.'))
    }
    return
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`)
    st.track('share', { poiId: id })
    st.showToast(T('Link copiat. Îl poți trimite prietenilor.', 'Link copied. You can send it to friends.'))
  } catch {
    st.showToast(url)
  }
}

export function nearLabel(poi: Poi) {
  if (!GENERIC.has(poi.cat) || poi.num) return null
  const n = nearestPlace(poi.pos)
  return n.id === poi.id ? null : T(`lângă ${n.name}`, `near ${n.name}`)
}

function StageNow({ stageId }: { stageId: string }) {
  const now = useFestivalNow()
  const { current, next } = stageNowNext(stageId, now)
  if (!current && !next) return <p className="muted small">{T('Programul nu este disponibil încă.', 'The line-up isn’t available yet.')}</p>
  return (
    <div className="stage-now">
      {current && <div><span className="live-dot">{T('ACUM', 'NOW')}</span><b>{current.artist}</b><small>{T('până la', 'until')} {fmtTime(current.end)} · {current.genre}</small></div>}
      {next && <div><span className="next-tag">{T('urmează', 'next')}</span><b>{next.artist}</b><small>{T('la', 'at')} {fmtTime(next.start)} · {next.genre}</small></div>}
    </div>
  )
}

function StageActions({ stageId }: { stageId: string }) {
  const now = useFestivalNow()
  const { next } = stageNowNext(stageId, now)
  const set = useStore(s => (next ? s.favSets.includes(next.id) : false))
  const toggle = useStore(s => s.toggleFav)
  const openProgram = useStore(s => s.openProgram)
  return (
    <>
      {next && (
        <button className={`btn ${set ? 'btn-dark' : 'btn-go'}`} aria-pressed={set} onClick={() => {
          toggle(next.id)
          useStore.getState().showToast(set ? T('Reminder șters.', 'Reminder removed.') : T(`Reminder setat pentru ${fmtTime(next.start)}.`, `Reminder set for ${fmtTime(next.start)}.`))
        }}>{set ? T(`Reminder setat · ${fmtTime(next.start)}`, `Reminder set · ${fmtTime(next.start)}`) : T(`Pune reminder · ${next.artist}`, `Remind me · ${next.artist}`)}</button>
      )}
      <button className="btn btn-dark" onClick={() => openProgram(stageId)}>{T('Vezi programul', 'See the line-up')}</button>
    </>
  )
}

function SponsorChallenge({ poiId }: { poiId: string }) {
  const c = CHALLENGE_BY_POI[poiId]
  const won = useStore(s => s.rewards.find(r => r.challengeId === c?.id && r.win))
  const stamps = useStore(s => s.stamps).filter(x => x.challengeId === c?.id)
  if (!c) return null
  return (
    <div className="challenge-box">
      <div className="challenge-head"><span className="tag" style={{ background: '#ffb86b' }}>Provocare</span><b>{c.title}</b></div>
      <p>{c.description}</p>
      {c.type === 'stamp' && <p className="small">Stampile: <b>{stamps.length} din {c.requiredStamps}</b>{stamps.some(s => s.poiId === poiId) ? ' · ai făcut check-in aici' : ''}</p>}
      {won ? <p className="challenge-won">Ai completat provocarea: <b>{won.label}</b> <code>{won.code}</code></p> : <p className="small">Recompensă posibilă: <b>{c.reward}</b></p>}
    </div>
  )
}

function CrowdLine({ poi }: { poi: Poi }) {
  const crowd = useCrowd()
  const me = useStore(s => s.me.pos)
  const select = useStore(s => s.select)
  const fly = useStore(s => s.fly)
  const info = crowd.get(poi.id)
  if (!info || poi.cat === 'medic') return null
  const alt = fasterAlternative(poi, crowd, me)
  const stage = info.wait === null
  return (
    <div className={`crowd lvl-${info.level}`}>
      <div className="crowd-main">
        <span className="crowd-dot" />
        <b>{stage ? stageLevelLabel(info.level) : levelLabel(info.level)}</b>
        <span>{fmtPeople(info.people)}{!stage ? ` · ${info.wait! < 1 ? T('fără coadă', 'no queue') : T(`~${info.wait} min la coadă`, `~${info.wait} min queue`)}` : poi.cat === 'stage' ? T(' în fața scenei', ' in front of the stage') : ''}</span>
      </div>
      {alt && (
        <button className="crowd-alt" onClick={() => { select({ type: 'poi', id: alt.p.id }); fly(alt.p.pos, 190) }}>
          {T('Mai repede:', 'Faster:')} <b>{nearLabel(alt.p) ? `${catLabel(alt.p.cat)} ${nearLabel(alt.p)}` : alt.p.name}</b> · {alt.wait < 1 ? T('fără coadă', 'no queue') : T(`${alt.wait} min coadă`, `${alt.wait} min queue`)} + {Math.max(1, Math.round(alt.walk))} {T('min pe jos', 'min walk')} →
        </button>
      )}
      <small className="crowd-src">{info.source === 'live' ? T('Estimare din telefoanele din jur (anonim)', 'Estimated from phones nearby (anonymous)') : T('Estimare demo. La festival vine din telefoanele din jur.', 'Demo estimate. At the festival it comes from phones nearby.')}</small>
    </div>
  )
}

function FoodBlock({ poiId }: { poiId: string }) {
  const stand = FOOD_BY_POI[poiId]
  const now = useFestivalNow()
  const crowd = useCrowd()
  if (!stand) return null
  const closed = stand.opensAt !== undefined && now.minutes < stand.opensAt
  return (
    <div className="info-box" style={{ '--b': '#ff7a45' } as React.CSSProperties}>
      <div className="info-row"><span className={`status ${closed ? 'off' : 'on'}`}>{closed ? T(`Închis · deschide la ${fmtTime(stand.opensAt!)}`, `Closed · opens at ${fmtTime(stand.opensAt!)}`) : T('Deschis', 'Open')}</span><span>{T('Coadă estimată:', 'Estimated queue:')} <b>{queueFor(crowd.get(poiId)?.wait)}</b></span></div>
      <ul className="menu menu-read">{stand.menu.map(i => <li key={i.id}><span>{i.name}</span><b>{i.price} lei</b></li>)}</ul>
      <p className="muted small">{T(`Preparare ~${stand.prepMinutes} min · actualizat acum 2 min`, `Ready in ~${stand.prepMinutes} min · updated 2 min ago`)}</p>
    </div>
  )
}

function ActivityBlock({ poiId }: { poiId: string }) {
  const a = ACTIVITY_BY_POI[poiId]
  const { scores, best } = useBest(poiId)
  if (!a) return null
  return (
    <div className="info-box" style={{ '--b': '#22d3ee' } as React.CSSProperties}>
      <div className="info-row"><span className={`status ${a.full ? 'off' : 'on'}`}>{a.full ? T('Plin', 'Full') : T('Deschis', 'Open')}</span><span>{T('Așteptare:', 'Wait:')} <b>{a.waitMinutes ? `~${a.waitMinutes} min` : T('intri acum', 'go in now')}</b></span></div>
      <p className="small">{a.how}</p>
      <p className="muted small">{T(`Încercări rămase: ${a.maxAttempts - scores.length} din ${a.maxAttempts}`, `Tries left: ${a.maxAttempts - scores.length} of ${a.maxAttempts}`)}{best !== null ? T(` · cel mai bun scor ${best}`, ` · best score ${best}`) : ''}</p>
    </div>
  )
}

function PoiSheet({ id }: { id: string }) {
  const poi = POI_BY_ID[id]
  const select = useStore(s => s.select)
  const demo = useStore(s => s.demo || s.me.source === 'demo')
  const challenge = INTRANET ? undefined : CHALLENGE_BY_POI[id]
  const won = useStore(s => s.rewards.some(r => r.challengeId === challenge?.id && r.win))
  const stamped = useStore(s => s.stamps.some(x => x.challengeId === challenge?.id && x.poiId === id))
  const food = FOOD_BY_POI[id]
  const activity = ACTIVITY_BY_POI[id]
  const now = useFestivalNow()
  const closed = !!food && food.opensAt !== undefined && now.minutes < food.opensAt
  const open = useStore(s => s.openOverlay)
  useEffect(() => {
    const st = useStore.getState()
    st.track('poi_open', { poiId: id })
    if (POI_BY_ID[id]) st.track(`cat:${POI_BY_ID[id].cat}`)
  }, [id])
  if (!poi) return null
  const c = CATEGORY[poi.cat]
  const near = nearLabel(poi)
  const start = () => { useStore.getState().track('challenge_start', { poiId: id }); useStore.getState().openChallenge(id) }
  return (
    <section className="sheet" role="dialog" aria-labelledby="poi-title" style={{ '--c': c.color } as React.CSSProperties}>
      <button className="sheet-close" onClick={() => select(null)} aria-label={T('Închide', 'Close')}>×</button>
      <h2 className="sheet-title" id="poi-title">{poi.name}</h2>
      <div className="sheet-tags"><span className="tag">{catLabel(poi.cat)}</span>{poi.sub && <span className="tag tag-ghost">{poi.sub}</span>}{poi.num ? <span className="tag tag-ghost">{T('nr.', 'no.')} {poi.num}</span> : null}{near && <span className="near">{near}</span>}</div>
      <CrowdLine poi={poi} />
      {poi.desc && <p className="sheet-desc">{poi.desc}</p>}
      {poi.cat === 'stage' && !INTRANET && <StageNow stageId={poi.id} />}
      {challenge && <SponsorChallenge poiId={poi.id} />}
      {food && <FoodBlock poiId={poi.id} />}
      {activity && <ActivityBlock poiId={poi.id} />}
      <DistanceLine to={poi.pos} />
      {poi.items && <ul className="items">{poi.items.map(i => <li key={i}>{i}</li>)}</ul>}
      <div className="sheet-actions">
        {poi.cat === 'stage' && !INTRANET && <StageActions stageId={poi.id} />}
        {challenge && (!won || challenge.type === 'stamp') && !(challenge.type === 'stamp' && (stamped || won)) && <button className="btn btn-go" onClick={start}>{challenge.type === 'stamp' ? 'Check-in la stand' : 'Începe provocarea'}</button>}
        {challenge && won && <button className="btn btn-dark" onClick={start}>Vezi codul</button>}
        {challenge && <button className="btn btn-dark" onClick={() => void sharePoi(poi.id, `${challenge.title} la ${poi.name}: ${challenge.reward}. Pe harta Nibiru.`)}><Icon name="share" size={17} />Distribuie</button>}
        {food && <button className="btn btn-go" disabled={closed} onClick={() => open({ kind: 'order', poiId: id })}>{closed ? T('Standul este închis acum', 'The stand is closed now') : T('Precomandă', 'Pre-order')}</button>}
        {activity && <button className="btn btn-go" onClick={() => open({ kind: 'play', poiId: id })}>{T('Joacă', 'Play')}</button>}
        {activity && <button className="btn btn-dark" onClick={() => open({ kind: 'board', poiId: id })}>{T('Clasament', 'Leaderboard')}</button>}
        <button className={`btn ${poi.cat === 'stage' || challenge || food || activity ? 'btn-dark' : 'btn-go'}`} onClick={() => void showRoute(poi.pos, poi.name)}><Icon name="compass" size={17} />{T('Mergi la', 'Go there')}</button>
        {demo && <button className="btn btn-ghost" onClick={() => { moveMeTo(poi.pos); select(null) }}>{T('Mută-mă aici (demo)', 'Move me here (demo)')}</button>}
      </div>
    </section>
  )
}

export function MapOverlay() {
  const selected = useStore(s => s.selected)
  const me = useStore(s => s.me)
  const fly = useStore(s => s.fly)
  const route = useStore(s => s.route)
  const routeDist = route && me.pos ? dist(me.pos, route.to) : null
  const setRoute = useStore(s => s.setRoute)
  const explore = useExplore(s => s.open)
  const setExplore = (v: boolean) => useExplore.getState().set(v)
  return (
    <>
      <PinBar />
      {!selected && !INTRANET && <NowTicker />}
      {!selected && !explore && (
        <div className="fabs">
          <button className="fab" onClick={() => fly(HOME.target, HOME.dist)} title={T('Recentrează', 'Recenter')} aria-label={T('Recentrează harta', 'Recenter the map')}><Icon name="home" size={20} /></button>
          <button className="fab" onClick={() => void locateMe()} title={T('Locația mea', 'My location')} aria-label={T('Locația mea', 'My location')}><Icon name="locate" size={20} /></button>
          <button className="explore-fab" onClick={() => setExplore(true)}><Icon name="search" size={17} />{T('Explorează', 'Explore')}</button>
        </div>
      )}
      {explore && <Explore onClose={() => setExplore(false)} />}
      {me.outside && me.source !== 'demo' && !selected && (
        <div className="hint">
          {T('Nu ești la Nibiru acum.', 'You’re not at Nibiru right now.')} <button className="link" onClick={() => void locateMe()}>{T('Pune-mă la intrare (demo)', 'Put me at the entrance (demo)')}</button>
        </div>
      )}
      {route && !selected && (
        <div className="hint hint-route">
          {T('Spre', 'To')} <b>{route.label}</b>{routeDist !== null && (routeDist < 15 ? <> · {T('ești lângă', 'you’re there')}</> : <> · {fmtDist(routeDist)} · ~{walkMinutes(routeDist)} min</>)}{' '}
          <button className="link" onClick={() => setRoute(null)}>{T('Anulează', 'Cancel')}</button>
        </div>
      )}
      {selected?.type === 'poi' && <PoiSheet id={selected.id} />}
    </>
  )
}
