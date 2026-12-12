import { useEffect, useState, type ReactNode } from 'react'
import { EyeOff, MapPin, MessageCircle, UserPlus, WifiOff } from 'lucide-react'
import { leaveSquad } from '../../state/mesh'
import { useSquad, type Friend } from '../../state/squad'
import { useStore } from '../../state/store'
import { setIncognito } from '../engine'
import { useLang, useT, type Lang } from '../i18n'
import { Banner, Btn, cx, FOCUS, Gap, IconBtn, NetAlert, PersonAvatar, Phone, Segmented, SettingRow, Switch, Tag, toneFor } from '../kit'
import { useIntranet } from '../state'
import { VenueMap } from '../VenueMap'
import { zoneName, zoneOf, ZONES, type ZoneId } from '../zones'
import { agoText, AWAY_MS, offlineMinutes } from './actions'

function useTick(ms = 15000) {
  const [, set] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => set(x => x + 1), ms)
    return () => window.clearInterval(id)
  }, [ms])
}

function FriendRow({ f, lang }: { f: Friend; lang: Lang }) {
  const t = useT()
  const away = !f.hidden && Date.now() - f.ts > AWAY_MS
  const meta = f.hidden ? t('în mod incognito', 'in incognito mode') : away ? `${agoText(f.ts, lang)} · ${t('în afara rețelei', 'offline')}` : agoText(f.ts, lang)
  const icon = f.hidden ? <EyeOff className="size-3.5" aria-hidden /> : away ? <WifiOff className="size-3.5" aria-hidden /> : null
  return (
    <li className="border-t border-border first:border-t-0">
      <button type="button" onClick={() => useIntranet.getState().setCrewView('chat', f.id)} aria-label={`${t('Scrie-i lui', 'Message')} ${f.nick}`} className={cx('flex w-full items-center gap-3 py-[10px] text-left', FOCUS)}>
        <PersonAvatar nick={f.nick || '?'} tone={toneFor(f.id)} size="size-10" />
        <span className="min-w-0 flex-1"><span className="user-btn block truncate">{f.nick || t('Fără nume', 'No name')}</span><span className="user-meta flex items-center gap-1 text-muted-foreground">{icon}{meta}</span></span>
        <MessageCircle className="size-[18px] shrink-0 text-muted-foreground" aria-hidden />
      </button>
    </li>
  )
}

function ZoneCard({ title, n, children }: { title: ReactNode; n: number; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card px-[14px] pt-[12px] pb-[4px]">
      <h2 className="user-section-sm">{title} ({n})</h2>
      <ul className="mt-1">{children}</ul>
    </section>
  )
}

export function Zones() {
  const t = useT()
  const lang = useLang(s => s.lang)
  useTick()
  const squad = useSquad(s => s.squad)!
  const friends = useSquad(s => s.friends)
  const offline = useSquad(s => s.links.length === 0)
  const incognito = useIntranet(s => s.incognito)
  const consent = useIntranet(s => s.consent)
  const closed = useIntranet(s => s.bannerClosed)
  const myPos = useStore(s => s.me.pos)
  const [view, setView] = useState(0)
  const [queued, setQueued] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const { setCrewView, closeBanner } = useIntranet.getState()
  useEffect(() => { if (!offline) setQueued(false) }, [offline])

  const list = Object.values(friends).sort((a, b) => a.nick.localeCompare(b.nick))
  const groups = new Map<ZoneId | null, Friend[]>()
  for (const f of list) {
    const z = f.hidden ? null : zoneOf(f.pos)
    groups.set(z, [...(groups.get(z) ?? []), f])
  }
  const myZone = incognito && !queued ? null : zoneOf(myPos)
  const myZoneName = myZone ? zoneName(myZone, lang) : null
  const crewName = squad.name || t('Gașca ta', 'Your crew')
  const empty = list.length === 0

  const toggle = (on: boolean) => {
    if (offline) setQueued(q => !q)
    void setIncognito(on)
  }

  const header = (
    <header className="flex items-center gap-[10.5px] px-(--space-gutter)">
      <h1 className="user-page-title flex-1">{t('Gașca', 'Crew')}</h1>
      <IconBtn icon={<UserPlus className="size-[18px]" />} label={t('Adaugă un prieten', 'Add a friend')} onClick={() => setCrewView('setup')} />
      <IconBtn icon={<MessageCircle className="size-[18px]" />} label={t('Chat', 'Chat')} onClick={() => setCrewView('chat')} />
    </header>
  )
  const controls = (
    <div className="flex items-center justify-between gap-3 px-(--space-gutter)">
      <Segmented label={t('Vedere', 'View')} options={[t('Listă', 'List'), t('Hartă', 'Map')]} chosen={view} onChoose={setView} />
      <p className="user-meta min-w-0 truncate text-muted-foreground">{empty ? '' : `${crewName} · ${list.length}`}</p>
    </div>
  )
  const help = queued
    ? (incognito ? t('Pornește când revii în rețea.', 'Turns on when you’re back online.') : t('Se oprește când revii în rețea.', 'Turns off when you’re back online.'))
    : incognito ? t('Nici gașca, nici brandurile nu te văd pe zone.', 'Neither your crew nor brands can see your zone.') : t('Acum ești vizibil pentru gașca ta.', 'Right now your crew can see you.')
  const incognitoCard = (
    <div className="px-(--space-gutter-feed)">
      <div className="rounded-xl border border-border bg-card px-[14px]">
        <SettingRow title={<label htmlFor="incognito">{t('Mod incognito', 'Incognito mode')}</label>} help={help} control={<Switch id="incognito" on={incognito} label={t('Mod incognito', 'Incognito mode')} onChange={toggle} />} />
      </div>
    </div>
  )
  const where = myZoneName ?? t('nicio zonă', 'no zone')
  const net = queued ? (
    <><NetAlert kind="queued" text={incognito
      ? t(`Modul incognito pornește când revii în rețea. Până atunci, gașca te vede în ${where}.`, `Incognito turns on once you’re back online. Until then your crew sees you in ${where}.`)
      : t('Gașca te vede din nou pe zone când revii în rețea.', 'Your crew sees your zone again once you’re back online.')} /><Gap h={16} /></>
  ) : offline ? (
    <><NetAlert kind="offline" text={myZoneName
      ? t(`Gașca te vede în ${myZoneName}, ca acum ${offlineMinutes()} min. Poziția ta e veche.`, `Your crew sees you in ${myZoneName}, as of ${offlineMinutes()} min ago. Your position is stale.`)
      : t('Gașca nu te vede pe zone până revii în rețea.', 'Your crew can’t see your zone until you’re back online.')} /><Gap h={16} /></>
  ) : null
  const consentBanner = consent === 'no' && !closed['crew-consent'] ? (
    <><Banner text={t('Locația e oprită. Gașca nu te vede pe zone.', 'Location is off. Your crew can’t see your zone.')} action={t('Pornește', 'Turn on')} onAction={() => setCrewView('consent')} onClose={() => closeBanner('crew-consent')} /><Gap h={16} /></>
  ) : null
  const meLine = (
    <div className="px-(--space-gutter-feed)">
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-[14px] py-3">
        {incognito ? <EyeOff className="size-5 shrink-0 text-muted-foreground" /> : <MapPin className="size-5 shrink-0 text-primary" />}
        <p className="user-body-sm min-w-0 flex-1">{incognito ? t('Ești în modul incognito. Nu apari pe nicio zonă.', 'You’re in incognito mode. You don’t show on any zone.') : consent !== 'yes' ? t('Locația e oprită, așa că nu apari pe nicio zonă.', 'Location is off, so you don’t show on any zone.') : myZoneName ? <>{t('Tu ești în', 'You’re in the')} <b className="text-primary">{myZoneName}</b>. {t('Așa te vede gașca.', 'That’s what your crew sees.')}</> : t('Încă nu ești într-o zonă a festivalului.', 'You’re not in a festival zone yet.')}</p>
      </div>
    </div>
  )
  const leave = (
    <div className="px-(--space-gutter) pt-14 pb-2 text-center">
      {leaving ? (
        <div role="alertdialog" aria-label={t('Ieși din gașcă', 'Leave the crew')} className="rounded-xl border border-border bg-card p-[14px]">
          <p className="user-body-sm">{t('Ieși din gașcă? Mesajele de pe telefonul ăsta se șterg.', 'Leave the crew? Messages on this phone are deleted.')}</p>
          <div className="mt-3 flex justify-center gap-2">
            <Btn v="outline" s="pill" className="dark:border-border-strong" onClick={() => setLeaving(false)}>{t('Rămân', 'Stay')}</Btn>
            <Btn s="pill" onClick={() => { setLeaving(false); void leaveSquad().then(() => setCrewView('setup')) }}>{t('Ies', 'Leave')}</Btn>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setLeaving(true)} aria-expanded={leaving} className={cx('user-meta rounded-sm text-muted-foreground underline underline-offset-4', FOCUS)}>{t('Ieși din gașcă', 'Leave the crew')}</button>
      )}
    </div>
  )

  if (view === 1) {
    const pins = ZONES.filter(z => groups.get(z.id)?.length).map(z => ({ at: z.id, node: <Tag icon={<MapPin />}>{`${lang === 'en' ? z.en : z.ro} · ${groups.get(z.id)!.length}`}</Tag> }))
    return (
      <Phone>
        {header}<Gap h={22} />{consentBanner}{net}{meLine}<Gap h={16} />{controls}<Gap h={16} />
        <div className="border-y border-border"><VenueMap pins={pins} /></div>
        <Gap h={16} />
        <p className="user-body-sm px-(--space-gutter) text-muted-foreground">{t('Pe hartă se vede zona fiecăruia, niciodată punctul exact.', 'The map shows each friend’s zone, never their exact spot.')}</p>
        <Gap h={18} />
        {incognitoCard}
        {leave}
      </Phone>
    )
  }

  if (empty) {
    return (
      <Phone>
        {header}<Gap h={22} />{consentBanner}
        {!closed['crew-empty'] && <><Banner text={t('Nu ai pe nimeni în gașcă. Adaugă un prieten ca să-l vezi pe zone.', 'No one in your crew. Add a friend to see them by zone.')} action={t('Adaugă', 'Add')} onAction={() => setCrewView('setup')} onClose={() => closeBanner('crew-empty')} /><Gap h={22} /></>}
        {meLine}<Gap h={22} />{controls}<Gap h={28} />
        <div className="px-(--space-gutter-feed)">
          <h2 className="user-section-lg"><span className="text-primary">{t('Gașcă', 'Empty')}</span> {t('goală', 'crew')}</h2>
          <p className="user-body-sm mt-[7px] text-muted-foreground">{t('Aici apar prietenii tăi, grupați pe zone: Arenă, Berărie, Promenadă, The Fool.', 'Your friends show up here, grouped by zone: Arena, Beer Garden, Promenade, The Fool.')}</p>
        </div>
        <Gap h={22} />
        {incognitoCard}
        {leave}
      </Phone>
    )
  }

  const none = groups.get(null) ?? []
  return (
    <Phone>
      {header}<Gap h={22} />{consentBanner}{net}{meLine}<Gap h={16} />{controls}<Gap h={16} />{incognitoCard}<Gap h={16} />
      <div className="flex flex-col gap-(--space-stack) px-(--space-gutter-feed)">
        {ZONES.filter(z => groups.get(z.id)?.length).map(z => (
          <ZoneCard key={z.id} title={<span className="text-primary">{lang === 'en' ? z.en : z.ro}</span>} n={groups.get(z.id)!.length}>
            {groups.get(z.id)!.map(f => <FriendRow key={f.id} f={f} lang={lang} />)}
          </ZoneCard>
        ))}
        {none.length > 0 && <ZoneCard title={t('Fără zonă', 'No zone')} n={none.length}>{none.map(f => <FriendRow key={f.id} f={f} lang={lang} />)}</ZoneCard>}
      </div>
      {leave}
    </Phone>
  )
}
