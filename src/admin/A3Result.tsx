import type { ReactNode } from 'react'
import { CirclePause, CornerDownRight, Plus } from 'lucide-react'
import { AlertBox, Btn, cx, SecondaryBadge, StatusBadge } from '../intranet/kit'
import { useAdmin, type AdminOffer } from './store'
import { gate, offerSimVisits, seedOf } from './sim'
import { funnel, offerEnd, offerPhase, type Phase } from './engine'
import { ageText } from './A2Offer'
import { AdminShell, BarChart, CARD, CARD_HEADER, CardHeader, FunnelRow, hhmm, Legend, useFmt, type View } from './ui'
import { DemoCaption } from './common'

const MIN = 60_000
const STEP5 = 5 * MIN
const DASH = '—'
const TH = 'h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground'
const TD = 'p-2 align-middle whitespace-nowrap'

function PhaseBadge({ phase }: { phase: Phase }) {
  const { t } = useFmt()
  if (phase === 'fresh') return <StatusBadge dot="bg-success">{t('Abia trimisă', 'Just sent')}</StatusBadge>
  if (phase === 'running') return <StatusBadge dot="bg-success">{t('În curs', 'Running')}</StatusBadge>
  if (phase === 'stopped') return <StatusBadge dot="bg-warning">{t('Oprită la buget', 'Stopped at budget')}</StatusBadge>
  return <StatusBadge dot="bg-muted-foreground">{t('Încheiată', 'Ended')}</StatusBadge>
}

function OffersTable({ now, selectedId }: { now: number; selectedId?: string }) {
  const { t, n, lang } = useFmt()
  const offers = useAdmin(s => s.offers)
  const history = useAdmin(s => s.history)
  const select = useAdmin(s => s.select)
  const cell = (x: number) => { const g = gate(x); return g == null ? DASH : n(g) }
  const rows: { key: string; title: string; sent: number; rec: number; came: number; conv: number; status: ReactNode; onClick?: () => void }[] = [
    ...offers.map(a => { const f = funnel(a, now); return { key: a.offer.id, title: a.offer.title, sent: a.offer.sentAt, rec: f.received, came: f.came, conv: f.conv, status: <PhaseBadge phase={offerPhase(a, now)} />, onClick: () => select(a.offer.id) } }),
    ...history.map(h => ({ key: h.id, title: h.title[lang], sent: h.sentAt, rec: h.received, came: h.came, conv: h.conv, status: <PhaseBadge phase="ended" /> })),
  ]
  const count = rows.length
  const word = lang === 'en' ? (count === 1 ? 'offer' : 'offers') : count === 1 ? 'ofertă' : count >= 20 ? 'de oferte' : 'oferte'
  return (
    <div data-slot="card" className={cx(CARD, 'gap-4')}>
      <CardHeader title={t('Ofertele de azi', 'Today’s offers')} desc={t('Oferta aceasta și cele dinainte, pentru comparație.', 'This offer and the earlier ones, for comparison.')} />
      <div data-slot="card-content" className="px-6">
        <div className="relative w-full overflow-x-auto">
          <table data-slot="table" className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b"><tr className="border-b"><th className={TH}>{t('Ofertă', 'Offer')}</th><th className={`${TH} text-right`}>{t('Trimisă', 'Sent')}</th><th className={`${TH} text-right`}>{t('Primită', 'Received')}</th><th className={`${TH} text-right`}>{t('Au venit', 'Came')}</th><th className={`${TH} text-right`}>{t('Conversii', 'Conversions')}</th><th className={TH}>{t('Stare', 'Status')}</th></tr></thead>
            <tbody className="[&_tr:last-child]:border-0">
              {rows.map(r => (
                <tr key={r.key} onClick={r.onClick} aria-selected={r.onClick ? r.key === selectedId : undefined} className={cx('border-b transition-colors hover:bg-muted/50', r.onClick && 'cursor-pointer')}>
                  <td className={TD}><span className="font-medium">{r.title}</span></td><td className={`${TD} text-right tabular-nums`}>{hhmm(r.sent)}</td><td className={`${TD} text-right tabular-nums`}>{cell(r.rec)}</td><td className={`${TD} text-right tabular-nums`}>{cell(r.came)}</td><td className={`${TD} text-right tabular-nums`}>{cell(r.conv)}</td><td className={TD}>{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div data-slot="card-footer" className="flex items-center px-6"><p className="admin-caption text-muted-foreground">{t(`${count} ${word} · conversiile sunt simulate în demo`, `${count} ${word} · conversions are simulated in the demo`)}</p></div>
    </div>
  )
}

export function A3Result({ now, onNav }: { now: number; onNav(v: View): void }) {
  const { t, n, de, lang } = useFmt()
  const offers = useAdmin(s => s.offers)
  const selected = useAdmin(s => s.selected)
  const a: AdminOffer | undefined = offers.find(o => o.offer.id === selected) ?? offers[0]

  if (!a) {
    return (
      <AdminShell active="a3" onNav={onNav} crumb={t('Rezultate', 'Results')} title={t('Rezultate', 'Results')} context={<>{t('Încă nu ai trimis nicio ofertă azi.', 'You haven’t sent any offer today.')} · <DemoCaption /></>}>
        <div className="grid grid-cols-[minmax(0,1fr)_288px] items-start gap-(--space-admin-gap)">
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-(--space-admin-gap)">
            <div data-slot="card" className={cx(CARD, 'gap-6')}>
              <CardHeader title={t('Nicio ofertă trimisă', 'No offer sent')} desc={t('Trimite o ofertă și urmărești aici cum vin oamenii.', 'Send an offer and follow here how people come.')} />
              <div data-slot="card-footer" className="flex items-center px-6"><Btn s="sm" onClick={() => onNav('a2')}><Plus /> {t('Ofertă nouă', 'New offer')}</Btn></div>
            </div>
            <OffersTable now={now} />
          </div>
        </div>
      </AdminShell>
    )
  }

  const o = a.offer
  const f = funnel(a, now)
  const phase = offerPhase(a, now)
  const end = offerEnd(a)
  const generic = o.stars === 0
  const pct = (x: number, y: number) => (y ? Math.round((x / y) * 100) : 0)
  const below = t('sub pragul de afișare', 'below the display threshold')
  const sub = (x: number, y: number, of: string) => (gate(x) == null ? below : x ? <><CornerDownRight className="size-3" />{pct(x, y)}% {of}</> : t('încă nimeni', 'no one yet'))
  const val = (x: number) => { const g = gate(x); return g == null ? DASH : n(g) }
  const w = (x: number) => (gate(x) == null ? 0 : pct(x, f.received))

  const sinceMin = Math.max(1, Math.floor((now - o.sentAt) / MIN))
  const leftMin = Math.max(0, Math.ceil((o.until - now) / MIN))
  const until = phase === 'fresh' ? t(`trimisă acum ${sinceMin} min`, `sent ${sinceMin} min ago`)
    : phase === 'running' ? (o.until > 0 ? t(`până la ${hhmm(now)} · mai ține ${leftMin} min`, `as of ${hhmm(now)} · ${leftMin} min left`) : t(`până la ${hhmm(now)} · ține până la închidere`, `as of ${hhmm(now)} · runs until closing`))
    : phase === 'stopped' ? t(`oprită la ${hhmm(end)}`, `stopped at ${hhmm(end)}`)
    : t(`încheiată la ${hhmm(Math.min(end, o.until || end))}`, `ended at ${hhmm(Math.min(end, o.until || end))}`)

  const funnelCard = (
    <div data-slot="card" className={cx(CARD, 'gap-6')}>
      <CardHeader title={t('De la ofertă la conversie', 'From offer to conversion')} desc={until} action={<PhaseBadge phase={phase} />} />
      <div data-slot="card-content" className="grid gap-5 px-6">
        <FunnelRow name={t('Primită', 'Received')} def={t('au primit notificarea', 'got the notification')} width={f.received && gate(f.received) != null ? 100 : 0} value={val(f.received)} pct={gate(f.received) == null ? below : t('toți', 'all')} />
        <FunnelRow name={t('Au venit', 'Came')} def={generic ? t('ofertă generică: vizita nu se verifică', 'generic offer: visits aren’t verified') : t(`vizite verificate, minimum ${o.minutes}${de(o.minutes)} minute`, `verified visits, ${o.minutes} minutes minimum`)} width={w(f.came)} value={val(f.came)} pct={sub(f.came, f.received, t('din primite', 'of received'))} />
        <FunnelRow name={t('Conversii', 'Conversions')} def={t('plată cu brățara, legată de vizită', 'wristband payment, tied to the visit')} width={w(f.conv)} value={val(f.conv)} pct={sub(f.conv, f.came, t('din vizite', 'of visits'))} last extra={<SecondaryBadge>{t('Simulat în demo', 'Simulated in demo')}</SecondaryBadge>} />
        {phase === 'fresh' && !generic && <p className="admin-caption text-muted-foreground">{t(`Zerourile sunt normale: prima vizită se poate confirma după ${o.minutes}${de(o.minutes)} minute, cât cere oferta.`, `Zeros are expected: the first visit can confirm after ${o.minutes} minutes, as the offer requires.`)}</p>}
      </div>
    </div>
  )

  const hideSpent = gate(f.came) == null
  const bp = hideSpent ? 0 : pct(f.spent, a.budget)
  const budgetCard = (
    <div data-slot="card" className={cx(CARD, 'gap-4')}>
      <div data-slot="card-header" className={CARD_HEADER}>
        <div data-slot="card-description" className="text-sm text-muted-foreground">{t('Stele cheltuite din buget', 'Stars spent from budget')}</div>
        <div data-slot="card-title" className="admin-kpi tabular-nums">{hideSpent ? DASH : n(f.spent)}<span className="admin-label ml-1 text-muted-foreground">{t('din', 'of')} {n(a.budget)}</span></div>
      </div>
      <div data-slot="card-content" className="px-6"><div data-slot="progress" role="progressbar" aria-valuenow={bp} aria-valuemin={0} aria-valuemax={100} aria-label={t('Buget cheltuit', 'Budget spent')} className="relative h-2 w-full overflow-hidden rounded-full bg-primary/20"><div className="h-full bg-primary" style={{ width: `${bp}%` }} /></div></div>
      <div data-slot="card-footer" className="flex items-center px-6"><p className="admin-caption text-muted-foreground">{generic ? t('oferta generică nu costă stele', 'a generic offer costs no stars') : phase === 'stopped' ? t('bugetul s-a terminat; oferta s-a oprit singură', 'the budget ran out; the offer stopped on its own') : hideSpent ? below : t(`${f.came}${de(f.came)} vizite × ${o.stars}${de(o.stars)} stele · ${bp}% din buget`, `${f.came} visits × ${o.stars} stars · ${bp}% of budget`)}</p></div>
    </div>
  )

  const b0 = Math.floor(o.sentAt / STEP5) * STEP5
  const stop = Math.min(now, end)
  const nb = Math.min(24, Math.max(8, Math.ceil((stop - b0) / STEP5) + (phase === 'running' || phase === 'fresh' ? 2 : 0)))
  const simCum = (x: number) => (a.sim && o.stars > 0 ? offerSimVisits(seedOf(o.id), a.simReach, o.minutes, (Math.min(x, stop) - o.sentAt) / MIN) : 0)
  const values = Array.from({ length: nb }, (_, k) => {
    const s = b0 + k * STEP5, e = s + STEP5
    if (s > stop) return null
    const real = a.real.visitAt.filter(x => x >= s && x < e && x <= now).length
    return Math.max(0, simCum(Math.min(e, stop)) - simCum(Math.max(s, o.sentAt))) + real
  })
  const hl = phase === 'running' ? Math.min(nb - 1, Math.floor((now - b0) / STEP5)) : -1
  const peak = Math.max(0, ...values.map(v => v ?? 0))
  const chartCard = (
    <div data-slot="card" className={cx(CARD, 'gap-4')}>
      <CardHeader title={t('Vizite verificate', 'Verified visits')} desc={t('Din 5 în 5 minute, de la trimitere', 'Every 5 minutes since sending')} />
      <div data-slot="card-content" className="grid gap-3 px-6">
        <Legend items={hl >= 0 ? [['bar', t('Vizite', 'Visits')], ['hl', t('Acum', 'Now')]] : [['bar', t('Vizite', 'Visits')]]} />
        {f.came > 0 && gate(f.came) == null
          ? <p className="flex h-[120px] items-center justify-center text-center text-sm text-muted-foreground">{t('Prea puține vizite ca să afișăm graficul.', 'Too few visits to show the chart.')}</p>
          : <BarChart values={values} labels={values.map((_, k) => (k % 2 ? '' : hhmm(b0 + (k + 1) * STEP5)))} highlight={hl} max={Math.max(4, Math.ceil((peak * 1.25) / 4) * 4)} aria={t('Vizite verificate din 5 în 5 minute, de la trimiterea ofertei.', 'Verified visits every 5 minutes since the offer was sent.')} />}
      </div>
    </div>
  )

  const aud = { mine: t('zona mea', 'my zone'), next: t('zona vecină', 'next zone'), retarget: t('retargetare', 'retargeting'), all: t('toată lumea', 'everyone') }[o.audience]
  const demo = [aud, o.sex === 'f' ? t('femei', 'women') : o.sex === 'm' ? t('bărbați', 'men') : '', o.audience === 'all' ? '' : ageText(o.ages, lang)].filter(Boolean).join(', ')
  const reward = generic ? t('ofertă generică, fără stele', 'generic offer, no stars') : t(`${o.stars}${de(o.stars)} stele pentru ${o.minutes}${de(o.minutes)} minute`, `${o.stars} stars for ${o.minutes} minutes`)

  return (
    <AdminShell active="a3" onNav={onNav} crumb={t('Rezultate', 'Results')} right={<PhaseBadge phase={phase} />} title={o.title}
      context={<>{t(`${o.id} · trimisă azi la ${hhmm(o.sentAt)} · ${demo} · ${reward}`, `${o.id} · sent today at ${hhmm(o.sentAt)} · ${demo} · ${reward}`)} · <DemoCaption /></>}>
      {phase === 'stopped' && <AlertBox icon={<CirclePause />} className="mb-(--space-admin-gap)" title={t('Oferta s-a oprit la buget', 'The offer stopped at its budget')} text={t(`Bugetul de ${n(a.budget)}${de(a.budget)} stele s-a terminat la ${hhmm(end)}. Cine a ajuns mai târziu nu a mai primit stele.`, `The ${n(a.budget)}-star budget ran out at ${hhmm(end)}. Anyone arriving later got no stars.`)} />}
      <div className="grid grid-cols-[minmax(0,1fr)_288px] items-start gap-(--space-admin-gap)">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-(--space-admin-gap)">{funnelCard}<OffersTable now={now} selectedId={o.id} /></div>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-(--space-admin-gap)">{budgetCard}{chartCard}</div>
      </div>
    </AdminShell>
  )
}
