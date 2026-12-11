import { useEffect, useRef, useState } from 'react'
import { FOOD_BY_POI, pickupTime } from '../data/food'
import { festivalNow, fmtTime } from '../data/lineup'
import { POI_BY_ID } from '../data/venue'
import { useCrowd } from '../state/crowd'
import { useStore } from '../state/store'

export function queueFor(wait: number | null | undefined) {
  const w = wait ?? 5
  return w < 5 ? 'sub 5 min' : `${w}-${w + 5} min`
}

export function OrderSheet({ poiId }: { poiId: string }) {
  const stand = FOOD_BY_POI[poiId]
  const poi = POI_BY_ID[poiId]
  const crowd = useCrowd()
  const [qty, setQty] = useState<Record<string, number>>(() => (stand ? { [stand.menu[0].id]: 1 } : {}))
  const title = useRef<HTMLHeadingElement>(null)
  const close = () => useStore.getState().openOverlay(null)
  useEffect(() => {
    title.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  if (!stand || !poi) return null
  const now = festivalNow()
  const wait = crowd.get(poiId)?.wait ?? 5
  const pickup = pickupTime(now.minutes, wait, stand.prepMinutes)
  const items = stand.menu.filter(i => qty[i.id]).map(i => ({ id: i.id, name: i.name, qty: qty[i.id], price: i.price }))
  const total = items.reduce((a, i) => a + i.qty * i.price, 0)
  const step = (id: string, d: number) => setQty(q => ({ ...q, [id]: Math.max(0, Math.min(9, (q[id] ?? 0) + d)) }))
  const confirm = () => {
    const st = useStore.getState()
    st.addOrder({ id: `o-${Date.now().toString(36)}`, poiId, items, total, pickup, day: now.day, ts: Date.now() })
    st.showToast(`Comandă confirmată. Ridici la ${fmtTime(pickup)}.`)
    close()
  }
  return (
    <section className="sheet challenge" role="dialog" aria-labelledby="order-title" style={{ '--c': '#ff7a45' } as React.CSSProperties}>
      <button className="sheet-close" onClick={close} aria-label="Închide">×</button>
      <div className="sheet-tags"><span className="tag" style={{ background: '#ff7a45' }}>Precomandă</span><span className="tag tag-ghost">{poi.name}</span></div>
      <h2 className="sheet-title" id="order-title" ref={title} tabIndex={-1}>Ce comanzi?</h2>
      <ul className="menu">
        {stand.menu.map(i => (
          <li key={i.id}>
            <div><b>{i.name}</b><small>{i.price} lei</small></div>
            <div className="qty">
              <button className="icon-btn" aria-label={`Scade ${i.name}`} onClick={() => step(i.id, -1)} disabled={!qty[i.id]}>−</button>
              <span aria-live="polite">{qty[i.id] ?? 0}</span>
              <button className="icon-btn" aria-label={`Adaugă ${i.name}`} onClick={() => step(i.id, 1)}>+</button>
            </div>
          </li>
        ))}
      </ul>
      <div className="order-sum">
        <span>Total <b>{total} lei</b></span>
        <span>Ridici la <b>{fmtTime(pickup)}</b></span>
      </div>
      <p className="muted small">Plătești la stand. Coadă {queueFor(wait)} + {stand.prepMinutes} min preparare.</p>
      <div className="sheet-actions">
        <button className="btn btn-go" disabled={!items.length} onClick={confirm}>Confirmă comanda</button>
      </div>
    </section>
  )
}
