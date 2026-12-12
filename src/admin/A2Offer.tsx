import { useState } from 'react'
import { create } from 'zustand'
import { ArrowRight, BellOff, CircleCheck, Send } from 'lucide-react'
import { AlertBox, Btn, cx, LABEL, StatusBadge } from '../intranet/kit'
import { tNow, type Lang } from '../intranet/i18n'
import { AGE_BANDS, PRIVACY_MIN, type Audience, type Sex } from '../intranet/protocol'
import { NOTIF_LIMIT, useAdmin } from './store'
import { AGE_SHARE, SEX_SHARE, gate } from './sim'
import { budgetLeft, population, reachOf, sendOffer } from './engine'
import { AdminShell, CARD, CardHeader, Field, hhmm, MeterRow, MultiToggle, StatCard, ToggleGroup, useFmt, type View } from './ui'
import { DemoCaption } from './common'

const AUD: Audience[] = ['mine', 'next', 'retarget', 'all']
const SEXES: Sex[] = ['all', 'f', 'm']
const DASH = '—'

interface Draft { aud: number; sex: number; ages: number[]; title: string; stars: string; minutes: string; duration: 0 | 1 | 2; step: 'form' | 'confirm' | 'sent'; sentId: string | null }
const fresh = (): Draft => ({ aud: 0, sex: 0, ages: [1, 2], title: tNow('Meci de padel cu BT', 'Padel match with BT'), stars: '50', minutes: '20', duration: 1, step: 'form', sentId: null })
const useDraft = create<Draft & { set(p: Partial<Draft>): void; reset(): void }>()(set => ({ ...fresh(), set: p => set(p), reset: () => set(fresh()) }))

const LOW = [16, 18, 25, 35, 45]
const HIGH = [17, 24, 34, 44, 0]
export function ageText(ages: number[], lang: Lang) {
  const a = [...ages].sort((x, y) => x - y)
  if (!a.length || a.length === AGE_BANDS.length) return ''
  const contiguous = a.every((v, i) => i === 0 || v === a[i - 1] + 1)
  if (!contiguous) return lang === 'en' ? `aged ${a.map(i => AGE_BANDS[i]).join(', ')}` : `${a.map(i => AGE_BANDS[i]).join(', ')} ani`
  const from = LOW[a[0]], to = HIGH[a[a.length - 1]]
  if (!to) return lang === 'en' ? `aged ${from}+` : `de la ${from}${from >= 20 ? ' de' : ''} ani în sus`
  return lang === 'en' ? `aged ${from}–${to}` : `${from}–${to}${to >= 20 ? ' de' : ''} ani`
}

export function whoText(audience: Audience, sex: Sex, ages: number[], lang: Lang) {
  const en = lang === 'en'
  const base = { mine: en ? 'people in the court’s zone' : 'cei din zona terenului', next: en ? 'people in the next zone' : 'cei din zona vecină', retarget: en ? 'people who passed by and didn’t convert' : 'cei care au trecut pe la teren și n-au convertit', all: en ? 'everyone at the festival, as a generic offer' : 'toți cei din festival, ca ofertă generică' }[audience]
  if (audience === 'all') return base
  const parts = [base]
  if (sex !== 'all') parts.push(sex === 'f' ? (en ? 'women' : 'femei') : en ? 'men' : 'bărbați')
  const at = ageText(ages, lang)
  if (at) parts.push(at)
  return parts.join(', ')
}

export function A2Offer({ now, onNav }: { now: number; onNav(v: View): void }) {
  const { t, n, de, lang } = useFmt()
  const d = useDraft()
  const simOn = useAdmin(s => s.simOn)
  const notifUsed = useAdmin(s => s.notifUsed)
  const offers = useAdmin(s => s.offers)
  const select = useAdmin(s => s.select)
  const [busy, setBusy] = useState(false)

  const at = Math.floor(now / 5000) * 5000
  const audience = AUD[d.aud]
  const sex = SEXES[d.sex]
  const generic = audience === 'all'
  const sentOffer = d.sentId ? offers.find(o => o.offer.id === d.sentId) : undefined
  const live = reachOf({ audience, sex, ages: d.ages }, at, simOn)
  const reach = sentOffer && d.step === 'sent' ? sentOffer.reach : live.total
  const minimum = d.step !== 'sent' && live.below
  const zone = population('mine', at, simOn)
  const zoneTotal = zone.sim + zone.real

  const starsN = Number(d.stars)
  const minN = Number(d.minutes)
  const starsOk = generic || (/^\d+$/.test(d.stars) && starsN >= 10 && starsN <= 200)
  const minOk = generic || (/^\d+$/.test(d.minutes) && minN >= 1 && minN <= 60)
  const cost = generic || !starsOk ? 0 : reach * starsN
  const left = Math.max(0, NOTIF_LIMIT - notifUsed)
  const remaining = Math.max(0, budgetLeft(now))
  const limit = left === 0 && d.step !== 'sent'
  const budgetErr = d.step === 'form' && !generic && starsOk && !minimum && cost > remaining
  const blocked = minimum || limit || budgetErr || !starsOk || !minOk || !d.title.trim()
  const locked = d.step !== 'form'
  const who = whoText(audience, sex, d.ages, lang)

  const chooseAud = (i: number) => d.set(AUD[i] === 'all' ? { aud: i, ages: [0, 1, 2, 3, 4] } : { aud: i })
  const toggleAge = (i: number) => d.set({ ages: d.ages.includes(i) ? d.ages.filter(x => x !== i) : [...d.ages, i].sort((a, b) => a - b) })
  const send = async () => {
    if (busy) return
    setBusy(true)
    try {
      const o = await sendOffer({ audience, sex, ages: d.ages, title: d.title, stars: starsN, minutes: minN, duration: d.duration })
      d.set({ step: 'sent', sentId: o.id })
    } finally { setBusy(false) }
  }

  const reachRow = (
    <div className="flex items-center justify-between rounded-lg border bg-sunken px-4 py-3">
      <div><p className="admin-label">{t('O primesc acum', 'Reaches now')}</p><p className="admin-caption text-muted-foreground">{who}</p></div>
      {minimum ? <p className="admin-body text-muted-foreground">{t('prea puțini oameni ca să afișăm cifra', 'too few people to show the figure')}</p>
        : <p className="flex items-baseline gap-2"><span className="admin-kpi rounded-sm bg-brand px-2 text-brand-foreground tabular-nums" data-testid="reach">{n(reach)}</span><span className="admin-body text-muted-foreground">{t(`${de(reach).trim()} oameni`.trim(), 'people')}</span></p>}
    </div>
  )

  let footer
  if (d.step === 'confirm') {
    footer = (
      <div data-slot="card-footer" className="px-6">
        <div role="group" aria-label={t('Confirmare', 'Confirmation')} className="flex w-full items-center justify-between gap-4 rounded-lg border bg-sunken px-4 py-3">
          <div>
            <p className="admin-label">{t(`Trimiți oferta la ${n(reach)}${de(reach)} oameni?`, `Send the offer to ${n(reach)} people?`)}</p>
            <p className="admin-caption text-muted-foreground">{generic ? t('Nu costă stele', 'It costs no stars') : t(`Costă cel mult ${n(cost)}${de(cost)} stele`, `It costs at most ${n(cost)} stars`)}{left === 1 ? t(' și folosește ultima notificare de azi.', ' and uses your last notification today.') : t(` și folosește o notificare din cele ${left} rămase azi.`, ` and uses one of your ${left} remaining notifications today.`)}</p>
          </div>
          <div className="flex shrink-0 gap-2"><Btn v="outline" onClick={() => d.set({ step: 'form' })} disabled={busy}>{t('Înapoi', 'Back')}</Btn><Btn onClick={send} disabled={busy}>{t('Trimite acum', 'Send now')} <Send /></Btn></div>
        </div>
      </div>
    )
  } else if (d.step === 'sent') {
    footer = <div data-slot="card-footer" className="flex items-center justify-end gap-2 px-6"><Btn v="outline" onClick={d.reset}>{t('Ofertă nouă', 'New offer')}</Btn><Btn onClick={() => { if (d.sentId) select(d.sentId); onNav('a3') }}>{t('Vezi rezultatul', 'See the result')} <ArrowRight /></Btn></div>
  } else {
    footer = <div data-slot="card-footer" className="flex items-center justify-end gap-2 px-6"><Btn v="outline" onClick={d.reset}>{t('Renunță', 'Cancel')}</Btn><Btn onClick={() => d.set({ step: 'confirm' })} disabled={blocked}>{t('Trimite oferta', 'Send offer')} <Send /></Btn></div>
  }

  const form = (
    <div data-slot="card" className={cx(CARD, 'gap-6')}>
      <CardHeader title={t('Ofertă nouă', 'New offer')} desc={t('Pleacă direct pe telefoanele oamenilor, în aplicația festivalului.', 'Goes straight to people’s phones, in the festival app.')} />
      <div data-slot="card-content" className="grid gap-5 px-6">
        {d.step === 'sent' && <AlertBox icon={<CircleCheck />} title={t('Oferta a plecat', 'The offer is out')} text={t(`${n(reach)}${de(reach)} oameni o primesc acum. Vizitele apar în Rezultate.`, `${n(reach)} people are getting it now. Visits show up in Results.`)} />}
        {limit && <AlertBox icon={<BellOff />} destructive title={t('Limită de notificări atinsă', 'Notification limit reached')} text={t(`Ai trimis toate cele ${NOTIF_LIMIT} notificări de azi. Poți trimite din nou mâine.`, `You’ve sent all ${NOTIF_LIMIT} notifications for today. You can send again tomorrow.`)} />}
        <div className="grid gap-2">
          <p data-slot="label" className={LABEL}>{t('Public', 'Audience')}</p>
          <ToggleGroup label={t('Public', 'Audience')} options={[t('Zona mea', 'My zone'), t('Zona vecină', 'Next zone'), t('Retargetare', 'Retargeting'), t('Toată lumea', 'Everyone')]} chosen={d.aud} disabled={locked} onChoose={chooseAud} />
          {minimum ? <p className="text-sm text-destructive">{t('Publicul e sub pragul minim. Alege un public mai mare.', 'This audience is below the minimum. Pick a larger one.')}</p>
            : generic ? <p className="text-sm text-muted-foreground">{t('Toată lumea primește o ofertă generică, fără zonă.', 'Everyone gets a generic offer, with no zone.')}</p> : null}
        </div>
        <div className="grid gap-4 rounded-lg border px-4 py-4">
          <div><p className="admin-label">{t('Demografic', 'Demographics')}</p><p className="admin-caption text-muted-foreground">{t('Restrângi publicul după sex și vârstă. Sub 16 ani nu intră.', 'Narrow the audience by sex and age. Under-16s are not included.')}</p></div>
          <div className="grid gap-2"><p data-slot="label" className={LABEL}>{t('Sex', 'Sex')}</p><ToggleGroup label={t('Sex', 'Sex')} options={[t('Toți', 'All'), t('Femei', 'Women'), t('Bărbați', 'Men')]} chosen={d.sex} disabled={locked} onChoose={i => d.set({ sex: i })} /></div>
          <div className="grid gap-2"><p data-slot="label" className={LABEL}>{t('Vârstă', 'Age')}</p><MultiToggle label={t('Vârstă', 'Age')} options={AGE_BANDS} chosen={d.ages} disabled={locked} onToggle={toggleAge} /></div>
        </div>
        <Field id="of-text" label={t('Text scurt', 'Short text')} value={d.title} maxLength={40} disabled={locked} onChange={v => d.set({ title: v.slice(0, 40) })} help={t('Cel mult 40 de caractere. Apare în notificare.', '40 characters at most. Shown in the notification.')} error={!d.title.trim() && !locked ? t('Scrie textul ofertei.', 'Write the offer text.') : undefined} />
        <div className="grid grid-cols-2 gap-4">
          <Field id="of-stele" label={t('Stele', 'Stars')} value={generic ? DASH : d.stars} inputMode="numeric" disabled={generic || locked} onChange={v => d.set({ stars: v.replace(/\D/g, '').slice(0, 3) })}
            help={generic ? t('Oferta generică nu dă stele: vizita nu poate fi verificată.', 'A generic offer gives no stars: the visit can’t be verified.') : t('Între 10 și 200, pentru o vizită verificată.', 'Between 10 and 200, for one verified visit.')}
            error={!starsOk ? t('Între 10 și 200, pentru o vizită verificată.', 'Between 10 and 200, for one verified visit.') : budgetErr ? t(`Buget insuficient: oferta costă cel mult ${n(cost)}${de(cost)} stele, iar în buget mai sunt ${n(remaining)}.`, `Not enough budget: the offer costs at most ${n(cost)} stars and ${n(remaining)} are left.`) : undefined} />
          <Field id="of-min" label={t('Minute de vizită', 'Visit minutes')} value={generic ? DASH : d.minutes} inputMode="numeric" disabled={generic || locked} onChange={v => d.set({ minutes: v.replace(/\D/g, '').slice(0, 2) })}
            help={generic ? undefined : t('Cât stă omul la stand ca vizita să se confirme.', 'How long someone stays for the visit to confirm.')}
            error={!minOk ? t('Între 1 și 60 de minute.', 'Between 1 and 60 minutes.') : undefined} />
        </div>
        <div className="grid gap-2"><p data-slot="label" className={LABEL}>{t('Durată', 'Duration')}</p><ToggleGroup label={t('Durată', 'Duration')} options={[t('30 min', '30 min'), t('1 oră', '1 hour'), t('Până la închidere', 'Until closing')]} chosen={d.duration} disabled={locked} onChoose={i => d.set({ duration: i as 0 | 1 | 2 })} /></div>
        {reachRow}
      </div>
      {footer}
    </div>
  )

  const poolWord = { mine: t('din zonă', 'in the zone'), next: t('din zona vecină', 'in the next zone'), retarget: t('care au trecut pe la teren', 'who passed by'), all: '' }[audience]
  const fem = sex === 'm' ? 0 : sex === 'f' ? reach : Math.round(reach * SEX_SHARE.f)
  const sumAges = d.ages.reduce((s, i) => s + AGE_SHARE[i], 0)
  let ageLeft = reach
  const ageRows = d.ages.map((i, k) => {
    const v = k === d.ages.length - 1 ? ageLeft : Math.round((reach * AGE_SHARE[i]) / (sumAges || 1))
    ageLeft -= v
    return [AGE_BANDS[i], v] as const
  })
  const breakdown = generic || minimum ? null : (
    <div data-slot="card" className={cx(CARD, 'gap-4')}>
      <CardHeader title={t('Publicul ales', 'Selected audience')} desc={t(`${n(reach)} din cei ${n(live.pool)} ${poolWord}`, `${n(reach)} of the ${n(live.pool)} ${poolWord}`)} />
      <div data-slot="card-content" className="grid gap-2 px-6">
        {sex !== 'm' && <MeterRow label={t('Femei', 'Women')} value={gate(fem)} of={reach} />}
        {sex !== 'f' && <MeterRow label={t('Bărbați', 'Men')} value={gate(reach - fem)} of={reach} />}
        <div className="my-1 border-t" />
        {ageRows.map(([label, v]) => <MeterRow key={label} label={label} value={gate(v)} of={reach} />)}
      </div>
    </div>
  )
  const side = (
    <div className="grid content-start gap-(--space-admin-gap)">
      {breakdown}
      <StatCard name={t('O primesc', 'Recipients')} value={minimum ? DASH : n(reach)} foot={minimum ? t('sub pragul minim', 'below the minimum') : who} />
      <StatCard name={t('Cost maxim', 'Maximum cost')} value={generic || minimum || !starsOk ? DASH : n(cost)} unit={generic || minimum || !starsOk ? undefined : t('stele', 'stars')}
        foot={generic ? t('oferta generică nu costă stele', 'a generic offer costs no stars') : minimum ? t('se calculează când publicul trece de prag', 'calculated once the audience is large enough') : starsOk ? t(`${n(reach)} × ${starsN}, dacă vin toți`, `${n(reach)} × ${starsN}, if everyone comes`) : t('alege numărul de stele', 'pick the number of stars')} />
      <StatCard name={t('Notificări rămase azi', 'Notifications left today')} value={String(left)} foot={t(`din ${NOTIF_LIMIT}, limita organizatorului`, `of ${NOTIF_LIMIT}, the organiser’s limit`)} />
    </div>
  )

  return (
    <AdminShell active="a2" onNav={onNav} crumb={t('Ofertă nouă', 'New offer')}
      right={d.step === 'sent' && sentOffer ? <StatusBadge dot="bg-success">{t(`Trimisă la ${hhmm(sentOffer.offer.sentAt)}`, `Sent at ${hhmm(sentOffer.offer.sentAt)}`)}</StatusBadge> : undefined}
      title={t('Ofertă nouă', 'New offer')}
      context={<>{zoneTotal < PRIVACY_MIN ? t('Terenul de padel BT · Promenadă · prea puțini oameni în zonă ca să afișăm cifra', 'BT padel court · Promenade · too few people in the zone to show the figure') : t(`Terenul de padel BT · Promenadă · ${n(zoneTotal)}${de(zoneTotal)} oameni în zonă acum`, `BT padel court · Promenade · ${n(zoneTotal)} people in the zone now`)} · <DemoCaption /></>}>
      <div className="grid grid-cols-[minmax(0,600px)_minmax(0,320px)] gap-(--space-admin-gap)">{form}{side}</div>
    </AdminShell>
  )
}
