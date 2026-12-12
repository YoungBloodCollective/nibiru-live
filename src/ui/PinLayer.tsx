import { useDesktop } from './useDesktop'
import { useEffect, useState } from 'react'
import { CATEGORY, POIS, type Poi } from '../data/venue'
import { Icon } from './Icon'
import { useCrowd, type CrowdInfo } from '../state/crowd'
import { anchorRef } from '../scene/overlay'
import { useStore } from '../state/store'
import { useSquad } from '../state/squad'
import { ago } from './GascaPanel'

const BIG: Record<string, string> = { 'nib-155': 'Main Stage', 'nib-350': 'Center Stage', 'nib-405': 'Dome Stage' }

function PoiPin({ poi, crowd }: { poi: Poi; crowd?: CrowdInfo }) {
  const select = useStore(s => s.select)
  const fly = useStore(s => s.fly)
  const selected = useStore(s => s.selected?.type === 'poi' && s.selected.id === poi.id)
  const c = CATEGORY[poi.cat]
  const big = BIG[poi.id]
  return (
    <div className="anchor" ref={anchorRef(`poi:${poi.id}`, poi.pos[0], big ? 30 : 5, poi.pos[1])}>
      <button
        className={`tpin ${big ? 'tpin-big' : ''} ${selected ? 'tpin-on' : ''} ${poi.campaign ? 'tpin-promo' : ''}`}
        style={{ '--c': c.color } as React.CSSProperties}
        onClick={() => { select({ type: 'poi', id: poi.id }); fly(poi.pos, big ? 300 : 190) }}
        aria-label={poi.name}
      >
        <span className="tpin-head"><span className="tpin-ico"><Icon name={poi.cat} size={big ? 22 : 18} /></span></span>
        {(big || selected) && <span className="tpin-label">{selected ? poi.name : big}</span>}
        {crowd && crowd.wait !== null && <span className={`tpin-wait lvl-${crowd.level}`}>{crowd.wait < 1 ? '0′' : `${crowd.wait}′`}</span>}
        {crowd && crowd.wait === null && crowd.level !== 'ok' && <span className={`tpin-wait lvl-${crowd.level}`}>plin</span>}
      </button>
    </div>
  )
}

export function PinLayer() {
  const filters = useStore(s => s.filters)
  const me = useStore(s => s.me)
  const tab = useStore(s => s.tab)
  const desk = useDesktop()
  const lod = useStore(s => s.lod)
  const crowd = useCrowd()
  const friends = useSquad(s => s.friends)
  const [, tick] = useState(0)
  useEffect(() => {
    const t = window.setInterval(() => tick(x => x + 1), 15000)
    return () => window.clearInterval(t)
  }, [])
  const selectedId = useStore(s => s.selected?.id ?? null)
  const shown = POIS.filter(p => p.id === selectedId || filters.includes(p.cat))
  return (
    <div className={`pin-layer ${tab !== 'map' && !desk ? 'pin-layer-dim' : ''}`} data-lod={lod} aria-label="Puncte pe hartă">
      {shown.map(p => <PoiPin key={p.id} poi={p} crowd={crowd.get(p.id)} />)}
      {Object.values(friends).filter(f => !f.hidden).map(f => (
        <div key={f.id} className="anchor" ref={anchorRef(`friend:${f.id}`, f.pos[0], 10, f.pos[1], f.vel && f.rx ? { vx: f.vel[0], vz: f.vel[1], t0: f.rx } : undefined)}>
          <button className={`friend ${Date.now() - f.ts > 5 * 60 * 1000 ? 'friend-stale' : ''}`} style={{ '--c': f.color } as React.CSSProperties} onClick={() => useStore.getState().fly(f.pos, 220)} aria-label={`${f.nick}, ${ago(f.ts)}`}>
            <span className="friend-av">{[...f.nick][0]?.toUpperCase()}</span>
            <span className="friend-meta"><b>{f.nick}</b><small>{ago(f.ts)}</small></span>
          </button>
        </div>
      ))}
      {me.pos && (
        <div className="anchor" ref={anchorRef('me', me.pos[0], 8, me.pos[1])}>
          <div className="me-tag">Tu{me.source === 'demo' ? ' (demo)' : ''}</div>
        </div>
      )}
    </div>
  )
}
