import { CirclePause, CornerDownRight, Plus, Sparkles } from 'lucide-react'
import { AlertBox, Btn, cx, StatusBadge } from '../intranet/kit'
import { useAdmin, type AdminOffer } from './store'
import { funnel, gate, isLive, offerEnd, offerPhase, type Phase } from './engine'
import { Breakdown, whoText } from './audience'
import { AdminShell, BarChart, CARD, CARD_HEADER, CardHeader, FunnelRow, hhmm, Legend, useFmt, type View } from './ui'

const MIN = 60_000
const STEP5 = 5 * MIN
const DASH = '—'
const TH = 'h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground'
const TD = 'p-2 align-middle whitespace-nowrap'

function PhaseBadge({ phase }: { phase: Phase }) {
  const { t } = useFmt()
  if (phase === 'budget') return <StatusBadge dot="bg-warning">{t('Oprită la buget', 'Stopped at budget')}</StatusBadge>
  if (phase === 'stopped') return <StatusBadge dot="bg-muted-foreground">{t('Încheiată de tine', 'Ended by you')}</StatusBadge>
  if (phase === 'live') return <StatusBadge dot="bg-success">Live</StatusBadge>
  return <StatusBadge dot="bg-muted-foreground">{t('Încheiată', 'Ended')}</StatusBadge>
}

function Table({ rows, now, selectedId }: { rows: AdminOffer[]; now: number; selectedId?: string }) {
  const { t, n } = useFmt()
  const select = useAdmin(s => s.select)
  const cell = (x: number) => { const g = gate(x); return g == null ? DASH : n(g) }
  return (
    <div data-slot="card" className={cx(CARD, 'gap-3 py-5')}>
      <CardHeader title={t('Activările încheiate azi', 'Activations ended today')} desc={t('Alege una ca să vezi ce oameni au fost la tine în zonă.', 'Pick one to see who was in your zone.')} />
      <div data-slot="card-content" className="px-6">
        <table data-slot="table" className="w-full caption-bottom text-sm">
          <thead className="[&_tr]:border-b"><tr className="border-b"><th className={TH}>{t('Activare', 'Activation')}</th><th className={`${TH} text-right`}>{t('Interval', 'Time')}</th><th className={`${TH} text-right`}>{t('Au primit', 'Received')}</th><th className={`${TH} text-right`}>{t('Au venit', 'Came')}</th><th className={TH}>{t('Stare', 'Status')}</th></tr></thead>
          <tbody className="[&_tr:last-child]:border-0">
            {rows.map(a => {
              const f = funnel(a, now)
              return (
                <tr key={a.offer.id} onClick={() => select(a.offer.id)} aria-selected={a.offer.id === selectedId} className="cursor-pointer border-b transition-colors hover:bg-muted/50 aria-selected:bg-muted">
                  <td className={TD}><span className="font-medium">{a.offer.title}</span></td>
                  <td className={`${TD} text-right tabular-nums`}>{hhmm(a.offer.sentAt)}–{hhmm(Math.min(now, offerEnd(a)))}</td>
                  <td className={`${TD} text-right tabular-nums`}>{cell(f.received)}</td>
                  <td className={`${TD} text-right tabular-nums`}>{cell(f.came)}</td>
                  <td className={TD}><PhaseBadge phase={offerPhase(a, now)} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function A3Result({ now, onNav }: { now: number; onNav(v: View): void }) {
  const { t, n, de } = useFmt()
  const offers = useAdmin(s => s.offers)
  const selected = useAdmin(s => s.selected)
  const closed = offers.filter(a => !isLive(a, now))
  const a = closed.find(o => o.offer.id === selected) ?? closed[0]
  const head = { active: 'a3' as const, onNav, crumb: t('Rezultate', 'Results'), title: t('Rezultate', 'Results') }

  if (!a) {
    return (
      <AdminShell {...head} context={<>{t('Aici apar activările după ce se încheie.', 'Activations show up here once they end.')}</>}>
        <div className={cx(CARD, 'mx-auto max-w-xl items-center gap-4 border-dashed px-8 py-12 text-center')}>
          <span className="grid size-12 place-items-center rounded-full bg-muted"><Sparkles className="size-6" aria-hidden /></span>
          <div className="grid gap-1"><p className="admin-heading">{t('Nicio activare încheiată azi', 'No activation ended today')}</p><p className="admin-body text-muted-foreground">{t('După ce se încheie o activare, vezi aici cum a mers și ce oameni au fost la tine în zonă.', 'Once an activation ends, see here how it went and who was in your zone.')}</p></div>
          <Btn s="sm" onClick={() => onNav('a2')}><Plus /> {t('Mergi la Activare', 'Go to Activation')}</Btn>
        </div>
      </AdminShell>
    )
  }

  const o = a.offer
  const f = funnel(a, now)
  const phase = offerPhase(a, now)
  const end = Math.min(now, offerEnd(a))
  const pct = (x: number, y: number) => (y ? Math.round((x / y) * 100) : 0)
  const below = t('sub pragul de afișare', 'below the display threshold')
  const val = (x: number) => { const g = gate(x); return g == null ? DASH : n(g) }
  const sub = (x: number, y: number) => (gate(x) == null ? below : x ? <><CornerDownRight className="size-3" />{pct(x, y)}% {t('din primite', 'of received')}</> : t('nimeni', 'no one'))

  const funnelCard = (
    <div data-slot="card" className={cx(CARD, 'gap-5 py-5')}>
      <CardHeader title={o.title} desc={t(`${hhmm(o.sentAt)}–${hhmm(end)} · ${whoText(o, 'ro')}`, `${hhmm(o.sentAt)}–${hhmm(end)} · ${whoText(o, 'en')}`)} action={<PhaseBadge phase={phase} />} />
      <div data-slot="card-content" className="grid gap-5 px-6">
        <FunnelRow name={t('Au primit', 'Received')} def={t('notificarea, pe telefon', 'the notification, on their phone')} width={gate(f.received) != null && f.received ? 100 : 0} value={val(f.received)} pct={gate(f.received) == null ? below : t('toți', 'all')} />
        <FunnelRow last name={t('Au venit', 'Came')} def={t(`au stat ${o.minutes}${de(o.minutes)} minute la stand`, `stayed ${o.minutes} minutes at the booth`)} width={gate(f.came) == null ? 0 : pct(f.came, f.received)} value={val(f.came)} pct={sub(f.came, f.received)} />
      </div>
    </div>
  )

  const hideSpent = gate(f.came) == null
  const bp = hideSpent ? 0 : pct(f.spent, a.budget)
  const budgetCard = (
    <div data-slot="card" className={cx(CARD, 'gap-4 py-5')}>
      <div data-slot="card-header" className={CARD_HEADER}>
        <div data-slot="card-description" className="text-sm text-muted-foreground">{t('Puncte acordate din buget', 'Points given from budget')}</div>
        <div data-slot="card-title" className="admin-kpi tabular-nums">{hideSpent ? DASH : n(f.spent)}<span className="admin-label ml-1 text-muted-foreground">{t('din', 'of')} {n(a.budget)}</span></div>
      </div>
      <div data-slot="card-content" className="px-6"><div data-slot="progress" role="progressbar" aria-valuenow={bp} aria-valuemin={0} aria-valuemax={100} aria-label={t('Buget folosit', 'Budget used')} className="relative h-2 w-full overflow-hidden rounded-full bg-primary/20"><div className="h-full bg-primary" style={{ width: `${bp}%` }} /></div></div>
      <div data-slot="card-footer" className="flex items-center px-6"><p className="admin-caption text-muted-foreground">{phase === 'budget' ? t('bugetul s-a terminat; activarea s-a oprit singură', 'the budget ran out; the activation stopped on its own') : hideSpent ? below : t(`${f.came}${de(f.came)} vizite × ${o.stars}${de(o.stars)} puncte`, `${f.came} visits × ${o.stars} points`)}</p></div>
    </div>
  )

  const b0 = Math.floor(o.sentAt / STEP5) * STEP5
  const nb = Math.min(24, Math.max(8, Math.ceil((end - b0) / STEP5)))
  const values = Array.from({ length: nb }, (_, k) => { const s = b0 + k * STEP5; return s > end ? null : a.real.visitAt.filter(x => x >= s && x < s + STEP5).length })
  const peak = Math.max(0, ...values.map(v => v ?? 0))
  const chartCard = (
    <div data-slot="card" className={cx(CARD, 'gap-4 py-5')}>
      <CardHeader title={t('Vizite, din 5 în 5 minute', 'Visits, every 5 minutes')} desc={t('De la lansare până la încheiere', 'From launch to end')} />
      <div data-slot="card-content" className="grid gap-3 px-6">
        <Legend items={[['bar', t('Vizite', 'Visits')]]} />
        {f.came > 0 && gate(f.came) == null ? <p className="flex h-[120px] items-center justify-center text-sm text-muted-foreground">{t('Prea puține vizite ca să afișăm graficul.', 'Too few visits to show the chart.')}</p>
          : <BarChart values={values} labels={values.map((_, k) => (k % 2 ? '' : hhmm(b0 + (k + 1) * STEP5)))} highlight={-1} max={Math.max(4, Math.ceil((peak * 1.25) / 4) * 4)} aria={t('Vizite din 5 în 5 minute.', 'Visits every 5 minutes.')} />}
      </div>
    </div>
  )

  const seen = Object.values(a.seen)
  const seenCard = (
    <div data-slot="card" className={cx(CARD, 'gap-4 py-5')}>
      <CardHeader title={t('Cine a fost la tine în zonă', 'Who was in your zone')} desc={seen.length < 5 ? t('cât a rulat activarea', 'while the activation ran') : t(`${n(seen.length)}${de(seen.length)} oameni, cât a rulat activarea`, `${n(seen.length)} people, while the activation ran`)} />
      <div data-slot="card-content" className="px-6">{seen.length === 0 ? <p className="text-sm text-muted-foreground">{t('Nimeni în zonă cât a rulat.', 'No one in the zone while it ran.')}</p> : seen.length < 5 ? <p className="text-sm text-muted-foreground">{below}</p> : <Breakdown people={seen} />}</div>
    </div>
  )

  return (
    <AdminShell {...head} context={<>{t(`${closed.length} ${closed.length === 1 ? 'activare încheiată' : 'activări încheiate'} azi · standul BT, Promenadă`, `${closed.length} ${closed.length === 1 ? 'activation' : 'activations'} ended today · BT booth, Promenade`)}</>}>
      {phase === 'budget' && <AlertBox icon={<CirclePause />} className="mb-(--space-admin-gap)" title={t('Activarea s-a oprit la buget', 'The activation stopped at its budget')} text={t(`Bugetul de ${n(a.budget)}${de(a.budget)} puncte s-a terminat la ${hhmm(end)}.`, `The ${n(a.budget)}-point budget ran out at ${hhmm(end)}.`)} />}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,340px)] items-start gap-(--space-admin-gap)">
        <div className="grid min-w-0 gap-(--space-admin-gap)"><Table rows={closed} now={now} selectedId={a.offer.id} />{funnelCard}{chartCard}</div>
        <div className="grid min-w-0 gap-(--space-admin-gap)">{budgetCard}{seenCard}</div>
      </div>
    </AdminShell>
  )
}
