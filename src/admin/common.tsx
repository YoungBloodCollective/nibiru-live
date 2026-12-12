import { useEffect, useState } from 'react'
import type { Lang } from '../intranet/i18n'
import { useAdmin } from './store'
import { useFmt } from './ui'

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

export function DemoCaption() {
  const { t } = useFmt()
  const simOn = useAdmin(s => s.simOn)
  const setSimOn = useAdmin(s => s.setSimOn)
  return (
    <button type="button" onClick={() => setSimOn(!simOn)} title={t('Comută mulțimea simulată', 'Toggle the simulated crowd')} className="admin-caption rounded-sm text-muted-foreground underline-offset-2 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50">
      {simOn ? t('Demo: mulțime simulată + telefoanele reale', 'Demo: simulated crowd + real phones') : t('Demo: doar telefoanele reale', 'Demo: real phones only')}
    </button>
  )
}
