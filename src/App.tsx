import { lazy, Suspense, useEffect } from 'react'
import { useStore } from './state/store'
import { TopBar } from './ui/TopBar'
import { BottomNav } from './ui/BottomNav'
import { MapOverlay } from './ui/MapOverlay'
import { UpdatePrompt } from './ui/UpdatePrompt'
import { PinLayer } from './ui/PinLayer'
import { Toast } from './ui/Toast'
import { ProgramPanel } from './ui/ProgramPanel'
import { FavReminder } from './ui/FavReminder'
import { MapFallback, webglAvailable } from './ui/MapFallback'
import { NowPanel } from './ui/NowPanel'
import { PlanPanel } from './ui/PlanPanel'
import { ChallengeSheet } from './ui/ChallengeSheet'
import { OrderSheet } from './ui/OrderSheet'
import { ActivitySheet } from './ui/ActivitySheet'
import { startRouting } from './state/routes'
import { AboutPanel, InsightsPanel } from './ui/InfoPanels'

const MapScene = lazy(() => import('./scene/MapScene').then(m => ({ default: m.MapScene })))
const HAS_GL = webglAvailable()

export function App() {
  const tab = useStore(s => s.tab)
  const overlay = useStore(s => s.overlay)
  const info = useStore(s => s.info)
  useEffect(() => {
    useStore.getState().track('map_open')
    return startRouting()
  }, [])
  return (
    <div className="app">
      <div className="stage">
        {HAS_GL ? (
          <MapFallback.Boundary>
            <Suspense fallback={<div className="loading">Se încarcă harta…</div>}>
              <MapScene />
            </Suspense>
          </MapFallback.Boundary>
        ) : <MapFallback />}
      </div>
      {HAS_GL && <PinLayer />}
      <TopBar />
      {tab === 'map' && <MapOverlay />}
      {tab === 'program' && <ProgramPanel />}
      {tab === 'now' && <NowPanel />}
      {tab === 'plan' && <PlanPanel />}
      {overlay?.kind === 'challenge' && <ChallengeSheet key={overlay.poiId} poiId={overlay.poiId} />}
      {overlay?.kind === 'order' && <OrderSheet key={overlay.poiId} poiId={overlay.poiId} />}
      {(overlay?.kind === 'play' || overlay?.kind === 'board') && <ActivitySheet key={overlay.poiId + overlay.kind} poiId={overlay.poiId} view={overlay.kind} />}
      {info === 'about' && <AboutPanel />}
      {info === 'insights' && <InsightsPanel />}
      {HAS_GL && tab === 'map' && !info && <a className="osm-attr" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>}
      <BottomNav />
      <UpdatePrompt />
      <Toast />
      <FavReminder />
    </div>
  )
}
