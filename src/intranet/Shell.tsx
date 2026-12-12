import { useEffect } from 'react'
import { useStore, type Tab } from '../state/store'
import { useSquad } from '../state/squad'
import { TabBar, type UserTab } from './kit'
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

export function IntranetLayer() {
  const tab = useStore(s => s.tab)
  const setTab = useStore(s => s.setTab)
  const offerOpen = useIntranet(s => s.offerOpen)
  const consent = useIntranet(s => s.consent)
  const crewView = useIntranet(s => s.crewView)
  const unread = useSquad(s => s.unread)
  const user = TO_USER[tab] ?? 'home'
  useEffect(() => { void startIntranet() }, [])
  useEffect(() => { if (!TO_USER[tab]) setTab('home') }, [tab, setTab])
  const hideBar = (user === 'crew' && (consent === null || crewView === 'chat' || crewView === 'consent')) || !!offerOpen
  return (
    <>
      {user === 'home' && !offerOpen && <HomeScreen />}
      {user === 'profile' && !offerOpen && <ProfileScreen />}
      {user === 'crew' && !offerOpen && <CrewTab />}
      {offerOpen && <OfferScreen id={offerOpen} />}
      {!hideBar && <TabBar active={user} onTab={t => { useIntranet.getState().openOffer(null); setTab(FROM_USER[t]) }} badge={{ crew: unread }} />}
    </>
  )
}
