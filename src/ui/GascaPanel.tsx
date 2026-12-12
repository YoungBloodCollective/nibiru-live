import { useEffect, useRef, useState } from 'react'
import { HAS_SUBTLE, newSquadCode, normalizeCode } from '../mesh/crypto'
import { multipeerAvailable } from '../mesh/transports/multipeer'
import { nearestPlace, POI_BY_ID, POIS, STAGE_IDS } from '../data/venue'
import { dist, type XZ } from '../geo/geo'
import { applySquad, leaveSquad, sendAnnouncement, sendChat, sendVoice, setSimFriends, startMesh } from '../state/mesh'
import { MAX_MS, playVoice, startRecording, stopVoice, usePlaying, voiceSupported, type Recording } from '../state/voice'
import { moveMeTo } from '../state/location'
import { COLORS, useSquad } from '../state/squad'
import { useStore } from '../state/store'

const NATIVE = multipeerAvailable()
const PLACES = [
  ...STAGE_IDS.map(id => POI_BY_ID[id]).filter(Boolean),
  POIS.find(p => p.cat === 'food'),
  POIS.find(p => p.cat === 'entry'),
].filter((p): p is NonNullable<typeof p> => !!p)
const QUICK = ['Unde sunteți?', 'Vin acum', 'Ne vedem la Main Stage', 'Mi se termină bateria']
const ANN = ['Main Stage începe cu 15 minute mai târziu.', 'Cozi mici acum la standurile food.', 'Zona din fața Dome e plină. Folosiți intrarea laterală.']

const fmtDist = (m: number) => (m < 1000 ? `${Math.round(m / 5) * 5} m` : `${(m / 1000).toFixed(1)} km`)
const time = (ts: number) => new Date(ts).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })
export const ago = (ts: number) => {
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000))
  return s < 60 ? 'acum' : s < 3600 ? `acum ${Math.round(s / 60)} min` : `la ${time(ts)}`
}

function show(pos: XZ) {
  const st = useStore.getState()
  st.setTab('map')
  st.fly(pos, 260)
}

function VoiceButton() {
  const [rec, setRec] = useState<'idle' | 'starting' | 'on'>('idle')
  const [secs, setSecs] = useState(0)
  const r = useRef<Recording | null>(null)
  const want = useRef(false)
  const tick = useRef(0)
  const finish = async () => {
    want.current = false
    window.clearInterval(tick.current)
    const cur = r.current
    r.current = null
    setRec('idle')
    if (!cur) return
    const v = await cur.stop()
    if (v) void sendVoice(v)
    else useStore.getState().showToast('Prea scurt. Ține apăsat cât vorbești.')
  }
  const begin = async () => {
    if (rec !== 'idle') return
    want.current = true
    setRec('starting')
    stopVoice()
    try {
      const cur = await startRecording(() => void finish())
      r.current = cur
      if (!want.current) { void finish(); return }
      setRec('on')
      setSecs(0)
      const t0 = Date.now()
      tick.current = window.setInterval(() => setSecs(Math.floor((Date.now() - t0) / 1000)), 250)
      navigator.vibrate?.(20)
    } catch {
      want.current = false
      setRec('idle')
      useStore.getState().showToast('Microfonul nu e permis. Setări, Nibiru Live, Microfon.')
    }
  }
  const end = () => {
    want.current = false
    if (r.current) void finish()
  }
  if (!voiceSupported()) return null
  return (
    <button
      type="button"
      className={`btn voice-btn ${rec !== 'idle' ? 'voice-on' : ''}`}
      onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); void begin() }}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); void begin() } }}
      onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') end() }}
      onContextMenu={e => e.preventDefault()}
      aria-label="Ține apăsat ca să trimiți un mesaj vocal"
    >
      {rec === 'on' ? `${secs}/${MAX_MS / 1000} s` : 'Vorbește'}
    </button>
  )
}

function VoiceMsg({ id, voice }: { id: string; voice: NonNullable<ReturnType<typeof useSquad.getState>['messages'][number]['voice']> }) {
  const playing = usePlaying(s => s.id === id)
  const secs = Math.max(1, Math.round(voice.ms / 1000))
  if (!voice.b64) return <div className="msg-text">Mesaj vocal, {secs} s (expirat)</div>
  return (
    <button className="voice-play" onClick={() => (playing ? stopVoice() : void playVoice(id, voice))} aria-label={playing ? 'Oprește mesajul vocal' : `Ascultă mesajul vocal de ${secs} secunde`}>
      <span className={`voice-ico ${playing ? 'on' : ''}`} aria-hidden />
      <span className="voice-bar"><span style={{ animationDuration: `${voice.ms}ms` }} className={playing ? 'run' : ''} /></span>
      <span>{secs} s</span>
    </button>
  )
}

function Setup() {
  const profile = useSquad(s => s.profile)
  const [nick, setNick] = useState(profile?.nick ?? '')
  const [color, setColor] = useState(profile?.color ?? COLORS[0])
  const [mode, setMode] = useState<'choose' | 'join'>('choose')
  const [code, setCode] = useState('')
  const ok = nick.trim().length > 0
  const valid = normalizeCode(code).length === 8
  const go = async (sq: { code: string; name: string }) => {
    useSquad.getState().setProfile(nick.trim().slice(0, 24), color)
    useSquad.getState().setSquad(sq)
    await startMesh()
    await applySquad()
    if (!useStore.getState().me.pos) moveMeTo(PLACES[PLACES.length - 1].pos)
  }
  const join = () => {
    const n = normalizeCode(code)
    void go({ code: `${n.slice(0, 4)}-${n.slice(4)}`, name: 'Gașca ta' })
  }
  return (
    <div className="setup">
      <div className="kicker">Gașca</div>
      <h2>Vă găsiți și fără semnal</h2>
      <p>Telefoanele voastre vorbesc direct, prin WiFi și Bluetooth, fără internet. Vă vedeți pe hartă și vă scrieți. Doar gașca poate citi mesajele.</p>
      <label className="field">
        <span>Cum te strigă prietenii</span>
        <input value={nick} onChange={e => setNick(e.target.value)} placeholder="ex. Andrei" maxLength={24} autoComplete="nickname" />
      </label>
      <div className="field">
        <span>Culoarea ta pe hartă</span>
        <div className="swatches">
          {COLORS.map(c => <button key={c} type="button" className={`swatch ${c === color ? 'on' : ''}`} style={{ background: c }} onClick={() => setColor(c)} aria-label={`Culoarea ${c}`} aria-pressed={c === color} />)}
        </div>
      </div>
      {mode === 'choose' ? (
        <div className="setup-actions">
          <button className="btn btn-primary" disabled={!ok} onClick={() => void go({ code: newSquadCode(), name: `Gașca lui ${nick.trim()}` })}>Fă o gașcă nouă</button>
          <button className="btn" disabled={!ok} onClick={() => setMode('join')}>Am un cod</button>
        </div>
      ) : (
        <form className="setup-join" onSubmit={e => { e.preventDefault(); if (valid && ok) join() }}>
          <input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="ex. VAYA-YBLK" autoCapitalize="characters" autoCorrect="off" maxLength={9} aria-label="Codul gășcii" />
          <button className="btn btn-primary" disabled={!valid || !ok}>Intră în gașcă</button>
          <button type="button" className="btn" onClick={() => setMode('choose')}>Înapoi</button>
          {!valid && code.length > 0 && <span className="field-hint">Codul are 8 caractere ({normalizeCode(code).length}/8)</span>}
        </form>
      )}
    </div>
  )
}

const ONLINE_MS = 60_000

export function GascaPanel() {
  const profile = useSquad(s => s.profile)
  const squad = useSquad(s => s.squad)
  const friends = useSquad(s => s.friends)
  const messages = useSquad(s => s.messages)
  const links = useSquad(s => s.links)
  const sim = useSquad(s => s.simFriends)
  const autoplay = useSquad(s => s.autoplay)
  const mp = useSquad(s => s.transports.multipeer)
  const paths = useSquad(s => s.transports.paths?.detail)
  const me = useStore(s => s.me.pos)
  const [text, setText] = useState('')
  const [more, setMore] = useState(false)
  const [ann, setAnn] = useState('')
  const [leaving, setLeaving] = useState(false)
  const [, tick] = useState(0)
  useEffect(() => {
    const t = window.setInterval(() => tick(n => n + 1), 15000)
    return () => window.clearInterval(t)
  }, [])
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    useSquad.getState().markRead()
    end.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])
  if (!profile || !squad) return <section className="panel"><Setup /></section>
  const list = Object.values(friends).sort((a, b) => b.ts - a.ts)
  const direct = links.filter(l => l.transport === 'multipeer').length
  const now = Date.now()
  const online = list.filter(f => now - f.ts < ONLINE_MS).length
  const near = `${online} din gașca ta ${online === 1 ? 'e' : 'sunt'} în rază`
  const wifi = Math.min(direct, Number(paths?.split(',')[0]) || 0)
  const via = wifi === direct ? 'prin WiFi' : wifi === 0 ? 'direct' : `(${wifi} prin WiFi, ${direct - wifi} direct)`
  const status = NATIVE
    ? direct ? `${direct} ${direct === 1 ? 'telefon conectat' : 'telefoane conectate'} ${via} · ${near}` : 'Caut telefoane în apropiere'
    : links.length ? `${links.length} ${links.length === 1 ? 'legătură' : 'legături'} în browser (demo) · ${near}` : 'În browser: doar tab-uri și prieteni simulați'
  const submit = (t: string, place = false) => {
    if (!t.trim()) return
    void sendChat(t, place)
    setText('')
  }
  const leave = () => {
    setLeaving(false)
    void leaveSquad()
  }
  return (
    <section className="panel panel-chat" aria-labelledby="gasca-h">
      <header className="panel-head">
        <div>
          <div className="kicker">Gașca</div>
          <h2 id="gasca-h">{squad.name}</h2>
        </div>
        <div className="head-side">
          <div className="code" aria-label={`Codul gășcii: ${squad.code}`}>{squad.code}<small>codul gășcii</small></div>
          <button className="btn btn-ghost btn-small" onClick={() => setLeaving(true)} aria-expanded={leaving}>Ieși din gașcă</button>
        </div>
      </header>
      {leaving && (
        <div className="leave-confirm" role="alertdialog" aria-label="Ieși din gașcă">
          <span>Ieși din gașcă? Mesajele de pe telefonul ăsta se șterg.</span>
          <div className="leave-actions">
            <button className="btn btn-small" onClick={() => setLeaving(false)}>Rămân</button>
            <button className="btn btn-primary btn-small" onClick={leave}>Ies</button>
          </div>
        </div>
      )}
      <div className="status-line" role="status">
        <span className={`dot ${links.length ? 'dot-on' : ''}`} />
        <span>{status}{HAS_SUBTLE ? ' · criptat' : ''}</span>
      </div>
      {mp?.state === 'error' && <p className="status-more">Legătura directă nu a pornit: {mp.detail}. Verifică în Setări că Nibiru Live are acces la Rețeaua locală.</p>}
      {list.length > 0 ? (
        <div className="members">
          {list.map(f => (
            <button key={f.id} className={`member ${now - f.ts < ONLINE_MS ? '' : 'member-away'}`} style={{ '--c': f.color } as React.CSSProperties} onClick={() => show(f.pos)}>
              <span className="friend-av">{[...f.nick][0]?.toUpperCase()}</span>
              <span><b>{f.nick}</b><small>{me ? fmtDist(dist(me, f.pos)) : nearestPlace(f.pos).name} · {ago(f.ts)}</small></span>
            </button>
          ))}
        </div>
      ) : (
        <div className="invite-card">
          <span><b>Ești singur aici deocamdată</b><small>Prietenii deschid Gașca, aleg „Am un cod” și scriu {squad.code}.</small></span>
        </div>
      )}
      <div className="quick" aria-label="Unde ești (demo)">
        {PLACES.map(p => <button key={p.id} className={`chip ${me && dist(me, p.pos) < 3 ? 'on' : ''}`} onClick={() => moveMeTo(p.pos)}>Sunt la {p.name}</button>)}
      </div>
      <div className="messages">
        {messages.length === 0 && <p className="muted center">Niciun mesaj încă. Scrie primul, ajunge și fără semnal.</p>}
        {messages.map(m => (
          <div key={m.id} className={`msg ${m.mine ? 'msg-mine' : ''}`} style={{ '--c': m.color } as React.CSSProperties}>
            {!m.mine && <div className="msg-nick">{m.nick}</div>}
            {m.voice ? <VoiceMsg id={m.id} voice={m.voice} /> : <div className="msg-text">{m.text}</div>}
            {m.pos && <button className="msg-map" onClick={() => show(m.pos!)}>{m.place ?? 'Vezi pe hartă'}</button>}
            <div className="msg-meta">{time(m.ts)}{!m.mine && m.hops > 1 ? ` · prin ${m.hops - 1} ${m.hops === 2 ? 'telefon' : 'telefoane'}` : ''}{m.mine && (m.sentTo ? ' · trimis' : ' · așteaptă un telefon aproape')}</div>
          </div>
        ))}
        <div ref={end} />
      </div>
      <div className="quick">
        {me && <button className="chip" onClick={() => submit(`Sunt lângă ${nearestPlace(me).name}`, true)}>Trimite unde sunt</button>}
        {QUICK.map(q => <button key={q} className="chip" onClick={() => submit(q)}>{q}</button>)}
        <button className="chip" onClick={() => setMore(!more)} aria-expanded={more}>{more ? 'Mai puțin' : 'Mai mult'}</button>
      </div>
      {more && (
        <div className="gasca-more">
          <label className="toggle">
            <input type="checkbox" checked={sim} onChange={e => void setSimFriends(e.target.checked)} />
            <span><b>Prieteni simulați</b><small>Trei prieteni falși, pentru demo fără alte telefoane.</small></span>
          </label>
          <label className="toggle">
            <input type="checkbox" checked={autoplay} onChange={e => useSquad.getState().setAutoplay(e.target.checked)} />
            <span><b>Redă singur mesajele vocale</b><small>Ca la stație: vocea prietenilor se aude imediat ce ajunge.</small></span>
          </label>
          <div className="field">
            <span>Mod organizator (demo): anunț către toate telefoanele din apropiere</span>
            <div className="quick">{ANN.map(a => <button key={a} className="chip" onClick={() => void sendAnnouncement(a)}>{a}</button>)}</div>
            <form className="composer" onSubmit={e => { e.preventDefault(); void sendAnnouncement(ann).then(ok => ok && setAnn('')) }}>
              <input value={ann} onChange={e => setAnn(e.target.value)} placeholder="Scrie un anunț" maxLength={140} aria-label="Textul anunțului" />
              <button className="btn" type="submit" disabled={!ann.trim()}>Trimite</button>
            </form>
          </div>
        </div>
      )}
      <form className="composer" onSubmit={e => { e.preventDefault(); submit(text) }}>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Scrie gășcii" maxLength={500} enterKeyHint="send" aria-label="Mesaj către gașcă" />
        {text.trim() || !voiceSupported() ? <button className="btn btn-primary" type="submit" disabled={!text.trim()}>Trimite</button> : <VoiceButton />}
      </form>
    </section>
  )
}
