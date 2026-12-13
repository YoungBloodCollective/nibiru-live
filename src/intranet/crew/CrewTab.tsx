import { useSquad } from '../../state/squad'
import { useIntranet } from '../state'
import { AddContact } from './AddContact'
import { Chat } from './Chat'
import { Consent } from './Consent'
import { Inbox } from './Inbox'
import { CrewCreated, JoinCrew } from './Setup'
import { Zones } from './Zones'

export function CrewTab() {
  const consent = useIntranet(s => s.consent)
  const view = useIntranet(s => s.crewView)
  const withId = useIntranet(s => s.chatWith)
  const inCrew = useSquad(s => !!s.squad)
  if (view === 'contact') return <AddContact />
  if (view === 'chat' && withId) return <Chat />
  if (consent === null || view === 'consent') return <Consent />
  if (view === 'join' && !inCrew) return <JoinCrew />
  if (inCrew && view === 'setup') return <CrewCreated />
  if (inCrew && view === 'chat') return <Chat />
  if (inCrew && view === 'zones') return <Zones />
  return <Inbox />
}
