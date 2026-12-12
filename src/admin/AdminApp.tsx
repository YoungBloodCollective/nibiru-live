import { useEffect, useState } from 'react'
import { startAdmin } from './engine'
import { useNow } from './common'
import { A1Live } from './A1Live'
import { A2Offer } from './A2Offer'
import { A3Result } from './A3Result'
import type { View } from './ui'

const fromHash = (): View => (location.hash === '#a2' ? 'a2' : location.hash === '#a3' ? 'a3' : 'a1')

export function AdminApp() {
  const [view, setView] = useState<View>(fromHash)
  const now = useNow(1000)
  useEffect(() => { void startAdmin() }, [])
  useEffect(() => {
    const on = () => setView(fromHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  useEffect(() => { document.title = 'Admin · Nibiru Live' }, [])
  const nav = (v: View) => {
    history.replaceState(null, '', `${location.pathname}${location.search}#${v}`)
    setView(v)
    window.scrollTo(0, 0)
  }
  return (
    <div data-theme="light" className="min-h-screen">
      {view === 'a1' ? <A1Live now={now} onNav={nav} /> : view === 'a2' ? <A2Offer now={now} onNav={nav} /> : <A3Result now={now} onNav={nav} />}
    </div>
  )
}
