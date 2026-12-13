import { haptic } from '../native'
import { ArrowRight, Gift, MapPin } from 'lucide-react'
import { useStore } from '../state/store'
import { startTracking, moveMeTo } from '../state/location'
import { useLang, useT } from './i18n'
import { cx, DetailHeader, Gap, NetAlert, PageButton, PageLink, Phone, Tag } from './kit'
import { useIntranet } from './state'
import { offerState, setOffersOn, useOnline } from './engine'
import { minutesLeft, OfferBadge, useTick } from './Home'
import { VenueMap } from './VenueMap'
import { atPlace, PLACES, zoneName } from './zones'

export function OfferScreen({ id }: { id: string }) {
  const t = useT()
  const lang = useLang(s => s.lang)
  useTick(1000)
  const o = useIntranet(s => s.offers[id])
  const visit = useIntranet(s => s.visits.find(v => v.offerId === id))
  useIntranet(s => s.offersOn)
  const online = useOnline()
  const me = useStore(s => s.me)
  const back = () => useIntranet.getState().openOffer(null)
  if (!o) return null
  const st = offerState(o)
  const generic = st === 'generic'
  const place = PLACES[o.poiId]
  const here = !!place && atPlace(me.pos, place)
  const left = minutesLeft(o)
  const zone = zoneName(o.zone, lang)
  const leftText = st === 'used' && visit ? t(`azi, la ${hhmm(visit.at)}`, `today at ${hhmm(visit.at)}`) : st === 'expired' ? t(`s-a încheiat la ${hhmm(o.until)}`, `ended at ${hhmm(o.until)}`) : left === null ? t('până la închidere', 'until closing') : online ? t(`mai ține ${left} min`, `${left} min left`) : t(`mai ținea ${left} min`, `had ${left} min left`)
  const muted = st === 'expired'
  const note = st === 'expired' ? t('Activarea s-a încheiat. Următoarea apare în Acasă.', 'This activation has ended. The next one shows up in Home.')
    : st === 'used' && visit ? t(`Ai fost la stand azi, la ${hhmm(visit.at)}.`, `You were at the booth today at ${hhmm(visit.at)}.`) : null
  const go = () => {
    haptic('medium')
    const st2 = useStore.getState()
    if (place) {
      const me2 = st2.me.real ? st2.me.pos : null
      if (!st2.me.real) moveMeTo(place.center)
      st2.setRoute({ to: place.center, label: t(o.place.ro, o.place.en) })
      st2.select(null)
      if (me2) st2.fly([(me2[0] + place.center[0]) / 2, (me2[1] + place.center[1]) / 2], Math.min(1600, Math.max(320, Math.hypot(me2[0] - place.center[0], me2[1] - place.center[1]) * 1.8)))
      else st2.fly(place.center, 260)
    }
    useIntranet.getState().setReturnTo(o.id)
    back()
    st2.setTab('map')
  }
  return (
    <Phone>
      <DetailHeader title={o.title} onBack={back} />
      <Gap h={14} />
      <div className="flex items-center gap-2 px-(--space-gutter)"><OfferBadge st={st} /><Tag>{o.brand}</Tag></div>
      <Gap h={12} />
      {!online && <><NetAlert kind="offline" text={t('Activarea e cea primită ultima dată. Poate s-a schimbat între timp.', 'This is the activation as last received. It may have changed since.')} /><Gap h={14} /></>}
      <p className="user-lead px-(--space-gutter-feed)">{o.desc ? o.desc : t(`${o.brand} te așteaptă la ${o.place.ro}.`, `${o.brand} is waiting for you at the ${o.place.en}.`)}</p>
      <Gap h={16} />
      {o.prize && (
        <>
          <div className="px-(--space-gutter-feed)">
            <div className="flex gap-3 rounded-xl border border-border bg-card p-[14px]">
              <Gift className={cx('mt-[2px] size-5 shrink-0', muted ? 'text-muted-foreground' : 'text-primary')} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="user-label-sm uppercase text-muted-foreground">{t('Premii', 'Prizes')}</p>
                <p className={cx('user-body-card mt-[4px] whitespace-pre-line', muted ? 'text-muted-foreground' : 'text-foreground')}>{o.prize}</p>
                <p className="user-meta mt-[8px] text-muted-foreground">{leftText}</p>
              </div>
            </div>
          </div>
          <Gap h={16} />
        </>
      )}
      {!generic && (
        <>
          <ul className="flex flex-col gap-3 px-(--space-gutter)">
            <li className="flex items-start gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-primary" /><span className="user-body-sm">{t(`Vii la ${o.place.ro}, în ${zone}.`, `Come to the ${o.place.en}, in the ${zone}.`)}</span></li>
            <li className="flex items-start gap-3"><Gift className="mt-0.5 size-5 shrink-0 text-primary" /><span className="user-body-sm">{t(`Premiile le primești de la echipa ${o.brand}, la stand.`, `The ${o.brand} team hands out the prizes at the booth.`)}</span></li>
          </ul>
          <Gap h={16} />
        </>
      )}
      <div className="px-(--space-gutter-feed)">
        <div className="relative overflow-hidden rounded-xl border border-border">
          {generic ? <VenueMap ratio={358 / 170} /> : <VenueMap focus="padel" span={230} ratio={358 / 170} highlight dy={14} />}
          {!generic && <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2"><span className="user-caption inline-flex h-[23.5px] items-center gap-1 rounded-[4px] bg-primary px-2 whitespace-nowrap text-primary-foreground [&>svg]:size-3"><MapPin />{t(o.place.ro, o.place.en)} · {zone}</span></span>}
        </div>
      </div>
      <Gap h={14.5} />
      <div className="px-(--space-gutter)">
        {generic ? (
          <>
            {useIntranet.getState().consent !== 'yes'
              ? <PageButton arrow={false} onClick={() => { startTracking(); useIntranet.getState().setConsent('yes') }}>{t('Pornește locația', 'Turn on location')}</PageButton>
              : <PageButton onClick={go}>{t('Vezi pe hartă', 'See on the map')}</PageButton>}
            {useIntranet.getState().consent !== 'yes' && <p className="user-body-sm mt-[14px] text-center text-muted-foreground">{t('Cu locația pornită, îți arătăm drumul până la stand.', 'With location on, we show you the way to the booth.')}</p>}
          </>
        ) : st === 'used' ? (
          <PageButton onClick={go}>{t('Vezi pe hartă', 'See on the map')}</PageButton>
        ) : (
          here && st === 'active' ? (
            <p role="status" className="user-body-sm flex min-h-12 items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 text-center text-foreground"><MapPin className="size-5 shrink-0 text-primary" />{t(`Ești la ${o.place.ro}. Rămâi pe aproape.`, `You’re at the ${o.place.en}. Stay close.`)}</p>
          ) : <Btn2 disabled={st !== 'active'} onClick={go}>{t('Arată-mi drumul', 'Show me the way')}</Btn2>
        )}
        {note && <p className="user-body-sm mt-[14px] text-center text-muted-foreground">{note}</p>}
        <PageLink onClick={() => { void setOffersOn(false); back() }}>{t('Oprește activările', 'Turn off activations')}</PageLink>
      </div>
    </Phone>
  )
}

function Btn2({ children, disabled, onClick }: { children: React.ReactNode; disabled: boolean; onClick(): void }) {
  return <PageButton arrow={false} disabled={disabled} onClick={onClick}>{children}{!disabled && <> <ArrowRight /></>}</PageButton>
}

function hhmm(ts: number) {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
