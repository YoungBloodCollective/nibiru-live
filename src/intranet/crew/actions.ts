import { newSquadCode, normalizeCode } from '../../mesh/crypto'
import { applySquad, renameMe, setSimFriends, startMesh } from '../../state/mesh'
import { moveMeTo } from '../../state/location'
import { useSquad } from '../../state/squad'
import { useStore } from '../../state/store'
import { useIntranet } from '../state'
import { ZONES } from '../zones'
import type { Lang } from '../i18n'

export const QR_PREFIX = 'NIBIRU-GASCA'
export const TICKET_OK = 'NB2027A'
export const MAX_CREW = 12
export const AWAY_MS = 5 * 60_000

export const formatCode = (raw: string) => {
  const n = normalizeCode(raw)
  return n.length === 8 ? `${n.slice(0, 4)}-${n.slice(4)}` : n
}

export const validCode = (raw: string) => normalizeCode(raw).length === 8

export const qrPayload = (code: string, name: string) => `${QR_PREFIX}|${code}|${name}`

export function parseCrewQr(text: string): { code: string; name: string } | null {
  const parts = text.trim().split('|')
  if (parts[0] !== QR_PREFIX || parts.length < 2 || !validCode(parts[1])) return null
  return { code: formatCode(parts[1]), name: parts.slice(2).join('|').trim().slice(0, 40) }
}

export const ticketOk = (raw: string) => normalizeCode(raw) === TICKET_OK

export function ensureNick(nick: string) {
  const cur = useSquad.getState().profile?.nick ?? ''
  const next = nick.trim()
  if (next && next !== cur) renameMe(next)
  return !!(useSquad.getState().profile?.nick ?? '').trim()
}

function ensurePos() {
  if (useStore.getState().me.pos) return
  const z = ZONES[Math.floor(Math.random() * ZONES.length)]
  moveMeTo([z.at[0] + (Math.random() - 0.5) * 6, z.at[1] + (Math.random() - 0.5) * 6])
}

export async function joinCrew(sq: { code: string; name: string }, nick: string, view: 'zones' | 'setup' = 'zones') {
  if (!ensureNick(nick)) return false
  await startMesh()
  useSquad.getState().setSquad({ code: formatCode(sq.code), name: sq.name.trim().slice(0, 40) })
  await applySquad()
  ensurePos()
  useIntranet.getState().setCrewView(view)
  return true
}

export const createCrew = (name: string, nick: string) => joinCrew({ code: newSquadCode(), name }, nick, 'setup')

export async function addTicket(raw: string) {
  if (!ticketOk(raw)) return false
  await setSimFriends(true)
  return true
}

export async function shareCode(code: string, name: string, lang: Lang) {
  const text = lang === 'en' ? `Join my crew${name ? ` “${name}”` : ''} in Nibiru Live with the code ${code}.` : `Intră în gașca mea${name ? ` „${name}”` : ''} din Nibiru Live cu codul ${code}.`
  try {
    if (navigator.share) {
      await navigator.share({ text })
      return 'shared'
    }
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') return 'cancelled'
  }
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}

let offlineSince: number | null = useSquad.getState().links.length ? null : Date.now()
useSquad.subscribe(s => {
  if (s.links.length) offlineSince = null
  else if (offlineSince === null) offlineSince = Date.now()
})
export const offlineMinutes = () => (offlineSince === null ? 0 : Math.max(1, Math.round((Date.now() - offlineSince) / 60_000)))

export function agoText(ts: number, lang: Lang) {
  const m = Math.max(1, Math.round((Date.now() - ts) / 60_000))
  if (m >= 60) return lang === 'en' ? '60+ min ago' : 'acum 60+ min'
  return lang === 'en' ? `${m} min ago` : `acum ${m} min`
}

export const clock = (ts: number) => new Date(ts).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })
