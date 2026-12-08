import { useSyncExternalStore } from 'react'

export const isDesktop = () => mq.matches
const mq = window.matchMedia('(min-width: 1200px)')
const subscribe = (cb: () => void) => {
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

export function useDesktop() {
  return useSyncExternalStore(subscribe, () => mq.matches)
}
