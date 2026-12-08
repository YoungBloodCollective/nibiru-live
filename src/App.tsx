import { lazy, Suspense } from 'react'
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

const MapScene = lazy(() => import('./scene/MapScene').then(m => ({ default: m.MapScene })))
const HAS_GL = webglAvailable()

export function App() {
  const tab = useStore(s => s.tab)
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
      <BottomNav />
      <UpdatePrompt />
      <Toast />
      <FavReminder />
    </div>
  )
}
