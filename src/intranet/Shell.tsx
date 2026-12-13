import { useEffect } from 'react'
import { ChevronLeft } from 'lucide-react'
import { useStore, type Tab } from '../state/store'
import { useSquad } from '../state/squad'
import { cx, FOCUS, TabBar, type UserTab } from './kit'
import { useT } from './i18n'
import { useIntranet } from './state'
import { startIntranet } from './engine'
import { HomeScreen } from './Home'
import { OfferScreen } from './OfferScreen'
import { ProfileScreen } from './Profile'
import { CrewTab } from './crew/CrewTab'

const TO_USER: Partial<Record<Tab, UserTab>> = { home: 'home', gasca: 'crew', map: 'map', profile: 'profile' }
const FROM_USER: Record<UserTab, Tab> = { home: 'home', crew: 'gasca', map: 'map', profile: 'profile' }

export const INTRANET = !new URLSearchParams(location.search).has('clasic')
if (INTRANET && useStore.getState().tab === 'map' && !new URLSearchParams(location.search).has('harta')) useStore.setState({ tab: 'home' })
const CONTACT_LINK = new URLSearchParams(location.search).get('contact')
if (INTRANET && CONTACT_LINK) {
  const q = new URLSearchParams(location.search)
  q.delete('contact')
  history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}${location.hash}`)
  useIntranet.setState({ pendingContact: CONTACT_LINK, crewView: 'contact' })
  useStore.setState({ tab: 'gasca' })
}

export function IntranetLayer() {
  const tab = useStore(s => s.tab)
  const setTab = useStore(s => s.setTab)
  const offerOpen = useIntranet(s => s.offerOpen)
  const consent = useIntranet(s => s.consent)
  const crewView = useIntranet(s => s.crewView)
  const unread = useSquad(s => s.unread)
  const returnTo = useIntranet(s => s.returnTo)
  const t = useT()
  const user = TO_USER[tab] ?? 'home'
  useEffect(() => { void startIntranet() }, [])

  useEffect(() => { if (!TO_USER[tab]) setTab('home') }, [tab, setTab])
  useEffect(() => { if (tab !== 'map') useIntranet.getState().setReturnTo(null) }, [tab])
  const hideBar = (user === 'crew' && (consent === null || crewView === 'chat' || crewView === 'consent')) || !!offerOpen
  return (
    <>
      {user === 'home' && !offerOpen && <HomeScreen />}
      {user === 'profile' && !offerOpen && <ProfileScreen />}
      {user === 'crew' && !offerOpen && <CrewTab />}
      {offerOpen && <OfferScreen id={offerOpen} />}
      {user === 'map' && returnTo && !offerOpen && (
        <div data-theme="dark" className="absolute left-3 z-50" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 9px)' }}>
          <button type="button" onClick={() => { useIntranet.getState().openOffer(returnTo); setTab('home') }} className={cx('user-btn inline-flex h-[38px] items-center gap-1 rounded-full bg-primary pr-4 pl-2.5 text-primary-foreground shadow-lg', FOCUS)}><ChevronLeft className="size-5" />{t('Înapoi la activare', 'Back to the activation')}</button>
        </div>
      )}
      {!hideBar && <TabBar active={user} onTab={t => { useIntranet.getState().openOffer(null); setTab(FROM_USER[t]) }} badge={{ crew: unread }} />}
    </>
  )
}
