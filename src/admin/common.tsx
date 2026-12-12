import { useEffect, useState } from 'react'
import type { Lang } from '../intranet/i18n'

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms)
    return () => window.clearInterval(id)
  }, [ms])
  return now
}

export function festivalDay(lang: Lang, ts = Date.now()) {
  const d = new Date(ts)
  const wd = d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'ro-RO', { weekday: 'long' })
  const mo = d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'ro-RO', { month: 'long' })
  return `${wd}, ${d.getDate()} ${mo}`
}
