import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/anton/latin-ext-400.css'
import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/inter'
import './styles.css'
import './intranet/theme.css'
import { IS_ADMIN } from './admin/host'
import { MOBILE_SHELL } from './mobile/host'
import { App } from './App'

const Presentation = lazy(() => import('./present/Presentation').then(m => ({ default: m.Presentation })))
const MobileDemo = lazy(() => import('./mobile/MobileDemo').then(m => ({ default: m.MobileDemo })))
const AdminApp = lazy(() => import('./admin/AdminApp').then(m => ({ default: m.AdminApp })))
const CircuitFit = lazy(() => import('./present/Circuit').then(m => ({ default: m.CircuitFit })))
const Q = new URLSearchParams(location.search)
const PRES = Q.has('prezentare')
const SLIDE = Q.has('slide')
const ADMIN = IS_ADMIN

createRoot(document.getElementById('root')!).render(
  MOBILE_SHELL ? <Suspense fallback={null}><MobileDemo /></Suspense> : ADMIN ? <Suspense fallback={null}><AdminApp /></Suspense> : PRES ? <Suspense fallback={null}><Presentation /></Suspense> : SLIDE ? <Suspense fallback={null}><div className="slide-page"><CircuitFit /></div></Suspense> : <App />,
)
