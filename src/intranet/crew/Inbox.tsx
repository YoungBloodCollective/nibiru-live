import { useEffect, useState, type ReactNode } from 'react'
import { MessageCircle, Plus, QrCode, UserPlus, Users } from 'lucide-react'
import { convOf, useSquad, type ChatMsg } from '../../state/squad'
import { useLang, useT, type Lang } from '../i18n'
import { Btn, cx, FOCUS, Gap, PersonAvatar, Phone, Sheet, toneFor } from '../kit'
import { useIntranet } from '../state'
import { AWAY_MS, clock } from './actions'

function useTick(ms = 15000) {
  const [, set] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => set(x => x + 1), ms)
    return () => window.clearInterval(id)
  }, [ms])
}

function Count({ n }: { n: number }) {
  return n > 0 ? <span className="flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground tabular-nums">{n}</span> : null
}

function when(ts: number, lang: Lang) {
  const d = new Date(ts)
  const now = new Date()
  if (d.toDateString() === now.toDateString()) return clock(ts)
  const y = new Date(now.getTime() - 86_400_000)
  if (d.toDateString() === y.toDateString()) return lang === 'en' ? 'yesterday' : 'ieri'
  return d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'ro-RO', { day: 'numeric', month: 'short' })
}

function preview(m: ChatMsg | undefined, lang: Lang) {
  if (!m) return lang === 'en' ? 'Say hi first.' : 'Scrie-i primul.'
  const body = m.voice ? `${lang === 'en' ? 'Voice message' : 'Mesaj vocal'} · 0:${String(Math.max(1, Math.round(m.voice.ms / 1000))).padStart(2, '0')}` : m.text
  return m.mine ? `${lang === 'en' ? 'You' : 'Tu'}: ${body}` : body
}

function AddRow({ icon, title, help, onClick }: { icon: ReactNode; title: string; help: string; onClick(): void }) {
  return (
    <button type="button" onClick={onClick} className={cx('flex w-full items-center gap-3 border-t border-border py-3 text-left first:border-t-0', FOCUS)}>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-foreground [&>svg]:size-5">{icon}</span>
      <span className="min-w-0"><span className="user-btn block">{title}</span><span className="user-meta block text-muted-foreground">{help}</span></span>
    </button>
  )
}

export function Inbox() {
  const t = useT()
  const lang = useLang(s => s.lang)
  useTick()
  const squad = useSquad(s => s.squad)
  const friends = useSquad(s => s.friends)
  const contacts = useSquad(s => s.contacts)
  const messages = useSquad(s => s.messages)
  const readAt = useSquad(s => s.readAt)
  const { setCrewView } = useIntranet.getState()
  const [adding, setAdding] = useState(false)
  const unreadOf = (conv: string) => messages.filter(m => !m.mine && convOf(m) === conv && m.ts > (readAt[conv] ?? 0)).length
  const members = Object.values(friends)
  const online = 1 + members.filter(f => Date.now() - f.ts < AWAY_MS).length
  const peers = new Map<string, { id: string; nick: string; last?: ChatMsg; at: number }>()
  for (const c of Object.values(contacts)) peers.set(c.id, { id: c.id, nick: c.nick, at: c.at })
  for (const m of messages) {
    if (!m.peer) continue
    const cur = peers.get(m.peer)
    const nick = cur?.nick || contacts[m.peer]?.nick || friends[m.peer]?.nick || (m.mine ? '' : m.nick)
    peers.set(m.peer, { id: m.peer, nick, last: m, at: Math.max(cur?.at ?? 0, m.ts) })
  }
  const convs = [...peers.values()].sort((a, b) => b.at - a.at)
  const crewName = squad ? squad.name || t('Gașca ta', 'Your crew') : ''

  const crewCard = squad ? (
    <section className="rounded-xl border border-primary/40 bg-card p-[14px]">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="user-card-title-lg truncate">{crewName}</h2>
          <p className="user-meta mt-1 flex items-center gap-1.5 text-muted-foreground"><span className="size-2 rounded-full bg-success" aria-hidden />{t(`${online} din ${members.length + 1} online`, `${online} of ${members.length + 1} online`)}</p>
        </div>
        <Count n={unreadOf('crew')} />
      </div>
      <Btn s="pill-lg" className="mt-[14px] w-full" onClick={() => setCrewView('chat')}><MessageCircle className="size-5" /> {t('Scrie în gașcă', 'Message your crew')}</Btn>
    </section>
  ) : (
    <section className="rounded-xl border border-dashed border-border-strong/60 p-[14px]">
      <h2 className="user-card-title-lg">{t('Gașca ta', 'Your crew')}</h2>
      <p className="user-body-sm mt-[7px] text-muted-foreground">{t('Vedeți unde e fiecare și vă scrieți, chiar și fără semnal.', 'See where everyone is and message each other, even with no signal.')}</p>
      <Btn s="pill-lg" className="mt-[14px] w-full" onClick={() => setCrewView('join')}><Users className="size-5" /> {t('Fă-ți gașca sau intră într-una', 'Start a crew or join one')}</Btn>
    </section>
  )

  return (
    <>
      <Phone>
        <header className="flex items-center gap-[10.5px] px-(--space-gutter)">
          <h1 className="user-page-title flex-1">{t('Gașcă', 'Crew')}</h1>
          <Btn v="outline" s="pill" className="dark:border-border-strong" onClick={() => setAdding(true)}><Plus className="size-4" /> {t('Adaugă', 'Add')}</Btn>
        </header>
        <Gap h={22} />
        <div className="px-(--space-gutter-feed)">{crewCard}</div>
        <Gap h={28} />
        <div className="px-(--space-gutter-feed)">
          <h2 className="user-label uppercase text-muted-foreground">{t('Mesaje', 'Messages')}</h2>
          {convs.length === 0 ? (
            <div className="mt-2 rounded-xl border border-dashed border-border-strong/60 px-[14px] py-[18px]">
              <p className="user-body-sm text-muted-foreground">{t('Aici apar conversațiile 1:1. Adaugă pe cineva cu QR sau cu un link și scrie-i.', 'One-to-one chats show up here. Add someone with a QR code or a link and message them.')}</p>
              <Btn v="outline" s="pill" className="mt-3 dark:border-border-strong" onClick={() => setCrewView('contact')}><UserPlus className="size-4" /> {t('Contact nou', 'New contact')}</Btn>
            </div>
          ) : (
            <ul className="mt-1">
              {convs.map(c => {
                const n = unreadOf(c.id)
                const name = c.nick || t('Prieten', 'Friend')
                return (
                  <li key={c.id} className="border-t border-border first:border-t-0">
                    <button type="button" onClick={() => setCrewView('chat', c.id)} className={cx('flex w-full items-center gap-3 py-3 text-left', FOCUS)}>
                      <PersonAvatar nick={name} tone={toneFor(c.id)} size="size-11" />
                      <span className="min-w-0 flex-1"><span className="user-btn block truncate">{name}</span><span className={cx('user-meta block truncate', n ? 'text-foreground' : 'text-muted-foreground')}>{preview(c.last, lang)}</span></span>
                      <span className="flex shrink-0 flex-col items-end gap-1"><span className="user-meta text-muted-foreground">{c.last ? when(c.last.ts, lang) : ''}</span><Count n={n} /></span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </Phone>
      {adding && (
        <div data-theme="dark" className="contents">
          <Sheet onClose={() => setAdding(false)}>
            <h2 className="user-card-title-lg">{t('Adaugă', 'Add')}</h2>
            <div className="mt-2">
              <AddRow icon={<QrCode />} title={t('Vorbiți în privat', 'Talk in private')} help={t('Vă scrieți 1:1, prin QR sau link', 'Chat one-to-one, by QR code or link')} onClick={() => { setAdding(false); setCrewView('contact') }} />
              {squad
                ? <AddRow icon={<Users />} title={t('Arată codul de acces', 'Show the access code')} help={t('Cine îl fotografiază intră în gașcă', 'Anyone who scans it joins your crew')} onClick={() => { setAdding(false); setCrewView('setup') }} />
                : <AddRow icon={<Users />} title={t('Fă-ți gașca sau intră într-una', 'Start a crew or join one')} help={t('Cu un cod sau cu QR-ul găștii', 'With a code or the crew QR code')} onClick={() => { setAdding(false); setCrewView('join') }} />}
            </div>
          </Sheet>
        </div>
      )}
    </>
  )
}
