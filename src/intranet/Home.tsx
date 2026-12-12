import { useEffect, useState } from 'react'
import { ArrowRight, MapPin, Search, Star, User, Users } from 'lucide-react'
import { useStore } from '../state/store'
import { startTracking } from '../state/location'
import { useExplore } from '../ui/Explore'
import { useBrandNote } from './crew/Consent'
import { useLang, useT } from './i18n'
import { Btn, CardButton, cx, FOCUS, Gap, IconBtn, OfferCard, PageButton, Phone, StatusBadge, SecondaryBadge } from './kit'
import { useIntranet } from './state'
import { eligible, offerState, setOffersOn, type OfferState } from './engine'
import type { Offer } from './protocol'
import { zoneName } from './zones'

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
  if (st === 'budget') return <StatusBadge dot="bg-warning">{t('Puncte terminate', 'Out of points')}</StatusBadge>
  if (st === 'used') return <StatusBadge dot="bg-success">{t('Folosită', 'Used')}</StatusBadge>
  return <StatusBadge dot="bg-success">{t('Activă', 'Active')}</StatusBadge>
}

function HomeOffer({ o }: { o: Offer }) {
  const t = useT()
  const lang = useLang(s => s.lang)
  const st = offerState(o)
  const left = minutesLeft(o)
  const leftText = st === 'expired' ? t('s-a încheiat', 'ended') : left === null ? t('până la închidere', 'until closing') : t(`mai ține ${left} min`, `${left} min left`)
  const generic = st === 'generic'
  return (
    <OfferCard
      thumb={o.brand}
      title={o.title}
      badge={<OfferBadge st={st} />}
      sub={`${o.brand} · ${zoneName(o.zone, lang)} · ${leftText}`}
      desc={o.desc}
      {...(generic ? { body: t(`${o.brand} te așteaptă la ${o.place.ro}. Treci când vrei.`, `${o.brand} is waiting for you at the ${o.place.en}. Drop by anytime.`) } : {
        leftFig: `${o.minutes} min`,
        leftLabel: t('Cât stai', 'Time to stay'),
        rightTop: st === 'used' ? t('Ai primit', 'You got') : t('Primești', 'You get'),
        rightFig: t(`+${o.stars} puncte`, `+${o.stars} points`),
        rightNote: t('pe brățară, după vizită', 'on your wristband, after the visit'),
        rightMuted: st === 'expired' || st === 'budget',
      })}
      button={<CardButton onClick={() => useIntranet.getState().openOffer(o.id)}>{t('Vezi activarea', 'See the activation')} <ArrowRight className="size-5" /></CardButton>}
    />
  )
}

function Poster({ tone, zone, big, title, date, onOpen }: { tone: string; zone: string; big: [string, string]; title: string; date: string; onOpen(): void }) {
  return (
    <button type="button" onClick={onOpen} className={cx('w-[224px] shrink-0 overflow-hidden rounded-[18.5px] border border-foreground bg-card text-left', FOCUS)}>
      <div className={cx('flex aspect-[224/317] flex-col justify-end gap-1 border-b border-foreground p-4 text-brand-foreground', tone)}><span className="user-label uppercase">{zone}</span><span className="font-heading text-[24px] leading-[27px] font-black uppercase">{big[0]}<br />{big[1]}</span></div>
      <div className="px-[15px] pt-[12px] pb-[15px]"><h3 className="user-poster-title-sm line-clamp-2 min-h-[33px]">{title}</h3><p className="user-caption mt-[5px] text-muted-foreground">{date}</p><p className="mt-[9px]"><span data-slot="badge" className="user-caption inline-flex h-[23.5px] w-fit items-center rounded-[4px] bg-primary px-2 whitespace-nowrap text-primary-foreground">{zone}</span></p></div>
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
  const offers = useOffers()
  const offersOn = useIntranet(s => s.offersOn)
  const consent = useIntranet(s => s.consent)
  const setTab = useStore(s => s.setTab)
  const select = useStore(s => s.select)
  const brandNote = useBrandNote()
  const turnOn = () => { startTracking(); useIntranet.getState().setConsent('yes') }
  return (
    <Phone>
      <header className="flex items-center gap-[10.5px] px-(--space-gutter)">
        <button type="button" onClick={() => { useExplore.getState().set(true, true); setTab('map') }} className={cx('user-caption flex h-[35px] min-w-0 flex-1 items-center gap-2 rounded-sm border border-input bg-transparent px-[11px] text-left text-muted-foreground', FOCUS)}><Search className="size-4 shrink-0 text-foreground" />{t('Caută un stand…', 'Search for a booth…')}</button>
        <IconBtn icon={<User className="size-[18px]" />} label={t('Profil', 'Profile')} onClick={() => setTab('profile')} />
      </header>
      <Gap h={30} />
      <div className="px-(--space-gutter-feed)">
        <h2 className="user-section-lg"><span className="text-primary">{t('Activări', 'Activations')}</span> {t('pentru tine', 'for you')}</h2>
        <p className="user-body-sm mt-[5.5px] text-muted-foreground">{!offersOn ? t('Activările sunt oprite. Nu mai primești notificări de la branduri. Gașca și chatul rămân.', 'Activations are off. You no longer get notifications from brands. Your crew and chat stay.') : t('Vin de la brandurile din festival. Punctele ajung pe brățară.', 'From the brands at the festival. Points go on your wristband.')}</p>
      </div>
      <Gap h={12} />
      {!offersOn ? (
        <div className="px-(--space-gutter)"><Gap h={8} /><PageButton arrow={false} onClick={() => void setOffersOn(true)}>{t('Pornește activările', 'Turn on activations')}</PageButton></div>
      ) : consent !== 'yes' ? (
        <div className="px-(--space-gutter-feed)"><div className="rounded-xl border border-dashed border-border-strong/60 px-[14px] py-[18px]">
          <p className="user-body-sm">{t('Pornește locația ca să primești activări de la standurile din jur. Punctele vin doar când telefonul confirmă că ai stat la stand.', 'Turn on location to get activations from the booths around you. Points only come when your phone confirms you stayed at the booth.')}</p>
          <Gap h={12} />
          <PageButton arrow={false} onClick={turnOn}>{t('Pornește locația', 'Turn on location')}</PageButton>
          <p className="user-caption mt-[10px] text-muted-foreground">{brandNote}</p>
        </div></div>
      ) : offers.length ? (
        <div className="flex flex-col gap-(--space-stack) px-(--space-gutter-feed)">{offers.slice(0, 3).map(o => <HomeOffer key={o.id} o={o} />)}</div>
      ) : (
        <div className="px-(--space-gutter-feed)"><div className="rounded-xl border border-dashed border-border-strong/60 px-[14px] py-[18px]"><p className="user-body-sm text-muted-foreground">{t('Încă nu ai activări. Apar aici când un brand din festival lansează una.', 'No activations yet. They show up here when a brand at the festival launches one.')}</p></div></div>
      )}
      <Gap h={36} />
      <div className="flex items-center justify-between gap-4 pl-(--space-gutter) pr-[22.5px]">
        <h2 className="user-section">{t('De văzut', 'Worth seeing')}<br /><span className="text-primary">{t('lângă tine', 'near you')}</span></h2>
        <button type="button" onClick={() => setTab('map')} className={cx('user-btn inline-flex shrink-0 items-center gap-0.5 rounded-sm text-foreground', FOCUS)}>{t('Vezi tot', 'See all')} <ArrowRight className="size-3.5 text-primary" /></button>
      </div>
      <Gap h={16} />
      <div className="flex gap-(--space-grid) overflow-x-auto pl-(--space-gutter-feed) [scrollbar-width:none]">
        <Poster tone="bg-tone-violet" zone={t('Promenadă', 'Promenade')} big={[t('Padel', 'Padel'), t('cu BT', 'with BT')]} title={t('Terenul de padel BT: meciuri toată ziua', 'BT padel court: matches all day')} date={t('24 iunie', '24 June')} onOpen={() => select({ type: 'poi', id: 'nib-146' })} />
        <Poster tone="bg-tone-sky" zone={t('Arenă', 'Arena')} big={[t('Colțul', 'Photo'), t('foto', 'corner')]} title={t('Colțul foto de la intrarea în Arenă', 'The photo corner at the Arena entrance')} date={t('24 iunie', '24 June')} onOpen={() => select({ type: 'poi', id: 'nib-155' })} />
      </div>
      <Gap h={36} />
      <div className="flex flex-col gap-[14.5px] px-(--space-gutter)">
        <Action tone="sky" icon={<Users />} title={t('Găsește-ți gașca', 'Find your crew')} body={t('Vezi în ce zonă sunt prietenii tăi și scrie-le, chiar și când nu ai semnal.', 'See which zone your friends are in and message them, even with no signal.')} label={t('Deschide gașca', 'Open crew')} onClick={() => setTab('gasca')} />
        <Action tone="violet" icon={<MapPin />} title={t('Harta festivalului', 'Festival map')} body={t('Zone, standuri și scene, toate într-un loc.', 'Zones, booths and stages, all in one place.')} label={t('Deschide harta', 'Open map')} onClick={() => setTab('map')} />
        <Action tone="yellow" icon={<Star />} title={t('Punctele tale', 'Your points')} body={t('Vezi câte puncte ai pe brățară și unde le poți cheltui.', 'See how many points are on your wristband and where to spend them.')} label={t('Vezi punctele', 'See points')} onClick={() => setTab('profile')} />
      </div>
    </Phone>
  )
}
