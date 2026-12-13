import { useEffect, useRef, useState } from 'react'
import { Check, ChevronLeft, Clock, MapPin, Mic, Pause, Play, Send } from 'lucide-react'
import { sendChat, sendVoice, setChatOpenProbe } from '../../state/mesh'
import { useSquad, type ChatMsg } from '../../state/squad'
import { MAX_MS, playVoice, startRecording, stopVoice, usePlaying, voiceSupported, type Recording } from '../../state/voice'
import type { Voice } from '../../mesh/types'
import { useLang, useT } from '../i18n'
import { Btn, BTN_BASE, BTN_V, cx, FOCUS, Gap, INPUT, NetAlert, PersonAvatar, Phone, TONE_TEXT, toneFor } from '../kit'
import { useIntranet } from '../state'
import { zoneName, zoneOf } from '../zones'
import { AWAY_MS, clock } from './actions'

setChatOpenProbe(() => { const s = useIntranet.getState(); return s.crewView === 'chat' ? s.chatWith : s.crewView })

const BARS = [8, 14, 20, 12, 18, 24, 10, 16, 22, 9, 15, 11]

function VoiceBody({ id, voice }: { id: string; voice: Voice }) {
  const t = useT()
  const playing = usePlaying(s => s.id === id)
  const secs = Math.max(1, Math.round(voice.ms / 1000))
  const dur = `0:${String(secs).padStart(2, '0')}`
  if (!voice.b64) return <p className="user-body-sm text-muted-foreground">{t(`Mesaj vocal, ${secs} s (expirat)`, `Voice message, ${secs} s (expired)`)}</p>
  return (
    <div className="flex items-center gap-2.5">
      <button type="button" onClick={() => (playing ? stopVoice() : void playVoice(id, voice))} aria-label={playing ? t('Oprește mesajul vocal', 'Stop voice message') : t('Ascultă mesajul vocal', 'Play voice message')} className={cx('flex size-8 shrink-0 items-center justify-center rounded-full border border-border-strong', FOCUS)}>
        {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
      </button>
      <span className="flex h-6 items-center gap-[3px]" aria-hidden="true">{BARS.map((h, i) => <span key={i} className={cx('w-[3px] rounded-full', playing ? 'bg-primary' : 'bg-muted-foreground')} style={{ height: h }} />)}</span>
      <span className="user-meta tabular-nums text-muted-foreground">{dur}</span>
    </div>
  )
}

function Body({ m }: { m: ChatMsg }) {
  return m.voice ? <VoiceBody id={m.id} voice={m.voice} /> : <p data-selectable className="user-body-sm break-words">{m.text}</p>
}

function Incoming({ m, direct }: { m: ChatMsg; direct: boolean }) {
  const tone = toneFor(m.from)
  return (
    <div className="flex items-end gap-2">
      <PersonAvatar nick={m.nick || '?'} tone={tone} size="size-6" />
      <div className="max-w-[262px] rounded-xl rounded-bl-[4px] border border-border bg-card px-3 py-2">
        {!direct && <p className={cx('user-label-sm uppercase', TONE_TEXT[tone])}>{m.nick}</p>}
        <Body m={m} />
      </div>
    </div>
  )
}

function Outgoing({ m, online }: { m: ChatMsg; online: boolean }) {
  const t = useT()
  const sent = (m.sentTo ?? 0) > 0 || online
  return (
    <div className="flex flex-col items-end">
      <div className="max-w-[262px] rounded-xl rounded-br-[4px] bg-secondary px-3 py-2 text-secondary-foreground"><Body m={m} /></div>
      <p className="user-meta mt-1 inline-flex items-center gap-1 text-muted-foreground">
        {sent ? <><Check className="size-3.5" aria-hidden />{t('Trimis', 'Sent')} · {clock(m.ts)}</> : <><Clock className="size-3.5" aria-hidden />{t('În așteptare până revine rețeaua', 'Waiting for the connection')}</>}
      </p>
    </div>
  )
}

function MicButton({ to, onState }: { to?: string; onState(s: string | null, sticky?: boolean): void }) {
  const t = useT()
  const [rec, setRec] = useState<'idle' | 'starting' | 'on'>('idle')
  const r = useRef<Recording | null>(null)
  const want = useRef(false)
  const t0 = useRef(0)
  const tick = useRef(0)
  const latched = useRef(false)
  const finish = async () => {
    want.current = false
    latched.current = false
    window.clearInterval(tick.current)
    const cur = r.current
    r.current = null
    setRec('idle')
    onState(null)
    if (!cur) return
    const v = await cur.stop()
    if (v) void sendVoice(v, to)
    else onState(t('Prea scurt. Ține apăsat cât vorbești.', 'Too short. Hold while you talk.'))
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
      t0.current = Date.now()
      const show = () => onState(t(`Înregistrez… ${Math.floor((Date.now() - t0.current) / 1000)} s din ${MAX_MS / 1000}`, `Recording… ${Math.floor((Date.now() - t0.current) / 1000)} s of ${MAX_MS / 1000}`), true)
      show()
      tick.current = window.setInterval(show, 250)
      navigator.vibrate?.(20)
    } catch {
      want.current = false
      latched.current = false
      setRec('idle')
      onState(t('Microfonul nu e permis. Setări, Nibiru Live, Microfon.', 'Microphone not allowed. Settings, Nibiru Live, Microphone.'))
    }
  }
  const end = () => {
    if (latched.current) return
    if (Date.now() - t0.current < 400 && rec !== 'idle') { latched.current = true; return }
    want.current = false
    if (r.current) void finish()
  }
  useEffect(() => () => { r.current?.cancel(); window.clearInterval(tick.current) }, [])
  if (!voiceSupported()) return null
  const on = rec !== 'idle'
  return (
    <button
      type="button"
      data-slot="button"
      aria-label={on ? t('Oprește și trimite mesajul vocal', 'Stop and send the voice message') : t('Mesaj vocal, cel mult 10 s', 'Voice message, 10 s at most')}
      aria-pressed={on}
      onPointerDown={e => {
        e.preventDefault()
        if (latched.current) { void finish(); return }
        e.currentTarget.setPointerCapture(e.pointerId)
        t0.current = Date.now()
        void begin()
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (on) void finish(); else { latched.current = true; void begin() } } }}
      onContextMenu={e => e.preventDefault()}
      className={cx('inline-flex size-9! shrink-0 items-center justify-center rounded-full! border shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50', on ? 'border-transparent bg-primary text-primary-foreground' : 'bg-background hover:bg-accent dark:border-input dark:bg-input/30 dark:hover:bg-input/50')}
    >
      <Mic className="size-[18px]" />
    </button>
  )
}

export function Chat() {
  const t = useT()
  const lang = useLang(s => s.lang)
  const squad = useSquad(s => s.squad)
  const contacts = useSquad(s => s.contacts)
  const messages = useSquad(s => s.messages)
  const friends = useSquad(s => s.friends)
  const online = useSquad(s => s.links.length > 0)
  const withId = useIntranet(s => s.chatWith)
  const [text, setText] = useState('')
  const [note, setNote] = useState<{ text: string; sticky: boolean } | null>(null)
  const end = useRef<HTMLDivElement>(null)
  const friend = withId ? friends[withId] : undefined
  const direct = !!withId
  const thread = direct ? messages.filter(m => m.peer === withId) : messages.filter(m => !m.peer && !m.to)
  useEffect(() => {
    useSquad.getState().markRead(direct ? withId! : 'crew')
    end.current?.scrollIntoView({ block: 'end' })
  }, [thread.length])
  useEffect(() => {
    if (!note || note.sticky) return
    const id = window.setTimeout(() => setNote(null), 4000)
    return () => window.clearTimeout(id)
  }, [note])
  const to = withId ?? undefined
  const submit = (s: string) => {
    if (!s.trim()) return
    void sendChat(s, false, to)
    setText('')
  }
  const lastNick = [...messages].reverse().find(m => m.from === withId)?.nick
  const title = direct ? (contacts[withId!]?.nick || friend?.nick || lastNick || t('Prieten', 'Friend')) : (squad?.name || t('Gașca ta', 'Your crew'))
  const fz = friend && !friend.hidden ? zoneOf(friend.pos) : null
  const members = Object.values(friends)
  const onlineN = 1 + members.filter(f => Date.now() - f.ts < AWAY_MS).length
  const sub = direct
    ? (friend ? (friend.hidden ? t('în mod incognito', 'in incognito mode') : t(`în ${zoneName(fz, lang)}`, `in the ${zoneName(fz, lang)}`)) : t('doar voi doi vedeți mesajele', 'only the two of you see these'))
    : t(`${onlineN} din ${members.length + 1} online`, `${onlineN} of ${members.length + 1} online`)
  const right = direct ? null : <Btn v="outline" s="pill" className="dark:border-border-strong" onClick={() => useIntranet.getState().setCrewView('zones')}><MapPin className="size-4" /> {t('Unde sunt', 'Where')}</Btn>
  const quick = direct ? [t('Sunt la scenă', 'I’m at the stage'), t('Vin la tine', 'Coming to you'), t('Unde ești?', 'Where are you?')] : [t('Sunt la scenă', 'I’m at the stage'), t('Vin la voi', 'Coming to you'), t('Unde sunteți?', 'Where are you?')]
  const bottom = (
    <div className="absolute inset-x-0 bottom-0 border-t border-border bg-background pt-3 pb-7" style={{ paddingBottom: 'max(28px, env(safe-area-inset-bottom, 0px))' }}>
      <div className="flex gap-2 overflow-x-auto px-(--space-gutter) [scrollbar-width:none]" aria-label={t('Răspunsuri rapide', 'Quick replies')}>
        {quick.map(q => <Btn key={q} v="outline" s="pill" className="dark:border-border-strong" onClick={() => submit(q)}>{q}</Btn>)}
      </div>
      {note && <p role="status" className="user-meta mt-2 px-(--space-gutter) text-muted-foreground">{note.text}</p>}
      <form className="mt-3 flex items-center gap-2 px-(--space-gutter)" onSubmit={e => { e.preventDefault(); submit(text) }}>
        <label className="min-w-0 flex-1"><span className="sr-only">{t('Mesaj', 'Message')}</span><input data-slot="input" type="text" value={text} onChange={e => setText(e.target.value)} maxLength={500} enterKeyHint="send" placeholder={t('Scrie un mesaj', 'Write a message')} className={cx(INPUT, 'dark:border-border-strong')} /></label>
        <MicButton to={to} onState={(s, sticky = false) => setNote(s ? { text: s, sticky } : null)} />
        <Btn type="submit" s="icon-sm" className="size-9! rounded-full!" label={t('Trimite', 'Send')} disabled={!text.trim()}><Send className="size-[18px]" /></Btn>
      </form>
    </div>
  )
  return (
    <Phone tab={false} bottom={bottom}>
      <header className="flex items-center gap-[11.5px] px-(--space-gutter)">
        <button type="button" data-slot="button" onClick={() => useIntranet.getState().setCrewView('inbox')} aria-label={t('Înapoi', 'Back')} className={cx(BTN_BASE, BTN_V.default, 'size-[30.5px] shrink-0 rounded-full')}><ChevronLeft className="size-[18px]" /></button>
        {direct && <PersonAvatar nick={title} tone={toneFor(withId!)} size="size-9" />}
        <div className="min-w-0 flex-1"><h1 className="user-card-title-lg truncate">{title}</h1><p className="user-meta truncate text-muted-foreground">{sub}</p></div>
        {right}
      </header>
      <Gap h={16} />
      {!online && <><NetAlert kind="offline" text={t('Mesajele pleacă singure când revine rețeaua.', 'Messages go out on their own once the connection is back.')} /><Gap h={16} /></>}
      <div className="flex flex-col gap-3 px-(--space-gutter) pb-[150px]">
        {thread.length === 0 && <p className="user-body-sm py-6 text-center text-muted-foreground">{direct ? t('Niciun mesaj încă. Scrie-i primul.', 'No messages yet. Say hi first.') : t('Niciun mesaj încă. Scrie primul, ajunge și fără internet.', 'No messages yet. Write first, it gets there even without internet.')}</p>}
        {thread.map(m => (m.mine ? <Outgoing key={m.id} m={m} online={online} /> : <Incoming key={m.id} m={m} direct={direct} />))}
        <div ref={end} />
      </div>
    </Phone>
  )
}
