import { Plus, WifiOff } from 'lucide-react'
import { AlertBox, Btn, BrandBadge, cx, StatusBadge } from '../intranet/kit'
import { PRIVACY_MIN } from '../intranet/protocol'
import { useSquad } from '../state/squad'
import { presentAt, useAdmin, useLive } from './store'
import { simAvgSec, simTodayHour, simYesterdayHour, simZone, YESTERDAY_AVG_SEC } from './sim'
import { AdminShell, BarChart, CARD, CARD_HEADER, CardHeader, hhmm, Legend, StatCard, Trend, useFmt, type View } from './ui'
import { DemoCaption, festivalDay } from './common'

const HOUR = 3_600_000
const STEP5 = 300_000
const DASH = '—'

const mss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`
const niceMax = (v: number, step: number) => Math.max(step, Math.ceil((v * 1.25) / step) * step)

export function A1Live({ now, onNav }: { now: number; onNav(v: View): void }) {
  const { t, n } = useFmt()
  const simOn = useAdmin(s => s.simOn)
  const realVisits = useAdmin(s => s.realVisits)
  const pings = useLive(s => s.pings)
  const lastEvtAt = useLive(s => s.lastEvtAt)
  const lostAt = useLive(s => s.lostAt)
  const links = useSquad(s => s.links)

  const connected = links.length > 0
  const lost = lostAt > 0
  const stale = !lost && connected && lastEvtAt > 0 && now - lastEvtAt > 60_000
  const at = lost ? lostAt : stale ? lastEvtAt : Math.floor(now / 5000) * 5000
  const ago = Math.min(5, Math.round((now - at) / 1000) + 1)

  const zoneAt = (x: number) => (simOn ? simZone(x) : 0) + presentAt(pings, x)
  const zoneNow = zoneAt(at)
  const lastB = Math.floor(at / STEP5) * STEP5
  const series = Array.from({ length: 12 }, (_, k) => (k === 11 ? zoneNow : zoneAt(lastB - (10 - k) * STEP5)))
  const hourAgo = zoneAt(at - HOUR)

  const hourStart = Math.floor(at / HOUR) * HOUR
  const frac = (at - hourStart) / HOUR
  const realIn = (from: number, to: number) => realVisits.filter(v => v.at >= from && v.at < to && v.at <= at)
  const hours = Array.from({ length: 12 }, (_, i) => hourStart + (i - 9) * HOUR)
  const today = hours.map((h, i) => {
    if (i > 9) return null
    const hr = new Date(h).getHours()
    const sim = simOn ? (i === 9 ? Math.round(simTodayHour(hr) * frac) : simTodayHour(hr)) : 0
    return sim + realIn(h, h + HOUR).length
  })
  const yesterday = hours.map(h => simYesterdayHour(new Date(h).getHours()))
  const visits = today.reduce<number>((s, v) => s + (v ?? 0), 0)
  const real = realIn(hours[0], at + 1)
  const simVisits = visits - real.length
  const yVisits = yesterday.slice(0, 9).reduce((s, v) => s + v, 0) + Math.round(yesterday[9] * frac)
  const simUnique = Math.round(simVisits * 0.886)
  const unique = simUnique + real.length
  const avgSec = visits ? (simVisits * simAvgSec(at) + real.reduce((s, v) => s + v.min * 60, 0)) / visits : 0

  const nodata = !simOn && zoneNow === 0 && visits === 0
  const small = !nodata && zoneNow < PRIVACY_MIN
  const hideVisits = visits < PRIVACY_MIN
  const pct = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : 0)
  const signed = (x: number, s = '') => `${x >= 0 ? '+' : '−'}${Math.abs(x)}${s}`

  const liveBadge = connected && !lost && !stale && !nodata ? <BrandBadge>Live</BrandBadge> : null
  const right = (
    <>
      {lost ? <StatusBadge dot="bg-destructive">{t('Fără rețea', 'Offline')}</StatusBadge> : stale ? <StatusBadge dot="bg-warning">{t(`Actualizat la ${hhmm(at)}`, `Updated at ${hhmm(at)}`)}</StatusBadge> : connected ? <BrandBadge>Live</BrandBadge> : <StatusBadge dot="bg-muted-foreground">{t('Niciun telefon conectat', 'No phones connected')}</StatusBadge>}
      <Btn s="sm" onClick={() => onNav('a2')}><Plus /> {t('Ofertă nouă', 'New offer')}</Btn>
    </>
  )

  const max = Math.max(...series, 1)
  const liveCard = (
    <div data-slot="card" className="flex flex-col gap-5 rounded-xl border border-primary bg-primary py-6 text-primary-foreground shadow-sm">
      <div data-slot="card-header" className={CARD_HEADER}>
        <div data-slot="card-description" className="text-sm text-primary-foreground/75">{t('În zonă acum', 'In the zone now')}</div>
        <div data-slot="card-title" className="admin-kpi-lg text-brand tabular-nums" data-testid="zone-now">{nodata || small ? DASH : n(zoneNow)}</div>
        {liveBadge && <div data-slot="card-action" className="col-start-2 row-span-2 row-start-1 self-start justify-self-end">{liveBadge}</div>}
      </div>
      <div data-slot="card-content" className="px-6">
        {nodata ? <p className="flex h-[124px] items-center text-sm text-primary-foreground/75">{t('Încă nu avem date. Cifrele apar când intră primii oameni în zonă.', 'No data yet. Figures appear once the first people enter the zone.')}</p>
          : small ? <p className="flex h-[124px] items-center text-sm text-primary-foreground/75">{t('Prea puțini oameni în zonă ca să afișăm cifra. Apare din nou când grupul crește.', 'Too few people in the zone to show the figure. It comes back when the group grows.')}</p>
          : <div className="flex h-[124px] items-end gap-1" role="img" aria-label={t(`Oameni în zonă în ultima oră, din 5 în 5 minute: de la ${series[0]} la ${zoneNow}`, `People in the zone over the last hour, every 5 minutes: from ${series[0]} to ${zoneNow}`)}>{series.map((v, i) => <span key={i} className="w-full rounded-[2px] bg-brand" style={{ height: `${Math.round((v / max) * 100)}%` }} />)}</div>}
      </div>
      <div data-slot="card-footer" className="flex items-center justify-between px-6">
        <p className="admin-caption text-primary-foreground/75">{nodata || small ? t('trend pe ultima oră', 'trend over the last hour') : t(`${signed(zoneNow - hourAgo)} față de acum o oră`, `${signed(zoneNow - hourAgo)} vs. an hour ago`)}</p>
        <p className="admin-caption text-primary-foreground/75 tabular-nums">{lost || stale ? t(`actualizat la ${hhmm(at)}`, `updated at ${hhmm(at)}`) : nodata ? '' : t(`acum ${ago} s`, `${ago} s ago`)}</p>
      </div>
    </div>
  )

  const hl = 9
  const chartCard = (
    <div data-slot="card" className={cx(CARD, 'gap-4')}>
      <CardHeader title={t('Vizite verificate pe oră', 'Verified visits per hour')} desc={t('Azi față de ieri', 'Today vs. yesterday')} />
      <div data-slot="card-content" className="grid gap-3 px-6">
        {visits === 0 ? <p className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">{t('Graficul apare după prima vizită verificată.', 'The chart appears after the first verified visit.')}</p>
          : hideVisits ? <p className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">{t('Prea puține vizite ca să afișăm graficul. Apare când trec de prag.', 'Too few visits to show the chart. It appears once they pass the threshold.')}</p>
          : <>
            <Legend items={simOn ? [['bar', t('Azi', 'Today')], ['hl', t('Ora în curs', 'Current hour')], ['line', t('Ieri', 'Yesterday')]] : [['bar', t('Azi', 'Today')], ['hl', t('Ora în curs', 'Current hour')]]} />
            <BarChart values={today} compare={simOn ? yesterday : undefined} labels={hours.map((h, i) => (i % 2 ? '' : String(new Date(h).getHours())))} highlight={hl} max={niceMax(Math.max(...today.map(v => v ?? 0), ...(simOn ? yesterday : [])), 20)} aria={t(`Vizite verificate pe oră, azi față de ieri. Ora în curs: ${today[hl]}.`, `Verified visits per hour, today vs. yesterday. Current hour: ${today[hl]}.`)} />
          </>}
      </div>
    </div>
  )

  const noVisits = visits === 0
  const below = t('sub pragul de afișare', 'below the display threshold')
  const dv = visits - yVisits
  const da = Math.round(avgSec - YESTERDAY_AVG_SEC)
  const stats = (
    <div className="mt-(--space-admin-gap) grid grid-cols-3 gap-(--space-admin-gap)">
      <StatCard name={t('Vizite verificate azi', 'Verified visits today')} value={noVisits || hideVisits ? DASH : n(visits)} trend={!noVisits && !hideVisits && simOn ? <Trend text={`${signed(pct(visits, yVisits), '%')}`} up={dv >= 0} /> : undefined}
        foot={noVisits ? t('încă nicio vizită', 'no visits yet') : hideVisits ? below : simOn ? (dv >= 0 ? t(`cu ${n(dv)} peste ieri la aceeași oră`, `${n(dv)} more than yesterday at this hour`) : t(`cu ${n(-dv)} sub ieri la aceeași oră`, `${n(-dv)} fewer than yesterday at this hour`)) : t('doar telefoanele reale', 'real phones only')} />
      <StatCard name={t('Vizitatori unici', 'Unique visitors')} value={noVisits || hideVisits ? DASH : n(unique)} trend={!noVisits && !hideVisits && simOn ? <Trend text={`${signed(pct(unique, Math.round(yVisits * 0.886)), '%')}`} up={unique >= Math.round(yVisits * 0.886)} /> : undefined}
        foot={noVisits ? t('încă niciun vizitator', 'no visitors yet') : hideVisits ? below : t(`${n(visits - unique)} au venit de două ori`, `${n(visits - unique)} came twice`)} />
      <StatCard name={t('Timp mediu petrecut', 'Average time spent')} value={noVisits || hideVisits ? DASH : mss(avgSec)} unit={noVisits || hideVisits ? undefined : 'min'} trend={!noVisits && !hideVisits && simOn ? <Trend text={`${da >= 0 ? '+' : '−'}${mss(Math.abs(da))}`} up={da >= 0} /> : undefined}
        foot={noVisits ? t('apare după prima vizită', 'appears after the first visit') : hideVisits ? below : simOn ? t(`ieri la aceeași oră: ${mss(YESTERDAY_AVG_SEC)}`, `yesterday at this hour: ${mss(YESTERDAY_AVG_SEC)}`) : t('doar telefoanele reale', 'real phones only')} />
    </div>
  )

  return (
    <AdminShell active="a1" onNav={onNav} crumb="Live" right={right} title={t('Terenul de padel BT', 'BT padel court')} context={<>{t(`Promenadă · ${festivalDay('ro')} · deschis până la 22:00`, `Promenade · ${festivalDay('en')} · open until 22:00`)} · <DemoCaption /></>}>
      {lost && <AlertBox icon={<WifiOff />} destructive className="mb-(--space-admin-gap)" title={t('Rețea pierdută', 'Connection lost')} text={t(`Cifrele sunt cele de la ${hhmm(at)}. Se actualizează singure când revine rețeaua.`, `These are the figures from ${hhmm(at)}. They update on their own once the connection is back.`)} />}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-(--space-admin-gap)">{liveCard}{chartCard}</div>
      {stats}
    </AdminShell>
  )
}
