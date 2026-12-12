import { useEffect, useMemo, useState } from 'react'
import { create } from 'zustand'
import { catLabel, CATEGORY, MAP_CATS, nearestPlace, POIS, type Category, type Poi } from '../data/venue'
import { dist, fmtDist, walkMinutes } from '../geo/geo'
import { useStore } from '../state/store'
import { Icon } from './Icon'
import { nearLabel } from './MapOverlay'
import { useCrowd } from '../state/crowd'
import { matches, norm, words as toWords } from '../data/search'
import { tNow as T } from '../intranet/i18n'

const DUP = POIS.reduce<Record<string, number>>((a, p) => ({ ...a, [p.name]: (a[p.name] ?? 0) + 1 }), {})

function title(p: Poi) {
  const n = DUP[p.name] > 1 ? nearestPlace(p.pos) : null
  const near = nearLabel(p) ?? (n && n.id !== p.id ? T(`lângă ${n.name}`, `near ${n.name}`) : null)
  return near ? `${p.name} ${near}` : p.name
}

export const useExplore = create<{ open: boolean; focus: boolean; set(open: boolean, focus?: boolean): void }>()(set => ({ open: false, focus: false, set: (open, focus = false) => set({ open, focus }) }))

export function Explore({ onClose, embedded = false }: { onClose?: () => void; embedded?: boolean }) {
  const focus = useExplore(s => s.focus)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<Category | null>(null)
  const me = useStore(s => s.me.pos)
  const crowd = useCrowd()
  const select = useStore(s => s.select)
  const fly = useStore(s => s.fly)
  useEffect(() => {
    if (q.trim().length < 2) return
    const t = window.setTimeout(() => useStore.getState().track('search'), 900)
    return () => window.clearTimeout(t)
  }, [q])
  const cats = useMemo(() => MAP_CATS.filter(c => POIS.some(p => p.cat === c)), [])
  const rows = useMemo(() => {
    const words = toWords(q)
    const list = POIS.filter(p => (!cat || p.cat === cat) && matches(`${title(p)} ${CATEGORY[p.cat].label} ${catLabel(p.cat)}`, words))
      .map(p => ({ p, d: me ? dist(me, p.pos) : null, c: crowd.get(p.id) }))
    const cost = (r: (typeof list)[number]) => (r.d !== null ? r.d / 75 : 0) + (cat && r.c?.wait != null ? r.c.wait : 0)
    const exact = (r: (typeof list)[number]) => (words.length && norm(r.p.name).startsWith(words.join(' ')) ? 0 : 1)
    return list.sort((a, b) => exact(a) - exact(b) || (a.d !== null || (cat && a.c) ? cost(a) - cost(b) : 0) || a.p.name.localeCompare(b.p.name, 'ro'))
  }, [q, cat, me, crowd])
  const open = (p: Poi) => {
    onClose?.()
    select({ type: 'poi', id: p.id })
    fly(p.pos, p.cat === 'stage' ? 300 : 190)
  }
  return (
    <section className={`explore ${embedded ? 'explore-embedded' : ''}`} role={embedded ? 'complementary' : 'dialog'} aria-label={T('Explorează', 'Explore')}>
      <div className="explore-head">
        <h2 className="sheet-title">{T('Explorează', 'Explore')}</h2>
        {!embedded && <button className="sheet-close" onClick={onClose} aria-label={T('Închide', 'Close')}>×</button>}
      </div>
      <label className="explore-search">
        <Icon name="search" size={16} />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={T('Caută o scenă, un stand, toalete…', 'Search a stage, a stand, toilets…')} enterKeyHint="search" autoFocus={focus && !embedded} />
      </label>
      <div className="explore-cats" role="toolbar" aria-label={T('Categorii', 'Categories')}>
        {cats.map(c => (
          <button key={c} className={`dot-chip ${cat === c ? 'on' : ''}`} style={{ '--c': CATEGORY[c].color } as React.CSSProperties} aria-pressed={cat === c} onClick={() => setCat(cat === c ? null : c)}>
            <span className="dot-chip-dot" />{catLabel(c)}
          </button>
        ))}
      </div>
      <div className="explore-count">{rows.length} {rows.length === 1 ? T('loc', 'place') : T('locuri', 'places')}{cat && crowd.size && rows.some(r => r.c?.wait != null) ? T(' · cele mai rapide primele (drum + coadă)', ' · fastest first (walk + queue)') : me ? T(' · cele mai apropiate primele', ' · closest first') : ''}</div>
      <ul className="explore-list">
        {rows.map(({ p, d, c }) => (
          <li key={p.id}>
            <button onClick={() => open(p)}>
              <span className="explore-ico" style={{ '--c': CATEGORY[p.cat].color } as React.CSSProperties}><Icon name={p.cat} size={15} /></span>
              <span className="explore-name"><b>{title(p)}</b><small>{catLabel(p.cat)}{p.num ? T(` · nr. ${p.num}`, ` · no. ${p.num}`) : ''}</small></span>
              {c && c.wait !== null && p.cat !== 'medic' && <span className={`wait-chip lvl-${c.level}`}>{c.wait < 1 ? T('liber', 'free') : T(`${c.wait}′ coadă`, `${c.wait}′ queue`)}</span>}
              {d !== null && <span className="explore-d">{fmtDist(d)}<small>{walkMinutes(d)} min</small></span>}
            </button>
          </li>
        ))}
        {!rows.length && <li className="muted center small">{T('Nimic găsit. Încearcă alt cuvânt.', 'Nothing found. Try another word.')}</li>}
      </ul>
    </section>
  )
}
