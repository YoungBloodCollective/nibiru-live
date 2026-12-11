import { useEffect, useRef, useState } from 'react'
import { ACTIVITY_BY_POI, type Activity } from '../data/activities'
import { POI_BY_ID } from '../data/venue'
import { useStore } from '../state/store'
import { Wheel, wheelRotation } from './Wheel'

const EMPTY: number[] = []

export function useBest(poiId: string) {
  const scores = useStore(s => s.scores[poiId] ?? EMPTY)
  return { scores, best: scores.length ? Math.max(...scores) : null }
}

export function board(a: Activity, best: number | null) {
  const rows = [...a.seed.map(r => ({ ...r, me: false }))]
  if (best !== null) rows.push({ name: 'Tu', score: best, me: true })
  rows.sort((x, y) => y.score - x.score || Number(y.me) - Number(x.me))
  return rows.map((r, i) => ({ ...r, rank: i + 1 }))
}

function Basket({ onDone }: { onDone: (score: number) => void }) {
  const [pos, setPos] = useState(0)
  const [throws, setThrows] = useState<number[]>([])
  const [left, setLeft] = useState(10)
  const start = useRef(performance.now())
  const done = useRef(false)
  useEffect(() => {
    let raf = 0
    const loop = (t: number) => {
      const el = (t - start.current) / 1000
      setPos(0.5 + 0.5 * Math.sin(el * 2.6))
      setLeft(Math.max(0, Math.ceil(10 - el)))
      if (el >= 10 && !done.current) {
        done.current = true
        onDone(0)
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [onDone])
  const shoot = () => {
    if (done.current) return
    const d = Math.abs(pos - 0.5)
    const pts = d < 0.06 ? 100 : d < 0.16 ? 50 : 0
    const next = [...throws, pts]
    setThrows(next)
    if (next.length >= 3) {
      done.current = true
      onDone(next.reduce((a, b) => a + b, 0))
    }
  }
  return (
    <div className="basket">
      <div className="basket-track" aria-hidden>
        <div className="basket-hoop" />
        <div className="basket-ball" style={{ left: `${pos * 100}%` }} />
      </div>
      <div className="basket-meta"><span>{left}s</span><span>{throws.map((t, i) => <b key={i} className={t ? 'hit' : 'miss'}>{t}</b>)}</span><span>{3 - throws.length} aruncări</span></div>
      <button className="btn btn-go btn-block" onClick={shoot}>Aruncă</button>
    </div>
  )
}

function Quiz({ a, onDone }: { a: Activity; onDone: (score: number) => void }) {
  const [i, setI] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const q = a.quiz![i]
  const pick = (k: number) => {
    if (picked !== null) return
    setPicked(k)
    const s = score + (k === q.answer ? 100 : 0)
    setScore(s)
    window.setTimeout(() => {
      if (i + 1 >= a.quiz!.length) onDone(s)
      else { setI(i + 1); setPicked(null) }
    }, 700)
  }
  return (
    <div className="quiz">
      <p className="muted small">Întrebarea {i + 1} din {a.quiz!.length}</p>
      <h3 className="quiz-q">{q.q}</h3>
      <div className="quiz-options">
        {q.options.map((o, k) => (
          <button key={o} className={`btn ${picked === null ? 'btn-dark' : k === q.answer ? 'quiz-ok' : k === picked ? 'quiz-bad' : 'btn-dark'}`} onClick={() => pick(k)}>{o}</button>
        ))}
      </div>
    </div>
  )
}

function DuckWheel({ a, onDone }: { a: Activity; onDone: (score: number) => void }) {
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const spin = () => {
    const segs = a.segments!
    const idx = Math.floor(Math.random() * segs.length)
    setRotation(r => r - (r % 360) + wheelRotation(idx, segs.length))
    setSpinning(true)
    window.setTimeout(() => onDone(segs[idx].points), 3100)
  }
  return (
    <>
      <Wheel segments={a.segments!} rotation={rotation} spinning={spinning} />
      <div className="sheet-actions">{!spinning && <button className="btn btn-go" onClick={spin}>Prinde o rățușcă</button>}</div>
    </>
  )
}

export function ActivitySheet({ poiId, view }: { poiId: string; view: 'play' | 'board' }) {
  const a = ACTIVITY_BY_POI[poiId]
  const poi = POI_BY_ID[poiId]
  const { scores, best } = useBest(poiId)
  const [phase, setPhase] = useState<'intro' | 'play' | 'done' | 'board'>(view === 'board' ? 'board' : 'intro')
  const [last, setLast] = useState(0)
  const [round, setRound] = useState(0)
  const title = useRef<HTMLHeadingElement>(null)
  const close = () => useStore.getState().openOverlay(null)
  useEffect(() => {
    title.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  if (!a || !poi) return null
  const left = a.maxAttempts - scores.length
  const play = () => {
    useStore.getState().track('activity_join', { poiId })
    setRound(r => r + 1)
    setPhase('play')
  }
  const finish = (score: number) => {
    useStore.getState().addScore(poiId, score)
    useStore.getState().track('activity_complete', { poiId, detail: String(score) })
    setLast(score)
    setPhase('done')
  }
  const rows = board(a, best)
  const myRank = rows.find(r => r.me)?.rank
  return (
    <section className="sheet challenge" role="dialog" aria-labelledby="act-title" style={{ '--c': '#22d3ee' } as React.CSSProperties}>
      <button className="sheet-close" onClick={close} aria-label="Închide">×</button>
      <div className="sheet-tags"><span className="tag" style={{ background: '#22d3ee' }}>{phase === 'board' ? 'Clasament' : 'Activitate'}</span><span className="tag tag-ghost">{poi.name}</span></div>
      <h2 className="sheet-title" id="act-title" ref={title} tabIndex={-1}>{a.title}</h2>
      {phase === 'intro' && (
        <>
          <p className="sheet-desc">{a.how}</p>
          <p className="muted small">Încercări rămase: <b>{left}</b> din {a.maxAttempts}{best !== null ? ` · cel mai bun scor ${best}` : ''}</p>
          <div className="sheet-actions">
            <button className="btn btn-go" disabled={left <= 0} onClick={play}>{left > 0 ? 'Joacă' : 'Ai folosit toate încercările'}</button>
            <button className="btn btn-dark" onClick={() => setPhase('board')}>Clasament</button>
          </div>
        </>
      )}
      {phase === 'play' && a.type === 'basketball' && <Basket key={round} onDone={finish} />}
      {phase === 'play' && a.type === 'quiz' && <Quiz key={round} a={a} onDone={finish} />}
      {phase === 'play' && a.type === 'wheel' && <DuckWheel key={round} a={a} onDone={finish} />}
      {phase === 'done' && (
        <>
          <div className="reward"><b>Scorul tău</b><span>{last} puncte</span>{myRank && <small>Ai intrat pe locul {myRank} în clasament.</small>}</div>
          <div className="sheet-actions">
            {left > 0 && <button className="btn btn-go" onClick={play}>Joacă din nou ({left} încercări)</button>}
            <button className="btn btn-dark" onClick={() => setPhase('board')}>Clasament</button>
            <button className="btn btn-dark" onClick={close}>Am înțeles</button>
          </div>
        </>
      )}
      {phase === 'board' && (
        <>
          <ol className="board">
            {rows.map(r => (
              <li key={`${r.name}-${r.score}`} className={r.me ? 'me' : ''}><span>{r.rank}</span><b>{r.name}</b><em>{r.score}</em></li>
            ))}
          </ol>
          <p className="muted small">Clasament local, doar pe telefonul tău.</p>
          <div className="sheet-actions">
            {left > 0 && <button className="btn btn-go" onClick={play}>Joacă</button>}
            <button className="btn btn-dark" onClick={close}>Am înțeles</button>
          </div>
        </>
      )}
    </section>
  )
}
