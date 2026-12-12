import { useSquad } from '../../state/squad'
import { useIntranet } from '../state'
import { Chat } from './Chat'
import { Consent } from './Consent'
import { CrewCreated, JoinCrew } from './Setup'
import { Zones } from './Zones'

export function CrewTab() {
  const consent = useIntranet(s => s.consent)
  const view = useIntranet(s => s.crewView)
  const inCrew = useSquad(s => !!s.squad)
  if (consent === null || view === 'consent') return <Consent />
  if (!inCrew) return <JoinCrew />
  if (view === 'setup') return <CrewCreated />
  if (view === 'chat') return <Chat />
  return <Zones />
}
