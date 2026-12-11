import { useEffect, useRef, useState, type CSSProperties } from 'react'

type Node = { x: number; y: number; w: number; h: number; c: string; kicker: string; title: string; text: string; chips?: string[] }

const N: Record<string, Node> = {
  data: { x: 560, y: 268, w: 380, h: 104, c: '#aaa3c2', kicker: 'Date existente Nibiru', title: '', text: 'Harta, locațiile și programul scenelor' },
  me: { x: 96, y: 470, w: 330, h: 220, c: '#7dff4f', kicker: 'Vizitatorul', title: 'Telefonul', text: 'Harta oficială, deschisă din link sau QR. Fără cont și fără app nouă.' },
  live: { x: 560, y: 470, w: 380, h: 220, c: '#ffa0d1', kicker: 'Stratul nou', title: 'Nibiru Live', text: 'Carduri, plan, provocări, precomenzi. Un widget în harta existentă.', chips: ['DataSource', 'EventSink'] },
  api: { x: 1060, y: 470, w: 290, h: 220, c: '#b44de6', kicker: 'Backend Nibiru', title: 'API-ul hărții', text: 'Primește evenimente anonime și le trimite mai departe.' },
  stand: { x: 1530, y: 300, w: 294, h: 156, c: '#ffb547', kicker: 'Tableta de la stand', title: 'Comenzi', text: 'Ce vine și când, cu ora de ridicare.' },
  sponsor: { x: 1530, y: 502, w: 294, h: 156, c: '#ff6fbf', kicker: 'Dashboard sponsor', title: 'Interacțiuni', text: 'Check-in-uri, coduri, lead-uri.' },
  org: { x: 1530, y: 704, w: 294, h: 156, c: '#2ff3ff', kicker: 'Organizator', title: 'Flux', text: 'Aglomerație și conversie, live.' },
}

const mid = (n: Node, side: 'l' | 'r' | 't' | 'b') => side === 'l' ? [n.x, n.y + n.h / 2] : side === 'r' ? [n.x + n.w, n.y + n.h / 2] : side === 't' ? [n.x + n.w / 2, n.y] : [n.x + n.w / 2, n.y + n.h]

function curve(a: number[], b: number[]) {
  const dx = (b[0] - a[0]) / 2
  return `M${a[0]},${a[1]} C${a[0] + dx},${a[1]} ${b[0] - dx},${b[1]} ${b[0]},${b[1]}`
}

const EDGES: { d: string; c: string; label: string; lx: number; ly: number }[] = [
  { d: curve(mid(N.me, 'r'), mid(N.live, 'l')), c: '#7dff4f', label: 'tap-uri', lx: 493, ly: 544 },
  { d: `M${mid(N.data, 'b')[0]},${N.data.y + N.data.h} V${N.live.y}`, c: '#aaa3c2', label: 'hartă, program, cozi', lx: 750, ly: 421 },
  { d: curve(mid(N.live, 'r'), mid(N.api, 'l')), c: '#ffa0d1', label: 'evenimente', lx: 1000, ly: 544 },
  { d: curve(mid(N.api, 'r'), mid(N.stand, 'l')), c: '#ffb547', label: 'comenzi', lx: 1440, ly: 430 },
  { d: curve(mid(N.api, 'r'), mid(N.sponsor, 'l')), c: '#ff6fbf', label: 'check-in, coduri', lx: 1440, ly: 546 },
  { d: curve(mid(N.api, 'r'), mid(N.org, 'l')), c: '#2ff3ff', label: 'flux, conversie', lx: 1440, ly: 730 },
  { d: `M${N.org.x + N.org.w / 2},${N.org.y + N.org.h} V896 H${mid(N.me, 'b')[0]} V${N.me.y + N.me.h + 6}`, c: '#2ff3ff', label: 'anunțuri în aplicație: întârzieri, cozi, siguranță', lx: 960, ly: 896 },
]

const EVENTS = ['reminder_set', 'challenge_start', 'challenge_complete', 'order_created', 'activity_complete']

export function Circuit() {
  return (
    <div className="circuit" role="img" aria-label="Circuitul datelor: vizitatorul trimite tap-uri către Nibiru Live, care trimite evenimente anonime către API-ul hărții Nibiru; de acolo ajung comenzi la stand, check-in-uri și coduri la sponsor, flux și conversie la organizator, iar organizatorul trimite anunțuri înapoi în aplicație.">
      <header className="circuit-head">
        <div className="circuit-kicker">Nibiru Live · integrare</div>
        <h1>Circuitul datelor</h1>
        <p>Un strat peste harta oficială. Fiecare tap devine un semnal pentru cine are nevoie de el.</p>
      </header>
      <svg className="circuit-lines" viewBox="0 0 1920 1080" width={1920} height={1080} aria-hidden="true">
        <defs>
          {EDGES.map((e, i) => (
            <marker key={i} id={`ah${i}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={e.c} />
            </marker>
          ))}
        </defs>
        {EDGES.map((e, i) => <path key={i} d={e.d} fill="none" stroke={e.c} strokeWidth={3} strokeDasharray={i === EDGES.length - 1 ? '10 8' : undefined} markerEnd={`url(#ah${i})`} opacity={0.9} />)}
      </svg>
      {Object.entries(N).map(([k, n]) => (
        <div key={k} className={`circuit-node circuit-${k}`} style={{ left: n.x, top: n.y, width: n.w, height: n.h, '--c': n.c } as CSSProperties}>
          <div className="circuit-nk">{n.kicker}</div>
          {n.title && <h2>{n.title}</h2>}
          <p>{n.text}</p>
          {n.chips && <div className="circuit-chips">{n.chips.map(c => <code key={c}>{c}</code>)}</div>}
        </div>
      ))}
      {EDGES.map((e, i) => <span key={i} className="circuit-label" style={{ left: e.lx, top: e.ly, '--c': e.c } as CSSProperties}>{e.label}</span>)}
      <footer className="circuit-foot">
        <div><b>Ce circulă</b><span className="circuit-events">{EVENTS.map(e => <code key={e}>{e}</code>)}</span></div>
        <div><b>Fără date personale</b><span>Evenimente anonime, fără cont, fără telefon sau email.</span></div>
        <div><b>Pilot în 2 săptămâni</b><span>Două interfețe de legat: DataSource (date) și EventSink (evenimente).</span></div>
      </footer>
    </div>
  )
}

export function CircuitFit() {
  const box = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setS(Math.min(el.clientWidth / 1920, el.clientHeight / 1080)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="circuit-fit" ref={box}>
      <div className="circuit-scale" style={{ transform: `scale(${s})`, width: 1920, height: 1080 }}>
        <Circuit />
      </div>
    </div>
  )
}
