import { useEffect, useRef, useState } from 'react'
import { CHALLENGE_BY_POI, rewardCode } from '../data/challenges'
import { POI_BY_ID } from '../data/venue'
import { useStore } from '../state/store'
import { Wheel, wheelRotation } from './Wheel'

type Phase = 'checkin' | 'ready' | 'spinning' | 'done'

export function ChallengeSheet({ poiId }: { poiId: string }) {
  const c = CHALLENGE_BY_POI[poiId]
  const poi = POI_BY_ID[poiId]
  const close = () => useStore.getState().openChallenge(null)
  const [phase, setPhase] = useState<Phase>('checkin')
  const [rotation, setRotation] = useState(0)
  const [result, setResult] = useState<{ label: string; code: string; win: boolean } | null>(null)
  const stamps = useStore(s => s.stamps).filter(x => x.challengeId === c?.id)
  const won = useStore(s => s.rewards.find(r => r.challengeId === c?.id && r.win))
  const title = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    title.current?.focus()
    const t = window.setTimeout(() => {
      if (c?.type === 'stamp') {
        const st = useStore.getState()
        const added = st.addStamp({ challengeId: c.id, poiId, ts: Date.now() })
        const total = useStore.getState().stamps.filter(x => x.challengeId === c.id).length
        if (added && total >= (c.requiredStamps ?? 3)) {
          st.addReward({ challengeId: c.id, poiId, label: c.reward, code: c.rewardCode, win: true, ts: Date.now() })
          st.track('challenge_complete', { poiId, detail: c.rewardCode })
          st.showToast(`Ai câștigat ${c.reward}. Cod: ${c.rewardCode}.`)
        } else if (added) st.showToast(`Stampilă ${total} din ${c.requiredStamps ?? 3}.`)
        setPhase('done')
      } else setPhase('ready')
    }, 1000)
    return () => window.clearTimeout(t)
  }, [c, poiId])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!c || !poi) return null

  const spin = () => {
    const st = useStore.getState()
    const n = st.spin(c.id)
    const segs = c.segments ?? []
    const idx = n === 1 ? 0 : Math.floor(Math.random() * segs.length)
    const seg = segs[idx]
    setRotation(r => r - (r % 360) + wheelRotation(idx, segs.length))
    setPhase('spinning')
    window.setTimeout(() => {
      const code = seg.isWin ? rewardCode(c, seg.label) : ''
      setResult({ label: seg.label, code, win: seg.isWin })
      if (seg.isWin) {
        st.addReward({ challengeId: c.id, poiId, label: seg.label, code, win: true, ts: Date.now() })
        st.track('challenge_complete', { poiId, detail: code })
        st.showToast(`Ai câștigat ${seg.label}. Cod: ${code}.`)
      }
      setPhase('done')
    }, 3100)
  }

  const need = c.requiredStamps ?? 3
  return (
    <section className="sheet challenge" role="dialog" aria-labelledby="ch-title" style={{ '--c': '#ffb86b' } as React.CSSProperties}>
      <button className="sheet-close" onClick={close} aria-label="Închide">×</button>
      <div className="sheet-tags"><span className="tag" style={{ background: '#ffb86b' }}>Provocare</span><span className="tag tag-ghost">{poi.name}</span></div>
      <h2 className="sheet-title" id="ch-title" ref={title} tabIndex={-1}>{c.title}</h2>
      {phase === 'checkin' && <div className="checkin"><span className="spinner" aria-hidden />Check-in la stand…</div>}
      {c.type === 'wheel' && phase !== 'checkin' && (
        <>
          {won && phase !== 'done' ? (
            <div className="reward"><b>Ai completat provocarea.</b><span>{won.label}</span><code>{won.code}</code></div>
          ) : (
            <Wheel segments={c.segments ?? []} rotation={rotation} spinning={phase === 'spinning'} />
          )}
          {phase === 'done' && result && (
            result.win
              ? <div className="reward"><b>Ai câștigat</b><span>{result.label}</span><code>{result.code}</code><small>Arată codul la stand. L-am pus în plan.</small></div>
              : <div className="reward reward-miss"><b>De data asta nu.</b><span>Mai încearcă.</span></div>
          )}
          <div className="sheet-actions">
            {phase === 'ready' && !won && <button className="btn btn-go" onClick={spin}>Învârte</button>}
            {phase === 'done' && result && !result.win && <button className="btn btn-go" onClick={() => setPhase('ready')}>Mai încearcă</button>}
            {(phase === 'done' || won) && <button className="btn btn-dark" onClick={() => { close(); useStore.getState().setTab('plan') }}>Vezi planul</button>}
            {(phase === 'done' || won) && <button className="btn btn-dark" onClick={close}>Am înțeles</button>}
          </div>
        </>
      )}
      {c.type === 'stamp' && phase === 'done' && (
        <>
          <div className="stamps" aria-label={`${stamps.length} din ${need} stampile`}>
            {c.poiIds.map(id => {
              const has = stamps.some(s => s.poiId === id)
              return <div key={id} className={`stamp ${has ? 'on' : ''}`}><span>{has ? 'OK' : ''}</span><small>{POI_BY_ID[id]?.name}</small></div>
            })}
          </div>
          {won
            ? <div className="reward"><b>Ai câștigat</b><span>{won.label}</span><code>{won.code}</code></div>
            : <p className="muted">Mai ai {need - stamps.length} {need - stamps.length === 1 ? 'stampilă' : 'stampile'}. Mergi la celelalte standuri Lidl și fă check-in.</p>}
          <div className="sheet-actions">
            <button className="btn btn-dark" onClick={() => { close(); useStore.getState().setTab('plan') }}>Vezi planul</button>
            <button className="btn btn-dark" onClick={close}>Am înțeles</button>
          </div>
        </>
      )}
    </section>
  )
}
