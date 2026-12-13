import { useEffect, useState } from 'react'
import { ArrowRight, MapPin, Search, User, Users } from 'lucide-react'
import { useStore } from '../state/store'
import { gpsPos, startTracking } from '../state/location'
import { useExplore } from '../ui/Explore'
import { useBrandNote } from './crew/Consent'
import { useLang, useT } from './i18n'
import { Btn, CardButton, cx, FOCUS, Gap, IconBtn, OfferCard, PageButton, Phone, StatusBadge, SecondaryBadge } from './kit'
import { useIntranet } from './state'
import { eligible, offerState, setOffersOn, type OfferState } from './engine'
import type { Offer } from './protocol'
import { distTo, PLACES, STAND, zoneName, zoneOf } from './zones'

export const NEAR_M = 1000

export function offerDist(o: Offer) {
  return distTo(gpsPos(), PLACES[o.poiId] ?? STAND)
}

export function isNear(o: Offer, d: number | null) {
  const pos = gpsPos()
  if (o.audience === 'mine') return !!pos && zoneOf(pos) === o.zone
  return d !== null && d <= NEAR_M
}

export function useTick(ms = 15000) {
  const [, set] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => set(x => x + 1), ms)
    return () => window.clearInterval(id)
  }, [ms])
}

export function minutesLeft(o: Offer, now = Date.now()) {
  return o.until > 0 ? Math.max(0, Math.ceil((o.until - now) / 60000)) : null
}

export function useOffers() {
  const offers = useIntranet(s => s.offers)
  useIntranet(s => s.visits)
  useIntranet(s => s.offersOn)
  useIntranet(s => s.consent)
  useStore(s => s.me.real)
  return Object.values(offers).filter(eligible).sort((a, b) => b.sentAt - a.sentAt)
}

export function OfferBadge({ st }: { st: OfferState }) {
  const t = useT()
  if (st === 'generic') return <SecondaryBadge>{t('Activare generică', 'Generic activation')}</SecondaryBadge>
  if (st === 'expired') return <StatusBadge dot="bg-muted-foreground">{t('Expirată', 'Expired')}</StatusBadge>
  if (st === 'used') return <StatusBadge dot="bg-success">{t('Ai fost', 'Visited')}</StatusBadge>
  return <StatusBadge dot="bg-success">{t('Activă', 'Active')}</StatusBadge>
}

function HomeOffer({ o }: { o: Offer }) {
  const t = useT()
  const lang = useLang(s => s.lang)
  const st = offerState(o)
  const left = minutesLeft(o)
  const leftText = st === 'expired' ? t('s-a încheiat', 'ended') : left === null ? t('până la închidere', 'until closing') : t(`mai ține ${left} min`, `${left} min left`)
  return (
    <OfferCard
      thumb={o.brand}
      title={o.title}
      badge={<OfferBadge st={st} />}
      sub={`${o.brand} · ${zoneName(o.zone, lang)} · ${leftText}`}
      desc={o.desc}
      prize={o.prize || undefined}
      prizeLabel={t('Premii', 'Prizes')}
      muted={st === 'expired'}
      body={!o.prize ? t(`${o.brand} te așteaptă la ${o.place.ro}. Treci când vrei.`, `${o.brand} is waiting for you at the ${o.place.en}. Drop by anytime.`) : undefined}
      button={<CardButton onClick={() => useIntranet.getState().openOffer(o.id)}>{t('Vezi activarea', 'See the activation')} <ArrowRight className="size-5" /></CardButton>}
    />
  )
}

function Poster({ tone, zone, big, title, date, tag, onOpen }: { tone: string; zone: string; big: [string, string]; title: string; date: string; tag?: string; onOpen(): void }) {
  return (
    <button type="button" onClick={onOpen} className={cx('w-[164px] shrink-0 overflow-hidden rounded-[16px] border border-foreground bg-card text-left', FOCUS)}>
      <div className="relative flex h-[132px] items-start justify-center border-b border-foreground bg-white pt-[14px]"><img src="/brands/bt.png" alt={big[0]} className="h-[80px] w-auto" /><span className={cx('user-caption absolute bottom-[8px] left-[10px] rounded-[4px] px-[6px] py-[1px] font-semibold text-brand-foreground uppercase', tone)}>{big[1]}</span></div>
      <div className="px-[12px] pt-[10px] pb-[12px]"><h3 className="user-poster-title-sm line-clamp-2 min-h-[33px]">{title}</h3><p className="user-caption mt-[5px] line-clamp-2 text-muted-foreground">{date}</p><p className="mt-[9px]"><span data-slot="badge" className="user-caption inline-flex h-[23.5px] w-fit items-center rounded-[4px] bg-primary px-2 whitespace-nowrap text-primary-foreground">{tag ?? zone}</span></p></div>
    </button>
  )
}

function Action({ tone, icon, title, body, label, onClick }: { tone: 'sky' | 'violet' | 'yellow'; icon: React.ReactNode; title: string; body: string; label: string; onClick(): void }) {
  const C = {
    sky: ['border-tone-sky', 'border-tone-sky text-tone-sky', 'bg-tone-sky!'],
    violet: ['border-tone-violet', 'border-tone-violet text-tone-violet', 'bg-tone-violet!'],
    yellow: ['border-tone-yellow', 'border-tone-yellow text-tone-yellow', 'bg-tone-yellow!'],
  }[tone]
  return (
    <article className={cx('rounded-lg border bg-background px-[18.5px] pt-[17.5px] pb-[17px]', C[0])}>
      <div className="flex items-start justify-between gap-4"><h3 className="user-card-title">{title}</h3><span className={cx('-mr-[1.5px] flex size-[39px] shrink-0 items-center justify-center rounded-sm border [&>svg]:size-6', C[1])}>{icon}</span></div>
      <p className="user-body-card mt-[10.5px] text-subtle-foreground">{body}</p>
      <Btn v="ghost" s="pill" className={cx('mt-[10px] w-full text-brand-foreground!', C[2])} onClick={onClick}>{label} <ArrowRight /></Btn>
    </article>
  )
}

export function HomeScreen() {
  const t = useT()
  useTick()
  const offers = useOffers().filter(o => offerState(o) !== 'expired')
  const near = offers.map(o => ({ o, d: offerDist(o) ?? Infinity })).filter(x => isNear(x.o, x.d)).sort((a, b) => a.d - b.d)
  const rest = offers.filter(o => !near.some(x => x.o.id === o.id))
  const lang = useLang(s => s.lang)
  const offersOn = useIntranet(s => s.offersOn)
  const consent = useIntranet(s => s.consent)
  const setTab = useStore(s => s.setTab)
  const brandNote = useBrandNote()
  const turnOn = () => { startTracking(); useIntranet.getState().setConsent('yes') }
  return (
    <Phone>
      <header className="flex items-center gap-[10.5px] px-(--space-gutter)">
        <button type="button" onClick={() => { useExplore.getState().set(true, true); setTab('map') }} className={cx('user-caption flex h-[35px] min-w-0 flex-1 items-center gap-2 rounded-sm border border-input bg-transparent px-[11px] text-left text-muted-foreground', FOCUS)}><Search className="size-4 shrink-0 text-foreground" />{t('Caută un stand…', 'Search for a booth…')}</button>
        <IconBtn icon={<User className="size-[18px]" />} label={t('Profil', 'Profile')} onClick={() => setTab('profile')} />
      </header>
      <Gap h={30} />
      <div className="flex items-center justify-between gap-4 pl-(--space-gutter) pr-[22.5px]">
        <h2 className="user-section">{t('Activări', 'Activations')}<br /><span className="text-primary">{t('lângă tine', 'near you')}</span></h2>
        <button type="button" onClick={() => setTab('map')} className={cx('user-btn inline-flex shrink-0 items-center gap-0.5 rounded-sm text-foreground', FOCUS)}>{t('Vezi harta', 'See the map')} <ArrowRight className="size-3.5 text-primary" /></button>
      </div>
      <Gap h={16} />
      {!offersOn ? (
        <div className="px-(--space-gutter-feed)"><div className="rounded-xl border border-dashed border-border-strong/60 px-[14px] py-[18px]">
          <p className="user-body-sm text-muted-foreground">{t('Activările sunt oprite. Nu mai primești notificări de la branduri. Gașca și chatul rămân.', 'Activations are off. You no longer get notifications from brands. Your crew and chat stay.')}</p>
          <Gap h={12} />
          <PageButton arrow={false} onClick={() => void setOffersOn(true)}>{t('Pornește activările', 'Turn on activations')}</PageButton>
        </div></div>
      ) : consent !== 'yes' ? (
        <div className="px-(--space-gutter-feed)"><div className="rounded-xl border border-dashed border-border-strong/60 px-[14px] py-[18px]">
          <p className="user-body-sm">{t('Pornește locația ca să vezi activările de la standurile din jurul tău, cu premiile lor.', 'Turn on location to see activations from the booths around you, with their prizes.')}</p>
          <Gap h={12} />
          <PageButton arrow={false} onClick={turnOn}>{t('Pornește locația', 'Turn on location')}</PageButton>
          <p className="user-caption mt-[10px] text-muted-foreground">{brandNote}</p>
        </div></div>
      ) : near.length ? (
        <div className="flex gap-(--space-grid) overflow-x-auto pl-(--space-gutter-feed) pr-(--space-gutter-feed) [scrollbar-width:none]">
          {near.map(({ o, d }, i) => <Poster key={o.id} tone={i % 2 ? 'bg-tone-sky' : 'bg-tone-violet'} zone={zoneName(o.zone, lang)} big={[o.brand, o.audience === 'mine' ? t('în zona ta', 'in your zone') : d < 15 ? t('aici', 'here') : t(`la ${Math.round(d / 10) * 10} m`, `${Math.round(d / 10) * 10} m away`)]} title={o.title} date={o.prize ? t(`Premii: ${o.prize}`, `Prizes: ${o.prize}`) : o.place.ro} tag={offerState(o) === 'used' ? t('Ai fost', 'Visited') : undefined} onOpen={() => useIntranet.getState().openOffer(o.id)} />)}
        </div>
      ) : (
        <div className="px-(--space-gutter-feed)"><div className="rounded-xl border border-dashed border-border-strong/60 px-[14px] py-[18px]"><p className="user-body-sm text-muted-foreground">{t('Nicio activare în jurul tău acum. Când treci pe lângă un stand cu activare, apare aici.', 'No activations around you right now. When you pass a booth with one, it shows up here.')}</p></div></div>
      )}
      {offersOn && (rest.length || !near.length) ? (
        <>
          <Gap h={36} />
          <div className="px-(--space-gutter-feed)">
            <h2 className="user-section-lg"><span className="text-primary">{t('Activări', 'Activations')}</span> {t('pentru tine', 'for you')}</h2>
            <p className="user-body-sm mt-[5.5px] text-muted-foreground">{t('Le vezi oriunde ai fi în festival. Treci pe la stand și primești premiile.', 'You see these anywhere in the festival. Drop by the booth and get the prizes.')}</p>
          </div>
          <Gap h={12} />
          {rest.length ? (
            <div className="flex flex-col gap-(--space-stack) px-(--space-gutter-feed)">{rest.map(o => <HomeOffer key={o.id} o={o} />)}</div>
          ) : (
            <div className="px-(--space-gutter-feed)"><div className="rounded-xl border border-dashed border-border-strong/60 px-[14px] py-[18px]"><p className="user-body-sm text-muted-foreground">{t('Încă nu ai activări. Apar aici când un brand din festival lansează una.', 'No activations yet. They show up here when a brand at the festival launches one.')}</p></div></div>
          )}
        </>
      ) : null}
      <Gap h={36} />
      <div className="flex flex-col gap-[14.5px] px-(--space-gutter)">
        <Action tone="sky" icon={<Users />} title={t('Găsește-ți gașca', 'Find your crew')} body={t('Vezi în ce zonă sunt prietenii tăi și scrie-le, chiar și când nu ai semnal.', 'See which zone your friends are in and message them, even with no signal.')} label={t('Deschide gașca', 'Open crew')} onClick={() => setTab('gasca')} />
        <Action tone="violet" icon={<MapPin />} title={t('Harta festivalului', 'Festival map')} body={t('Zone, standuri și scene, toate într-un loc.', 'Zones, booths and stages, all in one place.')} label={t('Deschide harta', 'Open map')} onClick={() => setTab('map')} />
      </div>
    </Phone>
  )
}
