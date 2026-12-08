import { useEffect, useRef } from 'react'
import { festivalNow, fmtTime, LINEUP } from '../data/lineup'
import { POI_BY_ID } from '../data/venue'
import { useStore } from '../state/store'

export function FavReminder() {
  const told = useRef(new Set<string>())
  useEffect(() => {
    const check = () => {
      const { favSets, showToast } = useStore.getState()
      if (!favSets.length) return
      const now = festivalNow()
      for (const s of LINEUP) {
        if (s.day !== now.day || !favSets.includes(s.id) || told.current.has(s.id)) continue
        const until = s.start - now.minutes
        if (until >= 0 && until <= 15) {
          told.current.add(s.id)
          showToast(`${s.artist} începe la ${fmtTime(s.start)} pe ${POI_BY_ID[s.stageId]?.name ?? 'scenă'} (în ${until} min)`)
          navigator.vibrate?.([80, 60, 80])
        }
      }
    }
    check()
    const t = window.setInterval(check, 30000)
    return () => window.clearInterval(t)
  }, [])
  return null
}
