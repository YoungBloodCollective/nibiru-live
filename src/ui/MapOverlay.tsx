import { CATEGORY, MAP_CATS, nearestPlace, POI_BY_ID, type Poi } from '../data/venue'
import { bearingLabel, dist, fmtDist, walkMinutes, type XZ } from '../geo/geo'
import { locateMe, moveMeTo } from '../state/location'
import { fmtTime, stageNowNext } from '../data/lineup'
import { useFestivalNow } from './ProgramPanel'
import { useStore } from '../state/store'
import { HOME } from '../scene/home'
import { Icon } from './Icon'
import { Explore, useExplore } from './Explore'
import { fasterAlternative, fmtPeople, LEVEL_LABEL, STAGE_LEVEL_LABEL, useCrowd } from '../state/crowd'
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
    <div className="pinbar" role="toolbar" aria-label="Ce vezi pe hartă">
      <div className="viewtoggle" role="group" aria-label="Mod hartă">
        <button className={view === '3d' ? 'on' : ''} aria-pressed={view === '3d'} onClick={() => setView('3d')}>3D</button>
        <button className={view === '2d' ? 'on' : ''} aria-pressed={view === '2d'} onClick={() => setView('2d')}>2D</button>
      </div>
      {MAP_CATS.map(c => {
        const on = filters.includes(c)
        return (
          <button key={c} className={`pinbar-btn ${on ? 'on' : ''}`} style={{ '--c': CATEGORY[c].color } as React.CSSProperties} onClick={() => toggle(c)} aria-pressed={on} aria-label={CATEGORY[c].label} title={CATEGORY[c].label}>
            <Icon name={c} size={17} />
          </button>
        )
      })}
    </div>
  )
}

function DistanceLine({ to }: { to: XZ }) {
  const me = useStore(s => s.me.pos)
  if (!me) return <p className="muted">Nu știu încă unde ești. <button className="link" onClick={() => void locateMe()}>Activează locația</button></p>
  const d = dist(me, to)
  if (d < 15) return <p className="dist"><b>Ești chiar lângă.</b></p>
  return <p className="dist"><b>{fmtDist(d)}</b> spre {bearingLabel(me, to)} · ~{walkMinutes(d)} min pe jos</p>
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

export async function sharePoi(id: string, text: string) {
  const st = useStore.getState()
  const url = `${location.origin}/#/poi/${id}`
  if (navigator.share) {
    try {
      await navigator.share({ title: POI_BY_ID[id]?.name, text, url })
      st.track('share', { poiId: id })
    } catch (e) {
      if ((e as Error).name !== 'AbortError') st.showToast('Nu am putut deschide distribuirea.')
    }
    return
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`)
    st.track('share', { poiId: id })
    st.showToast('Link copiat. Îl poți trimite prietenilor.')
  } catch {
    st.showToast(url)
  }
}

export function nearLabel(poi: Poi) {
  if (!GENERIC.has(poi.cat) || poi.num) return null
  const n = nearestPlace(poi.pos)
  return n.id === poi.id ? null : `lângă ${n.name}`
}

function StageNow({ stageId }: { stageId: string }) {
  const now = useFestivalNow()
  const { current, next } = stageNowNext(stageId, now)
  if (!current && !next) return <p className="muted small">Programul nu este disponibil încă.</p>
  return (
    <div className="stage-now">
      {current && <div><span className="live-dot">ACUM</span><b>{current.artist}</b><small>până la {fmtTime(current.end)} · {current.genre}</small></div>}
      {next && <div><span className="next-tag">urmează</span><b>{next.artist}</b><small>la {fmtTime(next.start)} · {next.genre}</small></div>}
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
          useStore.getState().showToast(set ? 'Reminder șters.' : `Reminder setat pentru ${fmtTime(next.start)}.`)
        }}>{set ? `Reminder setat · ${fmtTime(next.start)}` : `Pune reminder · ${next.artist}`}</button>
      )}
      <button className="btn btn-dark" onClick={() => openProgram(stageId)}>Vezi programul</button>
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
        <b>{stage ? STAGE_LEVEL_LABEL[info.level] : LEVEL_LABEL[info.level]}</b>
        <span>{fmtPeople(info.people)}{!stage ? ` · ${info.wait! < 1 ? 'fără coadă' : `~${info.wait} min la coadă`}` : poi.cat === 'stage' ? ' în fața scenei' : ''}</span>
      </div>
      {alt && (
        <button className="crowd-alt" onClick={() => { select({ type: 'poi', id: alt.p.id }); fly(alt.p.pos, 190) }}>
          Mai repede: <b>{nearLabel(alt.p) ? `${CATEGORY[alt.p.cat].label} ${nearLabel(alt.p)}` : alt.p.name}</b> · {alt.wait < 1 ? 'fără coadă' : `${alt.wait} min coadă`} + {Math.max(1, Math.round(alt.walk))} min pe jos →
        </button>
      )}
      <small className="crowd-src">{info.source === 'live' ? 'Estimare din telefoanele din jur (anonim)' : 'Estimare demo. La festival vine din telefoanele din jur.'}</small>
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
      <div className="info-row"><span className={`status ${closed ? 'off' : 'on'}`}>{closed ? `Închis · deschide la ${fmtTime(stand.opensAt!)}` : 'Deschis'}</span><span>Coadă estimată: <b>{queueFor(crowd.get(poiId)?.wait)}</b></span></div>
      <ul className="menu menu-read">{stand.menu.map(i => <li key={i.id}><span>{i.name}</span><b>{i.price} lei</b></li>)}</ul>
      <p className="muted small">Preparare ~{stand.prepMinutes} min · actualizat acum 2 min</p>
    </div>
  )
}

function ActivityBlock({ poiId }: { poiId: string }) {
  const a = ACTIVITY_BY_POI[poiId]
  const { scores, best } = useBest(poiId)
  if (!a) return null
  return (
    <div className="info-box" style={{ '--b': '#22d3ee' } as React.CSSProperties}>
      <div className="info-row"><span className={`status ${a.full ? 'off' : 'on'}`}>{a.full ? 'Plin' : 'Deschis'}</span><span>Așteptare: <b>{a.waitMinutes ? `~${a.waitMinutes} min` : 'intri acum'}</b></span></div>
      <p className="small">{a.how}</p>
      <p className="muted small">Încercări rămase: {a.maxAttempts - scores.length} din {a.maxAttempts}{best !== null ? ` · cel mai bun scor ${best}` : ''}</p>
    </div>
  )
}

function PoiSheet({ id }: { id: string }) {
  const poi = POI_BY_ID[id]
  const select = useStore(s => s.select)
  const demo = useStore(s => s.demo || s.me.source === 'demo')
  const challenge = CHALLENGE_BY_POI[id]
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
      <button className="sheet-close" onClick={() => select(null)} aria-label="Închide">×</button>
      <h2 className="sheet-title" id="poi-title">{poi.name}</h2>
      <div className="sheet-tags"><span className="tag">{c.label}</span>{poi.sub && <span className="tag tag-ghost">{poi.sub}</span>}{poi.num ? <span className="tag tag-ghost">nr. {poi.num}</span> : null}{near && <span className="near">{near}</span>}</div>
      <CrowdLine poi={poi} />
      {poi.desc && <p className="sheet-desc">{poi.desc}</p>}
      {poi.cat === 'stage' && <StageNow stageId={poi.id} />}
      {challenge && <SponsorChallenge poiId={poi.id} />}
      {food && <FoodBlock poiId={poi.id} />}
      {activity && <ActivityBlock poiId={poi.id} />}
      <DistanceLine to={poi.pos} />
      {poi.items && <ul className="items">{poi.items.map(i => <li key={i}>{i}</li>)}</ul>}
      <div className="sheet-actions">
        {poi.cat === 'stage' && <StageActions stageId={poi.id} />}
        {challenge && (!won || challenge.type === 'stamp') && !(challenge.type === 'stamp' && (stamped || won)) && <button className="btn btn-go" onClick={start}>{challenge.type === 'stamp' ? 'Check-in la stand' : 'Începe provocarea'}</button>}
        {challenge && won && <button className="btn btn-dark" onClick={start}>Vezi codul</button>}
        {challenge && <button className="btn btn-dark" onClick={() => void sharePoi(poi.id, `${challenge.title} la ${poi.name}: ${challenge.reward}. Pe harta Nibiru.`)}><Icon name="share" size={17} />Distribuie</button>}
        {food && <button className="btn btn-go" disabled={closed} onClick={() => open({ kind: 'order', poiId: id })}>{closed ? 'Standul este închis acum' : 'Precomandă'}</button>}
        {activity && <button className="btn btn-go" onClick={() => open({ kind: 'play', poiId: id })}>Joacă</button>}
        {activity && <button className="btn btn-dark" onClick={() => open({ kind: 'board', poiId: id })}>Clasament</button>}
        <button className={`btn ${poi.cat === 'stage' || challenge || food || activity ? 'btn-dark' : 'btn-go'}`} onClick={() => void showRoute(poi.pos, poi.name)}><Icon name="compass" size={17} />Mergi la</button>
        {demo && <button className="btn btn-ghost" onClick={() => { moveMeTo(poi.pos); select(null) }}>Mută-mă aici (demo)</button>}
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
      {!selected && <NowTicker />}
      {!selected && !explore && (
        <div className="fabs">
          <button className="fab" onClick={() => fly(HOME.target, HOME.dist)} title="Recentrează" aria-label="Recentrează harta"><Icon name="home" size={20} /></button>
          <button className="fab" onClick={() => void locateMe()} title="Locația mea" aria-label="Locația mea"><Icon name="locate" size={20} /></button>
          <button className="explore-fab" onClick={() => setExplore(true)}><Icon name="search" size={17} />Explorează</button>
        </div>
      )}
      {explore && <Explore onClose={() => setExplore(false)} />}
      {me.outside && me.source !== 'demo' && !selected && (
        <div className="hint">
          Nu ești la Nibiru acum. <button className="link" onClick={() => void locateMe()}>Pune-mă la intrare (demo)</button>
        </div>
      )}
      {route && !selected && (
        <div className="hint hint-route">
          Spre <b>{route.label}</b>{routeDist !== null && (routeDist < 15 ? <> · ești lângă</> : <> · {fmtDist(routeDist)} · ~{walkMinutes(routeDist)} min</>)}{' '}
          <button className="link" onClick={() => setRoute(null)}>Anulează</button>
        </div>
      )}
      {selected?.type === 'poi' && <PoiSheet id={selected.id} />}
    </>
  )
}
