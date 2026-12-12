import { useEffect, useMemo, useState } from 'react'
import { ACTIVITY_BY_POI } from '../data/activities'
import { CHALLENGES } from '../data/challenges'
import { FOOD_BY_POI } from '../data/food'
import { fmtTime, LINEUP } from '../data/lineup'
import { POI_BY_ID } from '../data/venue'
import { listen, post, type BusEvent } from '../state/bus'
import { CircuitFit } from './Circuit'
import { funnel as toFunnel } from '../state/insights'
import type { Order, Reward, Stamp } from '../state/store'

const KEY = 'nibiru-live:v1'
type Saved = { orders: Order[]; rewards: Reward[]; stamps: Stamp[]; insights: Record<string, number>; favSets: string[] }
type Who = 'stand' | 'sponsor' | 'org'

const EMPTY: Saved = { orders: [], rewards: [], stamps: [], insights: {}, favSets: [] }
const PRESETS = ['Main Stage începe cu 15 minute mai târziu.', 'Cozi mici acum la standurile food. Precomandă din hartă.', 'Artificii la 00:00, se văd cel mai bine de pe plajă.']

function read(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}').state ?? {}
    return { ...EMPTY, ...s }
  } catch {
    return EMPTY
  }
}

const name = (id?: string) => (id && POI_BY_ID[id]?.name) || 'necunoscut'

function describe(e: BusEvent): { who: Who; text: string } | null {
  const n = name(e.poiId)
  switch (e.name) {
    case 'order_created': return { who: 'stand', text: `Comandă nouă la ${n}` }
    case 'challenge_start': return { who: 'sponsor', text: `Check-in la ${n}` }
    case 'challenge_complete': return { who: 'sponsor', text: `Cod emis la ${n}: ${e.detail}` }
    case 'share': return { who: 'sponsor', text: `Distribuit: ${n}` }
    case 'poi_open': return { who: 'org', text: `Card deschis: ${n}` }
    case 'activity_join': return { who: 'org', text: `Joc pornit: ${ACTIVITY_BY_POI[e.poiId ?? '']?.title ?? n}` }
    case 'activity_complete': return { who: 'org', text: `Scor ${e.detail} la ${n}` }
    case 'reminder_set': {
      const s = LINEUP.find(x => x.id === e.detail)
      return { who: 'org', text: s ? `Reminder: ${s.artist} la ${fmtTime(s.start)}` : 'Reminder setat' }
    }
    case 'plan_open': return { who: 'org', text: 'Planul personal deschis' }
    default: return null
  }
}

const pl = (n: number, one: string, many: string) => (n === 1 ? one : many)
const WHO: Record<Who, string> = { stand: 'Stand', sponsor: 'Sponsor', org: 'Organizator' }

export function Presentation() {
  const [saved, setSaved] = useState(read)
  const [feed, setFeed] = useState<(BusEvent & { who: Who; text: string })[]>([])
  const [pulse, setPulse] = useState<Record<Who, number>>({ stand: 0, sponsor: 0, org: 0 })
  const [sent, setSent] = useState<{ text: string; ts: number }[]>([])
  const [draft, setDraft] = useState('')
  const [slide, setSlide] = useState(false)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    document.title = 'Nibiru Live · prezentare'
    const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) setSaved(read()) }
    window.addEventListener('storage', onStorage)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSlide(false) }
    window.addEventListener('keydown', onKey)
    const fit = () => setScale(Math.min(1, (window.innerHeight - 120) / 844))
    fit()
    window.addEventListener('resize', fit)
    const off = listen(m => {
      if (m.type === 'reset') { setFeed([]); setSent([]); setSaved(read()); return }
      if (m.type !== 'event') return
      const d = describe(m)
      if (!d) return
      setFeed(f => [{ ...m, ...d }, ...f].slice(0, 14))
      setPulse(p => ({ ...p, [d.who]: m.ts }))
      window.setTimeout(() => setSaved(read()), 50)
    })
    return () => { off(); window.removeEventListener('keydown', onKey); window.removeEventListener('storage', onStorage); window.removeEventListener('resize', fit) }
  }, [])

  const orders = useMemo(() => [...saved.orders].sort((a, b) => b.ts - a.ts), [saved.orders])
  const cashed = orders.reduce((a, o) => a + o.total, 0)
  const ins = saved.insights
  const n = (k: string) => ins[k] ?? 0
  const sponsors = CHALLENGES.map(c => {
    const views = c.poiIds.reduce((a, id) => a + n(`poi_open@${id}`), 0)
    const checkins = c.poiIds.reduce((a, id) => a + n(`challenge_start@${id}`), 0)
    const shares = c.poiIds.reduce((a, id) => a + n(`share@${id}`), 0)
    const codes = saved.rewards.filter(r => r.challengeId === c.id && r.win).map(r => r.code)
    const stamps = saved.stamps.filter(s => s.challengeId === c.id).length
    return { c, views, checkins, shares, codes, stamps, label: c.type === 'stamp' ? 'Lidl' : name(c.poiIds[0]) }
  }).filter(s => s.views + s.checkins + s.shares + s.codes.length + s.stamps > 0)
  const funnel = toFunnel(ins)
  const leads = saved.rewards.filter(r => r.win).length

  const send = (text: string) => {
    const t = text.trim()
    if (!t) return
    const m = { type: 'announce' as const, text: t, ts: Date.now() }
    post(m)
    setSent(s => [{ text: t, ts: m.ts }, ...s].slice(0, 4))
    setPulse(p => ({ ...p, org: m.ts }))
    setDraft('')
  }
  const reset = () => {
    post({ type: 'reset' })
    setFeed([])
    setSent([])
    window.setTimeout(() => setSaved(read()), 100)
  }

  return (
    <div className="pres">
      <header className="pres-top">
        <div>
          <div className="pres-brand">NIBIRU LIVE</div>
          <p className="pres-sub">Stânga: telefonul vizitatorului. Dreapta: ce primesc standul, sponsorul și organizatorul, în timp real.</p>
        </div>
        <div className="pres-actions">
          <button className="btn btn-dark" onClick={() => setSlide(true)}>Circuitul datelor</button>
          <button className="btn btn-dark" onClick={reset}>Resetează demo</button>
        </div>
      </header>
      <main className="pres-main">
        <div className="pres-phone" style={{ width: 390 * scale + 24, height: 844 * scale + 24 }}>
          <iframe title="Nibiru Live pe telefonul vizitatorului" src={`/?clasic${location.hash}`} style={{ transform: `scale(${scale})` }} />
        </div>
        <div className="pres-grid">
          <section className="pres-card" data-who="stand" aria-labelledby="pc-stand">
            <CardHead id="pc-stand" kicker="Tableta de la stand" title="Comenzi food" pulse={pulse.stand} />
            <div className="pres-stats"><span><b>{orders.length}</b> {pl(orders.length, 'comandă', 'comenzi')}</span><span><b>{cashed}</b> lei de încasat la ridicare</span></div>
            {orders.length ? (
              <ul className="pres-orders">
                {orders.slice(0, 4).map(o => (
                  <li key={o.id}>
                    <div className="pres-row"><b>#{o.id.slice(-4).toUpperCase()}</b><span>{name(o.poiId)}</span><em>Ridicare {fmtTime(o.pickup)}</em></div>
                    <small>{o.items.map(i => `${i.qty} x ${i.name}`).join(', ')} · {o.total} lei · {FOOD_BY_POI[o.poiId]?.prepMinutes ?? 10} min preparare</small>
                  </li>
                ))}
              </ul>
            ) : <p className="pres-empty">Nicio comandă încă. Fă o precomandă din telefon.</p>}
          </section>
          <section className="pres-card" data-who="sponsor" aria-labelledby="pc-sponsor">
            <CardHead id="pc-sponsor" kicker="Dashboard sponsor" title="Interacțiuni" pulse={pulse.sponsor} />
            <div className="pres-stats"><span><b>{n('challenge_start')}</b> {pl(n('challenge_start'), 'check-in', 'check-in-uri')}</span><span><b>{leads}</b> {pl(leads, 'cod emis', 'coduri emise')}</span></div>
            {sponsors.length ? (
              <ul className="pres-orders">
                {sponsors.slice(0, 4).map(s => (
                  <li key={s.c.id}>
                    <div className="pres-row"><b>{s.label}</b><span>{s.c.title}</span></div>
                    <small>{s.views} {pl(s.views, 'vizualizare', 'vizualizări')} · {s.checkins} check-in · {s.shares ? `${s.shares} ${pl(s.shares, 'distribuire', 'distribuiri')} · ` : ''}{s.c.type === 'stamp' ? `${s.stamps} ${pl(s.stamps, 'stampilă', 'stampile')} · ` : ''}{s.codes.length ? `cod ${s.codes.join(', ')}` : 'niciun cod încă'}</small>
                  </li>
                ))}
              </ul>
            ) : <p className="pres-empty">Niciun check-in încă. Începe o provocare din telefon.</p>}
          </section>
          <section className="pres-card" data-who="org" aria-labelledby="pc-org">
            <CardHead id="pc-org" kicker="Organizator" title="Flux și anunțuri" pulse={pulse.org} />
            <ul className="pres-funnel">
              {funnel.map(f => <li key={f.label}><b>{f.v}</b><span>{f.label}</span></li>)}
            </ul>
            <h4 className="pres-h">Trimite anunț către vizitatori</h4>
            <div className="pres-presets">
              {PRESETS.map(p => <button key={p} className="chip" onClick={() => send(p)}>{p}</button>)}
            </div>
            <form className="pres-send" onSubmit={e => { e.preventDefault(); send(draft) }}>
              <input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Scrie un anunț" aria-label="Textul anunțului" maxLength={140} />
              <button className="btn btn-go" type="submit" disabled={!draft.trim()}>Trimite</button>
            </form>
            {sent.length > 0 && <p className="pres-sent">Trimis: „{sent[0].text}”</p>}
          </section>
          <section className="pres-card pres-feed" aria-labelledby="pc-feed">
            <CardHead id="pc-feed" kicker="Ce se trimite" title="Flux live" pulse={feed[0]?.ts ?? 0} />
            {feed.length ? (
              <ol>
                {feed.map(e => <li key={e.ts + e.name} data-who={e.who}><time>{fmtTime(e.clock)}</time><span className="pres-tag">{WHO[e.who]}</span><span>{e.text}</span></li>)}
              </ol>
            ) : <p className="pres-empty">Fiecare tap din telefon apare aici.</p>}
            <p className="pres-note">În demo, mesajele circulă local, în browser. La festival trec prin API-ul hărții Nibiru.</p>
          </section>
        </div>
      </main>
      {slide && (
        <div className="pres-slide" role="dialog" aria-label="Circuitul datelor" onClick={() => setSlide(false)}>
          <CircuitFit />
          <button className="pres-slide-close" onClick={() => setSlide(false)} aria-label="Închide slide-ul">×</button>
        </div>
      )}
    </div>
  )
}

function CardHead({ id, kicker, title, pulse }: { id: string; kicker: string; title: string; pulse: number }) {
  return (
    <div className="pres-head">
      <span className={`pres-dot ${pulse ? 'on' : ''}`} key={pulse} />
      <div><div className="kicker">{kicker}</div><h3 id={id}>{title}</h3></div>
    </div>
  )
}
