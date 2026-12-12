import { useState } from 'react'
import { ArrowRight, Plus, Sparkles, WifiOff } from 'lucide-react'
import { AlertBox, Btn, BrandBadge, cx, StatusBadge } from '../intranet/kit'
import { AROUND_M, DIST_BANDS, NEAR_M, PRIVACY_MIN } from '../intranet/protocol'
import { useSquad } from '../state/squad'
import { useAdmin, useLive } from './store'
import { around, aroundStand, funnel, gate, interactions, liveActivation, type Scope } from './engine'
import { Breakdown } from './audience'
import { AdminShell, BarChart, CARD, CARD_HEADER, CardHeader, hhmm, Legend, Slider, ToggleGroup, useFmt, type View } from './ui'
import { festivalDay } from './common'
import { useForm } from './A2Offer'

const HOUR = 3_600_000
const STEP5 = 300_000
const DASH = '—'
const STEPS = DIST_BANDS.filter(m => m >= AROUND_M)
const HOLD = [5, 10, 15, 20]

const niceMax = (v: number, step: number) => Math.max(step, Math.ceil((v * 1.25) / step) * step)

export function A1Live({ now, onNav }: { now: number; onNav(v: View): void }) {
  const create = () => { useForm.getState().set({ creating: true }); onNav('a2') }
  const { t, n, de } = useFmt()
  const offers = useAdmin(s => s.offers)
  const stays = useAdmin(s => s.stays)
  useLive(s => s.pings)
  const lastEvtAt = useLive(s => s.lastEvtAt)
  const lostAt = useLive(s => s.lostAt)
  const links = useSquad(s => s.links)
  const [radius, setRadius] = useState<number | null>(null)
  const [hold, setHold] = useState(5)

  const connected = links.length > 0
  const lost = lostAt > 0
  const stale = !lost && connected && lastEvtAt > 0 && now - lastEvtAt > 60_000
  const at = lost ? lostAt : stale ? lastEvtAt : Math.floor(now / 5000) * 5000
  const ago = Math.min(5, Math.round((now - at) / 1000) + 1)

  const scope: Scope = radius == null ? { kind: 'zone' } : { kind: 'radius', m: radius }
  const people = around(at, scope)
  const count = (x: number) => around(x, scope).length
  const nowN = people.length
  const lastB = Math.floor(at / STEP5) * STEP5
  const series = Array.from({ length: 12 }, (_, k) => (k === 11 ? nowN : count(lastB - (10 - k) * STEP5)))
  const hourAgo = count(at - HOUR)
  const nodata = nowN === 0 && series.every(v => v === 0)
  const small = !nodata && nowN < PRIVACY_MIN
  const signed = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(x)}`
  const where = radius == null ? t('În zonă acum', 'In the zone now') : t(`Pe o rază de ${radius} m acum`, `Within ${radius} m now`)

  const live = liveActivation(offers, now)
  const right = (
    <>
      {lost ? <StatusBadge dot="bg-destructive">{t('Fără rețea', 'Offline')}</StatusBadge> : stale ? <StatusBadge dot="bg-warning">{t(`Actualizat la ${hhmm(at)}`, `Updated at ${hhmm(at)}`)}</StatusBadge> : connected ? <BrandBadge>Live</BrandBadge> : <StatusBadge dot="bg-muted-foreground">{t('Niciun telefon conectat', 'No phones connected')}</StatusBadge>}
      {!live && <Btn s="sm" onClick={create}><Plus /> {t('Activare nouă', 'New activation')}</Btn>}
    </>
  )

  const tools = (
    <div className="flex flex-wrap items-center gap-4 rounded-lg border bg-card px-4 py-2">
      <span className="admin-label">{t('Ce urmărești', 'Watching')}</span>
      <ToggleGroup label={t('Ce urmărești', 'Watching')} options={[t('Zona mea', 'My zone'), t('Distanță', 'Distance')]} chosen={radius == null ? 0 : 1} onChoose={i => setRadius(i ? 100 : null)} />
      {radius != null && <Slider id="raza" label={t('Distanța față de stand', 'Distance from the booth')} value={radius} steps={STEPS} unit="m" onChange={setRadius} />}
    </div>
  )

  const max = Math.max(...series, 1)
  const liveCard = (
    <div data-slot="card" className="flex flex-col gap-5 rounded-xl border border-primary bg-primary py-6 text-primary-foreground shadow-sm">
      <div data-slot="card-header" className={CARD_HEADER}>
        <div data-slot="card-description" className="text-sm text-primary-foreground/75">{where}</div>
        <div data-slot="card-title" className="admin-kpi-lg text-brand tabular-nums" data-testid="zone-now">{nodata || small ? DASH : n(nowN)}</div>
        {connected && !lost && !stale && !nodata && <div data-slot="card-action" className="col-start-2 row-span-2 row-start-1 self-start justify-self-end"><BrandBadge>Live</BrandBadge></div>}
      </div>
      <div data-slot="card-content" className="px-6">
        {nodata ? <p className="flex h-[96px] items-center text-sm text-primary-foreground/75">{t('Încă nu avem date. Cifrele apar când vin primii oameni.', 'No data yet. Figures appear once the first people arrive.')}</p>
          : small ? <p className="flex h-[96px] items-center text-sm text-primary-foreground/75">{t('Prea puțini oameni ca să afișăm cifra. Apare din nou când grupul crește.', 'Too few people to show the figure. It comes back when the group grows.')}</p>
          : <div className="flex h-[96px] items-end gap-1" role="img" aria-label={t(`Oameni în ultima oră, din 5 în 5 minute: de la ${series[0]} la ${nowN}`, `People over the last hour, every 5 minutes: from ${series[0]} to ${nowN}`)}>{series.map((v, i) => <span key={i} className="w-full rounded-[2px] bg-brand" style={{ height: `${Math.round((v / max) * 100)}%` }} />)}</div>}
      </div>
      <div data-slot="card-footer" className="flex items-center justify-between px-6">
        <p className="admin-caption text-primary-foreground/75">{nodata || small ? t('trend pe ultima oră', 'trend over the last hour') : t(`${signed(nowN - hourAgo)} față de acum o oră`, `${signed(nowN - hourAgo)} vs. an hour ago`)}</p>
        <p className="admin-caption text-primary-foreground/75 tabular-nums">{lost || stale ? t(`actualizat la ${hhmm(at)}`, `updated at ${hhmm(at)}`) : nodata ? '' : t(`acum ${ago} s`, `${ago} s ago`)}</p>
      </div>
    </div>
  )

  const sexCard = (
    <div data-slot="card" className={cx(CARD, 'gap-4')}>
      <CardHeader title={t('Femei și bărbați', 'Women and men')} desc={radius == null ? t('În zona ta, acum', 'In your zone, now') : t(`Pe o rază de ${radius} m, acum`, `Within ${radius} m, now`)} />
      <div data-slot="card-content" className="grid gap-4 px-6">
        {nowN === 0 ? <p className="text-sm text-muted-foreground">{t('Apare când sunt oameni în jur.', 'Appears once people are around.')}</p> : small ? <p className="text-sm text-muted-foreground">{t('Sub pragul de afișare.', 'Below the display threshold.')}</p> : <Breakdown people={people} show={['sex']} />}
      </div>
    </div>
  )

  let actCard
  if (live) {
    const f = funnel(live, now)
    const near = aroundStand(at).length
    const val = (x: number) => { const g = gate(x); return g == null ? DASH : n(g) }
    actCard = (
      <div data-slot="card" className={cx(CARD, 'gap-4')}>
        <CardHeader title={live.offer.title} desc={live.offer.until > 0 ? t(`Activare live · până la ${hhmm(live.offer.until)}`, `Live activation · until ${hhmm(live.offer.until)}`) : t('Activare live · toată ziua', 'Live activation · all day')} action={<BrandBadge>Live</BrandBadge>} />
        <div data-slot="card-content" className="grid grid-cols-3 gap-3 px-6">
          {[[t(`În jur de ${AROUND_M} m`, `Within ${AROUND_M} m`), val(near)], [t('Au primit', 'Received'), val(f.received)], [t('Au venit', 'Came'), val(f.came)]].map(([k, v]) => <div key={k}><p className="admin-caption text-muted-foreground">{k}</p><p className="admin-kpi tabular-nums">{v}</p></div>)}
        </div>
        <div data-slot="card-footer" className="mt-auto flex items-center px-6"><Btn s="sm" v="outline" onClick={() => onNav('a2')}>{t('Vezi activarea', 'See the activation')} <ArrowRight /></Btn></div>
      </div>
    )
  } else {
    actCard = (
      <div data-slot="card" className={cx(CARD, 'items-start justify-center gap-3 border-dashed px-6')}>
        <span className="grid size-10 place-items-center rounded-full bg-brand text-brand-foreground"><Sparkles className="size-5" aria-hidden /></span>
        <div><p className="admin-heading">{t('Nicio activare live', 'No live activation')}</p><p className="admin-body text-muted-foreground">{t('Pornește una și vezi aici, live, cum vin oamenii.', 'Start one and watch people come, live, right here.')}</p></div>
        <Btn s="sm" onClick={create}><Plus /> {t('Creează activare nouă', 'Create new activation')}</Btn>
      </div>
    )
  }

  const ageCard = (
    <div data-slot="card" className={cx(CARD, 'gap-4')}>
      <CardHeader title={t('Vârstă și sex', 'Age and sex')} desc={t('Cine e în jur acum', 'Who is around now')} />
      <div data-slot="card-content" className="px-6">{nowN === 0 ? <p className="text-sm text-muted-foreground">{t('Apare când sunt oameni în jur.', 'Appears once people are around.')}</p> : small ? <p className="text-sm text-muted-foreground">{t('Sub pragul de afișare.', 'Below the display threshold.')}</p> : <Breakdown people={people} show={['age']} />}</div>
    </div>
  )

  const hourStart = Math.floor(at / HOUR) * HOUR
  const hits = interactions(stays, hold, at)
  const hours = Array.from({ length: 12 }, (_, i) => hourStart + (i - 9) * HOUR)
  const perHour = hours.map((h, i) => (i > 9 ? null : hits.filter(x => x.at >= h && x.at < h + HOUR).length))
  const today = hits.length
  const thisHour = perHour[9] ?? 0
  const hideHits = today > 0 && today < PRIVACY_MIN
  const hitCard = (
    <div data-slot="card" className={cx(CARD, 'gap-4')}>
      <CardHeader title={t('Au interacționat cu BT', 'Interacted with BT')}
        desc={t(`Oameni care au stat la cel mult ${NEAR_M} m de standul BT cel puțin ${hold} minute, fără pauză. Distanța vine din GPS-ul telefonului, cu o eroare de câțiva metri.`, `People who stayed within ${NEAR_M} m of the BT booth for at least ${hold} minutes in a row. Distance comes from the phone’s GPS, accurate to a few metres.`)}
        action={<ToggleGroup label={t('Cât au stat', 'How long they stayed')} options={HOLD.map(m => `${m} min`)} chosen={HOLD.indexOf(hold)} onChoose={i => setHold(HOLD[i])} />} />
      <div data-slot="card-content" className="grid grid-cols-[160px_minmax(0,1fr)] items-start gap-6 px-6">
        <div className="grid gap-4">
          <div><p className="admin-caption text-muted-foreground">{t('Azi', 'Today')}</p><p className="admin-kpi tabular-nums" data-testid="hits-today">{today === 0 || hideHits ? DASH : n(today)}</p></div>
          <div><p className="admin-caption text-muted-foreground">{t('Ora în curs', 'Current hour')}</p><p className="admin-kpi tabular-nums">{today === 0 || hideHits ? DASH : n(thisHour)}</p></div>
        </div>
        {today === 0 ? <p className="flex h-[180px] items-center justify-center text-center text-sm text-muted-foreground">{t(`Încă nimeni n-a stat ${hold} minute lângă stand azi.`, `No one has stayed ${hold} minutes by the booth today yet.`)}</p>
          : hideHits ? <p className="flex h-[180px] items-center justify-center text-center text-sm text-muted-foreground">{t('Prea puțini oameni ca să afișăm graficul. Apare când trec de prag.', 'Too few people to show the chart. It appears once they pass the threshold.')}</p>
          : <div className="grid gap-2"><Legend items={[['bar', t('Azi, pe ore', 'Today, by hour')], ['hl', t('Ora în curs', 'Current hour')]]} /><BarChart values={perHour} labels={hours.map((h, i) => (i % 2 ? '' : String(new Date(h).getHours())))} highlight={9} max={niceMax(Math.max(...perHour.map(v => v ?? 0)), 4)} aria={t(`Interacțiuni pe oră, azi. Ora în curs: ${thisHour}.`, `Interactions per hour, today. Current hour: ${thisHour}.`)} /></div>}
      </div>
    </div>
  )

  return (
    <AdminShell active="a1" onNav={onNav} crumb="Live Dashboard" right={right} title="Live Dashboard" tools={tools}
      context={<>{t(`Radarul din jurul standului BT · Promenadă · ${festivalDay('ro')}${nowN && !small ? ` · ${n(nowN)}${de(nowN)} oameni acum` : ''}`, `The radar around the BT booth · Promenade · ${festivalDay('en')}${nowN && !small ? ` · ${n(nowN)} people now` : ''}`)}</>}>
      {lost && <AlertBox icon={<WifiOff />} destructive className="mb-(--space-admin-gap)" title={t('Rețea pierdută', 'Connection lost')} text={t(`Cifrele sunt cele de la ${hhmm(at)}. Se actualizează singure când revine rețeaua.`, `These are the figures from ${hhmm(at)}. They update on their own once the connection is back.`)} />}
      <div className="grid grid-cols-3 gap-(--space-admin-gap)">{liveCard}{sexCard}{actCard}</div>
      <div className="mt-(--space-admin-gap) grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-(--space-admin-gap)">{ageCard}{hitCard}</div>
    </AdminShell>
  )
}
