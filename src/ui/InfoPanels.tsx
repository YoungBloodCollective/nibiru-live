import { useEffect, useRef } from 'react'
import { NIBIRU } from '../data/layout'
import { EVENT, fmtTime } from '../data/lineup'
import { CATEGORY, POIS, type Category } from '../data/venue'
import { useStore } from '../state/store'
import { useNow } from './NowPanel'

function usePanelFocus() {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    title.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') useStore.getState().setInfo(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return title
}

function Close() {
  return <button className="sheet-close panel-close" onClick={() => useStore.getState().setInfo(null)} aria-label="Închide">×</button>
}

export function AboutPanel() {
  const title = usePanelFocus()
  const reset = () => {
    if (window.confirm('Ștergi planul, codurile, comenzile și scorurile și pornești demo-ul de la zero?')) {
      useStore.getState().resetDemo()
      useStore.getState().setInfo(null)
      useStore.getState().showToast('Demo resetat.')
    }
  }
  return (
    <section className="panel info-panel" role="dialog" aria-labelledby="about-title">
      <Close />
      <div className="kicker">Despre</div>
      <h2 id="about-title" ref={title} tabIndex={-1}>Nibiru Live</h2>
      <p className="lead">Harta care îți spune ce să faci acum: ce scenă urmează, cât stai la coadă, ce provocare ai la sponsori și ce ai adăugat în planul tău.</p>
      <p className="demo-note">Demo hackathon. Date simulate. Codurile de reducere, premiile, meniurile și prețurile nu sunt reale.</p>

      <h3 className="plan-h">Ce e real</h3>
      <ul className="info-list">
        <li>Harta venue-ului: {NIBIRU.buildings.length} de clădiri, alei, zone verzi și {POIS.length} de locații din harta publică <a href="https://nibiru.net/harta" target="_blank" rel="noreferrer">nibiru.net/harta</a> (snapshot, fără apeluri la runtime).</li>
        <li>Străzile, plaja și marea din jur: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>.</li>
      </ul>

      <h3 className="plan-h">Ce e simulat</h3>
      <ul className="info-list">
        <li>Evenimentul: {EVENT.name}, la {EVENT.venue}. Ora demo începe la {fmtTime(EVENT.demoStart)}.</li>
        <li>Programul scenelor, cu artiști inventați.</li>
        <li>Aglomerația și cozile, dintr-un model demo.</li>
        <li>Provocările la sponsori, meniurile de food, jocurile și clasamentele.</li>
      </ul>

      <h3 className="plan-h">Datele tale</h3>
      <p className="small muted">Fără cont și fără date personale. Planul, codurile și scorurile stau doar în acest browser.</p>

      <div className="about-qr">
        <img src="/pitch/qr.svg" alt="Cod QR către Nibiru Live" width={132} height={132} />
        <div><h3 className="plan-h">Deschide pe telefon</h3><p className="small muted">Scanează codul ca să încerci demo-ul pe telefonul tău.</p></div>
      </div>

      <div className="sheet-actions">
        <button className="btn btn-dark" onClick={reset}>Resetează demo</button>
        <button className="link info-link" onClick={() => useStore.getState().setInfo('insights')}>Insights pentru organizatori</button>
      </div>
    </section>
  )
}

const ACTIONS = ['reminder_set', 'challenge_start', 'order_created', 'activity_join']
const COMPLETES = ['challenge_complete', 'order_created', 'activity_complete']

const LABELS: Record<string, string> = {
  map_open: 'Hartă deschisă', poi_open: 'Carduri deschise', category_filter: 'Filtre schimbate', search: 'Căutări',
  reminder_set: 'Remindere setate', challenge_start: 'Provocări începute', challenge_complete: 'Provocări câștigate',
  order_created: 'Precomenzi', activity_join: 'Jocuri pornite', activity_complete: 'Jocuri terminate', plan_open: 'Plan deschis',
}

export function InsightsPanel() {
  const title = usePanelFocus()
  const ins = useStore(s => s.insights)
  const setClock = useStore(s => s.setClock)
  const now = useNow()
  const n = (k: string) => ins[k] ?? 0
  const sum = (ks: string[]) => ks.reduce((a, k) => a + n(k), 0)
  const funnel = [
    { label: 'Hartă deschisă', v: n('map_open') },
    { label: 'Card deschis', v: n('poi_open') },
    { label: 'Acțiune', v: sum(ACTIONS) },
    { label: 'Finalizat', v: sum(COMPLETES) },
  ]
  const max = Math.max(1, ...funnel.map(f => f.v))
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '–')
  const cats = (Object.keys(CATEGORY) as Category[]).map(c => ({ c, v: n(`cat:${c}`) })).filter(x => x.v).sort((a, b) => b.v - a.v).slice(0, 3)
  const clock = ((now.minutes % 1440) + 1440) % 1440
  const slider = clock < 12 * 60 ? clock + 1440 : clock
  return (
    <section className="panel info-panel" role="dialog" aria-labelledby="ins-title">
      <Close />
      <div className="kicker">Demo pentru organizatori și sponsori</div>
      <h2 id="ins-title" ref={title} tabIndex={-1}>Insights</h2>
      <p className="small muted">Ce s-a întâmplat pe acest telefon. La festival, aceleași evenimente se agregă pentru toți vizitatorii.</p>

      <h3 className="plan-h">Funnel</h3>
      <ul className="funnel">
        {funnel.map((f, i) => (
          <li key={f.label}>
            <span>{f.label}</span>
            <div className="funnel-bar"><div style={{ width: `${(f.v / max) * 100}%` }} /></div>
            <b>{f.v}</b>
            {i > 0 && <small>{pct(f.v, funnel[i - 1].v)}</small>}
          </li>
        ))}
      </ul>
      <p className="small">Conversie card → acțiune: <b>{pct(funnel[2].v, funnel[1].v)}</b> · acțiune → finalizat: <b>{pct(funnel[3].v, funnel[2].v)}</b></p>

      <h3 className="plan-h">Top categorii deschise</h3>
      {cats.length ? (
        <ol className="board">{cats.map((x, i) => <li key={x.c}><span>{i + 1}</span><b>{CATEGORY[x.c].label}</b><em>{x.v}</em></li>)}</ol>
      ) : <p className="plan-empty">Încă nimic. Deschide câteva carduri pe hartă.</p>}

      <h3 className="plan-h">Toate evenimentele</h3>
      <ul className="info-counts">
        {Object.keys(LABELS).map(k => <li key={k}><span>{LABELS[k]}</span><b>{n(k)}</b></li>)}
      </ul>

      <h3 className="plan-h">Ora demo · {fmtTime(now.minutes)}</h3>
      <input className="clock-slider" type="range" min={18 * 60} max={26 * 60} step={15} value={Math.min(26 * 60, Math.max(18 * 60, slider))} onChange={e => setClock(Number(e.target.value))} aria-label="Ora demo" />
      <div className="clock-ticks"><span>18:00</span><span>22:00</span><span>02:00</span></div>
      <p className="small muted">Mută ora ca să vezi cum se schimbă scenele, cozile și sugestiile din Acum.</p>

      <div className="sheet-actions">
        <button className="btn btn-dark" onClick={() => setClock(EVENT.demoStart)}>Înapoi la {fmtTime(EVENT.demoStart)}</button>
        <button className="btn btn-dark" onClick={() => useStore.getState().resetInsights()}>Resetează insights</button>
        <button className="link info-link" onClick={() => useStore.getState().setInfo('about')}>Înapoi la Despre</button>
      </div>
    </section>
  )
}
