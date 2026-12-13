import { useEffect, useState } from 'react'
import './demo.css'
import { readSpot, SPOT_KEY, SPOTS, type SpotId } from './host'

const W = 390
const H = 844
const BEZEL = 12
const ADMIN_URL = location.hostname.startsWith('nibiru-admin.') ? '/' : '/?admin'

function fit() {
  return Math.min(1, (window.innerHeight - 48) / (H + BEZEL * 2))
}

function otherPhone() {
  const id = [...crypto.getRandomValues(new Uint8Array(2))].map(b => b.toString(16).padStart(2, '0')).join('')
  return `/mobile?profil=t${id}`
}

export function MobileDemo() {
  const [spot, setSpot] = useState<SpotId>(readSpot)
  const [scale, setScale] = useState(fit)
  useEffect(() => {
    const on = () => setScale(fit())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  const pick = (id: SpotId) => {
    localStorage.setItem(SPOT_KEY, id)
    setSpot(id)
  }
  return (
    <div className="mdemo">
      <div className="mdemo-side">
        <p className="mdemo-eyebrow">Orbita Nibiru</p>
        <h1 className="mdemo-title">Aplicația de telefon, <span>în browser</span></h1>
        <p className="mdemo-text">E aceeași aplicație ca pe iPhone. Aici alegi tu unde ești în festival, ca să vezi cum ajung activările la cei din zonă.</p>
        <h2 className="mdemo-label">Unde ești acum</h2>
        <div className="mdemo-spots" role="radiogroup" aria-label="Unde ești acum">
          {SPOTS.map(s => <button key={s.id} type="button" role="radio" aria-checked={spot === s.id} className={`mdemo-spot ${spot === s.id ? 'on' : ''}`} onClick={() => pick(s.id)}>{s.name}</button>)}
        </div>
        <h2 className="mdemo-label">Încearcă și</h2>
        <div className="mdemo-links">
          <a className="mdemo-link" href={otherPhone()} target="_blank" rel="noreferrer">Deschide încă un telefon</a>
          <a className="mdemo-link" href={ADMIN_URL} target="_blank" rel="noreferrer">Deschide panoul sponsorului</a>
        </div>
        <p className="mdemo-note">Pe web, telefoanele și panoul deschise în același browser își vorbesc direct. Pe iPhone, mesajele trec prin Bluetooth sau prin rețeaua locală.</p>
      </div>
      <div className="mdemo-stage" style={{ width: (W + BEZEL * 2) * scale, height: (H + BEZEL * 2) * scale }}>
        <div className="mdemo-phone" style={{ transform: `scale(${scale})` }}>
          <iframe className="mdemo-frame" title="Nibiru Live" src={`/mobile${location.search}`} allow="geolocation" />
        </div>
      </div>
    </div>
  )
}
