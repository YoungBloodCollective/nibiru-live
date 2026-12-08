import { CATEGORY, MAP_CATS, nearestPlace, POI_BY_ID, STAGE_IDS, type Poi } from '../data/venue'
import { bearingLabel, dist, fmtDist, walkMinutes, type XZ } from '../geo/geo'
import { locateMe, moveMeTo } from '../state/location'
import { fmtTime, LINEUP, stageNowNext } from '../data/lineup'
import { useFestivalNow } from './ProgramPanel'
import { useStore } from '../state/store'
import { HOME } from '../scene/home'
import { Icon } from './Icon'
import { Explore } from './Explore'
import { fasterAlternative, fmtPeople, LEVEL_LABEL, STAGE_LEVEL_LABEL, useCrowd } from '../state/crowd'
import { useState } from 'react'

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

export function nearLabel(poi: Poi) {
  if (!GENERIC.has(poi.cat) || poi.num) return null
  const n = nearestPlace(poi.pos)
  return n.id === poi.id ? null : `lângă ${n.name}`
}

function StageNow({ stageId }: { stageId: string }) {
  const now = useFestivalNow()
  const setTab = useStore(s => s.setTab)
  const { current, next } = stageNowNext(stageId, now)
  if (!current && !next) return <p className="muted small">Nimic programat azi aici.</p>
  return (
    <div className="stage-now">
      {current && <div><span className="live-dot">LIVE</span><b>{current.artist}</b><small>până la {fmtTime(current.end)}</small></div>}
      {next && <div><span className="next-tag">urmează</span><b>{next.artist}</b><small>la {fmtTime(next.start)}</small></div>}
      <button className="link" onClick={() => setTab('program')}>Tot programul</button>
    </div>
  )
}

function LiveStrip() {
  const now = useFestivalNow()
  const setTab = useStore(s => s.setTab)
  const live = LINEUP.filter(s => s.day === now.day && s.start <= now.minutes && now.minutes < s.end && STAGE_IDS.includes(s.stageId)).sort((a, b) => STAGE_IDS.indexOf(a.stageId) - STAGE_IDS.indexOf(b.stageId))
  if (!live.length) return null
  const main = live[0]
  return (
    <button className="live-pill" onClick={() => setTab('program')}>
      <span className="live-dot">LIVE</span>
      <span className="live-pill-text"><b>{main.artist}</b> pe {POI_BY_ID[main.stageId]?.name}{live.length > 1 ? ` · +${live.length - 1} scene` : ''}</span>
    </button>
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

function PoiSheet({ id }: { id: string }) {
  const poi = POI_BY_ID[id]
  const select = useStore(s => s.select)
  const demo = useStore(s => s.demo || s.me.source === 'demo')
  if (!poi) return null
  const c = CATEGORY[poi.cat]
  const near = nearLabel(poi)
  return (
    <section className="sheet" style={{ '--c': c.color } as React.CSSProperties}>
      <button className="sheet-close" onClick={() => select(null)} aria-label="Închide">×</button>
      <h2 className="sheet-title">{poi.name}</h2>
      <div className="sheet-tags"><span className="tag">{c.label}</span>{poi.sub && <span className="tag tag-ghost">{poi.sub}</span>}{poi.num ? <span className="tag tag-ghost">nr. {poi.num}</span> : null}{near && <span className="near">{near}</span>}</div>
      <CrowdLine poi={poi} />
      {poi.desc && <p className="sheet-desc">{poi.desc}</p>}
      {poi.cat === 'stage' && <StageNow stageId={poi.id} />}
      <DistanceLine to={poi.pos} />
      {poi.items && <ul className="items">{poi.items.map(i => <li key={i}>{i}</li>)}</ul>}
      <div className="sheet-actions">
        <button className="btn btn-go" onClick={() => void showRoute(poi.pos, poi.name)}><Icon name="compass" size={17} />Mergi la</button>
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
  const [explore, setExplore] = useState(false)
  return (
    <>
      <PinBar />
      {!selected && <LiveStrip />}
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
