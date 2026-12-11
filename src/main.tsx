import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/anton/latin-ext-400.css'
import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/inter'
import './styles.css'
import { App } from './App'

const Presentation = lazy(() => import('./present/Presentation').then(m => ({ default: m.Presentation })))
const CircuitFit = lazy(() => import('./present/Circuit').then(m => ({ default: m.CircuitFit })))
const Q = new URLSearchParams(location.search)
const PRES = Q.has('prezentare')
const SLIDE = Q.has('slide')

createRoot(document.getElementById('root')!).render(
  PRES ? <Suspense fallback={null}><Presentation /></Suspense> : SLIDE ? <Suspense fallback={null}><div className="slide-page"><CircuitFit /></div></Suspense> : <App />,
)
