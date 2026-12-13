const WEB = typeof location !== 'undefined'
const Q = new URLSearchParams(WEB ? location.search : '')

export const IS_MOBILE = WEB && location.pathname.replace(/\/+$/, '') === '/mobile'
export const FRAMED = IS_MOBILE && window.self !== window.top
export const MOBILE_SHELL = IS_MOBILE && !FRAMED && window.matchMedia('(min-width: 760px)').matches
export const PROFIL = Q.get('profil')?.replace(/[^a-z0-9-]/gi, '').slice(0, 20) ?? ''
export const SPOT_KEY = `nibiru-live:mobile-loc${PROFIL ? `:${PROFIL}` : ''}`
export type SpotId = 'fool' | 'stand' | 'arena' | 'beer' | 'promenade'
export const SPOTS: { id: SpotId; name: string }[] = [
  { id: 'fool', name: 'The Fool' },
  { id: 'stand', name: 'Standul BT' },
  { id: 'arena', name: 'Arenă' },
  { id: 'beer', name: 'Berărie' },
  { id: 'promenade', name: 'Promenadă' },
]

export function readSpot(): SpotId {
  const v = localStorage.getItem(SPOT_KEY)
  return SPOTS.some(s => s.id === v) ? (v as SpotId) : 'fool'
}
