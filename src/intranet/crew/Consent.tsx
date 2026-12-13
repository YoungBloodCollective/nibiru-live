import type { ReactNode } from 'react'
import { Check, Gift, MessageCircle, Users, X } from 'lucide-react'
import { startTracking } from '../../state/location'
import { useSquad } from '../../state/squad'
import { useT } from '../i18n'
import { CloseBtn, cx, Gap, Helmets, PageButton, PageLink, Phone } from '../kit'
import { useIntranet } from '../state'

const Benefit = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => <li className="flex items-center gap-3 [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-primary">{icon}<span className="user-body-sm">{children}</span></li>
const Lost = ({ ok, children }: { ok: boolean; children: ReactNode }) => (
  <li className="flex items-center gap-3">
    {ok ? <Check className="size-5 shrink-0 text-foreground" aria-hidden /> : <X className="size-5 shrink-0 text-muted-foreground" aria-hidden />}
    <span className={cx('user-body-sm', !ok && 'text-muted-foreground')}>{children}</span>
  </li>
)

export function useBrandNote() {
  const t = useT()
  return t('Brandurile primesc doar totaluri anonime, fără nume: zona, distanța față de stand, sexul, grupa de vârstă și cât ai cheltuit azi, pe intervale. Le oprești din Profil.', 'Brands only get anonymous totals, with no name: your zone, distance to their booth, sex, age group and how much you spent today, in ranges. Turn it off in Profile.')
}

export function Consent() {
  const t = useT()
  const consent = useIntranet(s => s.consent)
  const hasSquad = useSquad(s => !!s.squad)
  const { setConsent, setCrewView } = useIntranet.getState()
  const privacy = t('Gașca vede doar zona în care ești, nu locul exact.', 'Your crew sees only your zone, not your exact spot.')
  const brands = useBrandNote()
  const accept = () => {
    startTracking()
    setConsent('yes')
    setCrewView('consent')
  }
  const refuse = () => {
    setConsent('no')
    setCrewView('consent')
  }
  const close = () => {
    if (consent === null) setConsent('no')
    setCrewView(hasSquad ? 'zones' : 'setup')
  }

  if (consent === 'no') {
    return (
      <Phone top={70.5}>
        <CloseBtn onClick={close} />
        <Gap h={79} />
        <div className="px-(--space-gutter) text-center">
          <h1 className="user-hero uppercase">{t('Fără', 'Without')}<br />{t('locație', 'location')}</h1>
          <p className="user-body mx-auto mt-[10.5px] max-w-[320px] text-muted-foreground">{t('Rămâi în festival, dar cu mai puțin. Te poți răzgândi oricând.', 'You’re still in, with less. You can change your mind anytime.')}</p>
        </div>
        <Gap h={27} />
        <ul className="flex flex-col gap-3 px-(--space-gutter)">
          <Lost ok>{t('Primești activări generice', 'You get generic activations')}</Lost>
          <Lost ok={false}>{t('Nu vezi gașca pe zone', 'You don’t see your crew by zone')}</Lost>
          <Lost ok={false}>{t('Nu primești activări de la standurile din jur', 'You don’t get activations from nearby booths')}</Lost>
        </ul>
        <Gap h={27} />
        <div className="px-(--space-gutter)">
          <PageButton arrow={false} onClick={accept}>{t('Pornește locația', 'Turn on location')}</PageButton>
          <p className="user-body-sm mt-[14px] text-center text-muted-foreground">{privacy}</p>
        </div>
      </Phone>
    )
  }

  const accepted = consent === 'yes'
  return (
    <Phone tab={accepted} top={70.5}>
      <CloseBtn onClick={close} />
      <Gap h={8} />
      <div className="px-(--space-gutter)"><Helmets /></div>
      <Gap h={18} />
      <div className="px-(--space-gutter) text-center">
        <h1 className="user-hero uppercase">{accepted ? <>{t('Ești', 'You’re')}<br />{t('în joc', 'in')}</> : <>{t('Gașca ta,', 'Your crew,')}<br />{t('pe zone', 'by zone')}</>}</h1>
        <p className="user-body mx-auto mt-[10.5px] max-w-[320px] text-muted-foreground">{accepted ? t('Locația e pornită. Hai să-ți faci gașca.', 'Location is on. Let’s set up your crew.') : t('Găsește-ți prietenii în festival și scrie-le, chiar și fără internet.', 'Find your friends at the festival and message them, even without internet.')}</p>
      </div>
      <Gap h={24} />
      <ul className="flex flex-col gap-3 px-(--space-gutter)">
        <Benefit icon={<Users aria-hidden />}>{t('Vezi în ce zonă e fiecare din gașcă', 'See which zone each friend is in')}</Benefit>
        <Benefit icon={<MessageCircle aria-hidden />}>{t('Chat care merge și fără internet', 'Chat that works without internet')}</Benefit>
        <Benefit icon={<Gift aria-hidden />}>{t('Activări și premii de la standurile din jur', 'Activations and prizes from nearby booths')}</Benefit>
      </ul>
      <Gap h={24} />
      <div className="px-(--space-gutter)">
        {accepted
          ? <PageButton onClick={() => setCrewView(hasSquad ? 'zones' : 'setup')}>{hasSquad ? t('Vezi gașca', 'See your crew') : t('Fă-ți gașca', 'Set up your crew')}</PageButton>
          : <PageButton arrow={false} onClick={accept}>{t('Pornește locația', 'Turn on location')}</PageButton>}
        <p className="user-body-sm mt-[14px] text-center text-muted-foreground">{privacy}</p>
        {!accepted && <p className="user-body-sm mt-[8px] text-center text-muted-foreground">{brands}</p>}
        {!accepted && <PageLink onClick={refuse}>{t('Nu acum', 'Not now')}</PageLink>}
      </div>
    </Phone>
  )
}
