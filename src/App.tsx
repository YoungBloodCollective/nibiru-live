import { lazy, Suspense, useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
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
import { Explore } from './ui/Explore'
import { useDesktop } from './ui/useDesktop'
import { Announce, useBus } from './ui/Announce'
import { GascaPanel } from './ui/GascaPanel'
import { startMesh } from './state/mesh'
import { resumeTrackingIfAllowed } from './state/location'
import { INTRANET, IntranetLayer } from './intranet/Shell'
import { ChatBanner } from './intranet/ChatBanner'

const NATIVE = Capacitor.isNativePlatform()
const MapScene = lazy(() => import('./scene/MapScene').then(m => ({ default: m.MapScene })))
const HAS_GL = webglAvailable() && !new URLSearchParams(location.search).has('nogl')
const POSTER = new URLSearchParams(location.search).get('poster')
if (POSTER !== null) {
  useStore.setState({ view: '2d' })
  window.setTimeout(() => useStore.getState().fly([27, -10], Number(POSTER) || 1100), 2500)
}

export function App() {
  const tab = useStore(s => s.tab)
  const overlay = useStore(s => s.overlay)
  const info = useStore(s => s.info)
  const selected = useStore(s => s.selected)
  const desk = useDesktop() && !INTRANET
  const side = !desk || !selected
  useBus()
  const [mapOn, setMapOn] = useState(!INTRANET || tab === 'map')
  useEffect(() => {
    if (mapOn) return
    if (tab === 'map') return setMapOn(true)
    const t = window.setTimeout(() => setMapOn(true), 2500)
    return () => window.clearTimeout(t)
  }, [tab, mapOn])
  useEffect(() => {
    useStore.getState().track('map_open')
    void startMesh()
    void resumeTrackingIfAllowed()
    return startRouting()
  }, [])
  return (
    <div className={`app ${desk && !INTRANET ? 'desk' : ''} ${INTRANET ? 'intranet' : ''} ${POSTER !== null ? 'poster' : ''}`}>
      <div className="stage">
        {!mapOn ? null : HAS_GL ? (
          <MapFallback.Boundary>
            <Suspense fallback={<div className="loading">Se încarcă harta…</div>}>
              <MapScene />
            </Suspense>
          </MapFallback.Boundary>
        ) : <MapFallback />}
      </div>
      {HAS_GL && <PinLayer />}
      {(!INTRANET || tab === 'map') && <TopBar />}
      {desk && !INTRANET && <Explore embedded />}
      {(tab === 'map' || (desk && !INTRANET)) && <MapOverlay />}
      {side && tab === 'program' && <ProgramPanel />}
      {side && (tab === 'now' || (desk && tab === 'map')) && <NowPanel />}
      {side && tab === 'plan' && <PlanPanel />}
      {side && tab === 'gasca' && !INTRANET && <GascaPanel />}
      {INTRANET && <IntranetLayer />}
      {overlay?.kind === 'challenge' && <ChallengeSheet key={overlay.poiId} poiId={overlay.poiId} />}
      {overlay?.kind === 'order' && <OrderSheet key={overlay.poiId} poiId={overlay.poiId} />}
      {(overlay?.kind === 'play' || overlay?.kind === 'board') && <ActivitySheet key={overlay.poiId + overlay.kind} poiId={overlay.poiId} view={overlay.kind} />}
      {info === 'about' && <AboutPanel />}
      {info === 'insights' && <InsightsPanel />}
      {HAS_GL && (tab === 'map' || desk) && !info && <a className="osm-attr" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>}
      {!desk && !INTRANET && <BottomNav />}
      {!NATIVE && <UpdatePrompt />}
      <Announce />
      <Toast />
      <ChatBanner />
      <FavReminder />
    </div>
  )
}
