import { useState } from 'react'
import { ArrowRight, ChevronRight, Pencil, Plus, Settings } from 'lucide-react'
import { useStore } from '../state/store'
import { useSquad } from '../state/squad'
import { renameMe } from '../state/mesh'
import { num, ro, useLang, useT } from './i18n'
import { Avatar, Banner, CardButton, cx, FOCUS, Gap, IconBtn, INPUT, NetAlert, Phone, SettingRow, StatusBadge, Switch, initials } from './kit'
import { useIntranet, type Visit } from './state'
import { setBgZones, setIncognito, setOffersOn, useOnline } from './engine'
import { HAS_NATIVE } from '../native'
import { zoneName } from './zones'

function when(ts: number, t: (ro: string, en: string) => string) {
  const d = new Date(ts)
  const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  const today = new Date().toDateString() === d.toDateString()
  return today ? t(`azi, ${hm}`, `today, ${hm}`) : t(`ieri, ${hm}`, `yesterday, ${hm}`)
}

function VisitRow({ v }: { v: Visit }) {
  const t = useT()
  const lang = useLang(s => s.lang)
  return (
    <li className="flex items-center gap-3 border-t border-border py-3 first:border-t-0">
      <div className="min-w-0 flex-1"><p className="user-btn truncate">{v.title} · {v.brand}</p><p className="user-meta text-muted-foreground">{zoneName(v.zone, lang)} · {when(v.at, t)} · {v.minutes} min</p></div>
      {v.pending && <StatusBadge dot="bg-warning">{t('În așteptare', 'Pending')}</StatusBadge>}
      <p className={cx('user-card-title tabular-nums', v.pending && 'text-muted-foreground')}>+{v.stars}</p>
    </li>
  )
}

export function ProfileScreen() {
  const t = useT()
  const lang = useLang(s => s.lang)
  const profile = useSquad(s => s.profile)
  const squad = useSquad(s => s.squad)
  const members = useSquad(s => Object.keys(s.friends).length) + 1
  const online = useOnline()
  const stars = useIntranet(s => s.stars)
  const visits = useIntranet(s => s.visits)
  const offersOn = useIntranet(s => s.offersOn)
  const incognito = useIntranet(s => s.incognito)
  const bgZones = useIntranet(s => s.bgZones)
  const consent = useIntranet(s => s.consent)
  const [bgNote, setBgNote] = useState<string | null>(null)
  const toggleBg = async (v: boolean) => {
    setBgNote(null)
    const auth = await setBgZones(v)
    if (v && auth !== 'always') setBgNote(auth === 'denied' ? t('Locația e oprită pentru Nibiru Live. O pornești din Setări, Nibiru Live, Localizare: Întotdeauna.', 'Location is off for Nibiru Live. Turn it on in Settings, Nibiru Live, Location: Always.') : t('Ca să meargă cu aplicația închisă, alege Întotdeauna. Dacă iOS nu ți-a arătat întrebarea, o găsești în Setări, Nibiru Live, Localizare.', 'To work with the app closed, choose Always. If iOS didn’t ask, find it in Settings, Nibiru Live, Location.'))
  }
  const closed = useIntranet(s => s.bannerClosed)
  const [editing, setEditing] = useState(false)
  const [nick, setNick] = useState(profile?.nick ?? '')
  const pending = visits.filter(v => v.pending)
  const latest = visits[0]
  const bannerKey = latest ? `visit:${latest.offerId}` : ''
  const showBanner = latest && !latest.pending && !closed[bannerKey] && Date.now() - latest.at < 30 * 60_000
  const save = () => { if (nick.trim()) renameMe(nick); setEditing(false) }
  return (
    <Phone>
      <header className="flex items-center gap-[10.5px] px-(--space-gutter)"><h1 className="user-page-title flex-1">{t('Profil', 'Profile')}</h1><IconBtn icon={<Settings className="size-[18px]" />} label={t('Setări', 'Settings')} onClick={() => document.getElementById('set-oferte')?.scrollIntoView({ behavior: 'smooth', block: 'center' })} /></header>
      <Gap h={22} />
      <div className="flex items-center gap-4 px-(--space-gutter)">
        <button type="button" onClick={() => setEditing(true)} aria-label={t('Schimbă numele', 'Change your name')} className={cx('rounded-full', FOCUS)}>{profile?.nick ? <Avatar text={initials(profile.nick)} size="size-16 text-xl" /> : <span className="flex size-16 items-center justify-center rounded-full border border-dashed border-primary/60 text-primary"><Plus className="size-7" /></span>}</button>
        <div className="min-w-0 flex-1">
          {editing ? (
            <form onSubmit={e => { e.preventDefault(); save() }}><input autoFocus value={nick} maxLength={24} onChange={e => setNick(e.target.value)} onBlur={save} aria-label={t('Numele tău', 'Your name')} className={cx(INPUT, 'user-card-title-lg h-10!')} /></form>
          ) : (
            <button type="button" onClick={() => setEditing(true)} className={cx('user-card-title-lg flex max-w-full items-center gap-2 rounded-sm text-left', !profile?.nick && 'text-primary', FOCUS)}><span className="truncate">{profile?.nick || t('Adaugă-ți numele', 'Add your name')}</span><Pencil className="size-4 shrink-0 text-muted-foreground" aria-hidden /></button>
          )}
          <p className="user-body-sm mt-[3px] text-muted-foreground">{squad ? `${t('Gașca', 'Crew')} ${squad.name || squad.code} · ${t(`${members} oameni`, `${members} people`)}` : t('Încă nu ești într-o gașcă', 'Not in a crew yet')}</p>
        </div>
      </div>
      <Gap h={22} />
      {!online && !pending.length && <><NetAlert kind="offline" text={t('Soldul e cel salvat pe telefon.', 'This is the balance saved on your phone.')} /><Gap h={16} /></>}
      {pending.length > 0 && <><NetAlert kind="queued" text={t(`+${ro(pending.reduce((a, v) => a + v.stars, 0), 'punct', 'puncte')} de la ${pending[0].brand} ajung pe brățară când revii în rețea.`, `+${pending.reduce((a, v) => a + v.stars, 0)} points from ${pending[0].brand} reach your wristband once you’re back online.`)} /><Gap h={16} /></>}
      {showBanner && <><Banner text={visits.length === 1 ? t(`Prima ta recompensă: +${ro(latest.stars, 'punct', 'puncte')} de la ${latest.brand}, pentru „${latest.title}”.`, `Your first reward: +${latest.stars} points from ${latest.brand}, for “${latest.title}”.`) : t(`+${ro(latest.stars, 'punct', 'puncte')} de la ${latest.brand}, pentru „${latest.title}”.`, `+${latest.stars} points from ${latest.brand}, for “${latest.title}”.`)} action={t('Vezi', 'See')} onAction={() => document.getElementById('vizite')?.scrollIntoView({ behavior: 'smooth' })} onClose={() => useIntranet.getState().closeBanner(bannerKey)} /><Gap h={16} /></>}
      <div className="px-(--space-gutter-feed)"><div className="rounded-xl border border-border bg-card p-[14px]">
        <p className="user-label uppercase text-muted-foreground">{t('Punctele tale', 'Your points')}</p>
        <p className="user-page-title mt-1 tabular-nums"><span className="text-primary">{num(stars, lang)}</span></p>
        <p className="user-body-sm mt-[3px] text-muted-foreground">{stars === 0 ? t('Mergi la o activare și punctele vin singure pe brățară.', 'Go to an activation and the points reach your wristband on their own.') : t('Sunt pe brățară.', 'They’re on your wristband.')}</p>
        <CardButton onClick={() => useStore.getState().setTab('map')}>{t('Unde le cheltui', 'Where to spend them')} <ArrowRight className="size-5" /></CardButton>
      </div></div>
      <Gap h={24} />
      <div id="vizite" className="px-(--space-gutter-feed)">
        <h2 className="user-section-sm">{lang === 'ro' ? <><span className="text-primary">Vizite</span> verificate</> : <>Verified <span className="text-primary">visits</span></>}</h2>
        {visits.length === 0 ? <p className="user-body-sm mt-[7px] text-muted-foreground">{t('Încă nu ai nicio vizită verificată.', 'No verified visits yet.')}</p> : <ul className="mt-2 rounded-xl border border-border bg-card px-[14px]">{visits.map(v => <VisitRow key={v.offerId} v={v} />)}</ul>}
      </div>
      <Gap h={24} />
      <div className="px-(--space-gutter-feed)">
        <h2 className="user-section-sm">{t('Setări', 'Settings')}</h2>
        <div className="mt-2 rounded-xl border border-border bg-card px-[14px]">
          <SettingRow title={<label htmlFor="set-oferte">{t('Activări de la branduri', 'Activations from brands')}</label>} help={t('Notificări când ești aproape de un stand. Oprite, brandurile nu mai primesc nimic de la tine.', 'Notifications when you’re near a booth. When off, brands get nothing from you.')} control={<Switch id="set-oferte" on={offersOn} label={t('Activări de la branduri', 'Activations from brands')} onChange={v => void setOffersOn(v)} />} />
          {HAS_NATIVE && consent === 'yes' && offersOn && <SettingRow title={<label htmlFor="set-fundal">{t('Și cu aplicația închisă', 'Also with the app closed')}</label>} help={bgNote ?? t('Îți spunem de o activare când intri în zona ei, chiar dacă aplicația e închisă. Folosim doar zona, nu traseul.', 'We tell you about an activation when you enter its zone, even with the app closed. We use the zone only, not your route.')} control={<Switch id="set-fundal" on={bgZones} label={t('Și cu aplicația închisă', 'Also with the app closed')} onChange={v => void toggleBg(v)} />} />}
          <SettingRow title={<label htmlFor="set-incognito">{t('Mod incognito', 'Incognito mode')}</label>} help={t('Nici gașca, nici brandurile nu te văd pe zone.', 'Neither your crew nor brands can see your zone.')} control={<Switch id="set-incognito" on={incognito} label={t('Mod incognito', 'Incognito mode')} onChange={v => void setIncognito(v)} />} />
          <SettingRow title={t('Limbă', 'Language')} control={<button type="button" onClick={() => useLang.getState().setLang(lang === 'ro' ? 'en' : 'ro')} className={cx('user-meta inline-flex items-center gap-1 rounded-sm text-muted-foreground', FOCUS)}>{t('Română', 'English')}<ChevronRight className="size-4" /></button>} />
        </div>
      </div>
    </Phone>
  )
}
