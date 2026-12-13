import { useEffect, useRef, useState } from 'react'
import { useStore } from '../state/store'
import { useIntranet } from './state'
import { useT } from './i18n'

export function openChat(peer: string | null) {
  useStore.getState().hideChatPing()
  useStore.getState().setTab('gasca')
  const st = useIntranet.getState()
  st.openOffer(null)
  st.setCrewView('chat', peer)
}

export function openPing(p: { peer: string | null; offer?: string }) {
  if (!p.offer) return openChat(p.peer)
  useStore.getState().hideChatPing()
  useStore.getState().setTab('home')
  useIntranet.getState().openOffer(p.offer)
}

export function ChatBanner() {
  const ping = useStore(s => s.chatPing)
  const hide = useStore(s => s.hideChatPing)
  const t = useT()
  const [dy, setDy] = useState(0)
  const from = useRef<number | null>(null)
  const moved = useRef(false)
  useEffect(() => {
    if (!ping) return
    setDy(0)
    const id = window.setTimeout(hide, 5000)
    return () => window.clearTimeout(id)
  }, [ping, hide])
  if (!ping) return null
  return (
    <button
      key={ping.nonce}
      type="button"
      className="chat-ping"
      data-testid="chat-ping"
      style={dy < 0 ? { transform: `translateY(${dy}px)`, animation: 'none' } : undefined}
      onClick={() => { if (!moved.current) openPing(ping) }}
      onTouchStart={e => { from.current = e.touches[0].clientY; moved.current = false }}
      onTouchMove={e => {
        if (from.current === null) return
        const d = Math.min(0, e.touches[0].clientY - from.current)
        if (d < -6) moved.current = true
        setDy(d)
      }}
      onTouchEnd={() => { from.current = null; if (dy < -30) hide(); else setDy(0) }}
    >
      <span className="chat-ping-av" style={{ background: ping.color ?? 'var(--pink, #ffa0d1)' }}>{ping.nick.trim().slice(0, 1).toUpperCase() || '?'}</span>
      <span className="chat-ping-body">
        <span className="chat-ping-top"><b>{ping.nick}</b><small>{ping.tag ?? (ping.peer ? t('Mesaj direct', 'Direct message') : t('Gașca ta', 'Your crew'))}</small></span>
        <span className="chat-ping-text">{ping.text}</span>
      </span>
    </button>
  )
}
