export type BusEvent = { type: 'event'; name: string; poiId?: string; detail?: string; clock: number; ts: number }
export type BusMsg = BusEvent | { type: 'announce'; text: string; ts: number } | { type: 'reset' }
const ch = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('nibiru-live')
export const post = (m: BusMsg) => ch?.postMessage(m)
export function listen(cb: (m: BusMsg) => void) {
  if (!ch) return () => {}
  const h = (e: MessageEvent<BusMsg>) => cb(e.data)
  ch.addEventListener('message', h)
  return () => ch.removeEventListener('message', h)
}
