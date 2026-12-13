import { useState, type ReactNode } from 'react'
import { create } from 'zustand'
import { BellOff, Plus, Rocket, Sparkles, Square, Trash2 } from 'lucide-react'
import { AlertBox, Btn, BrandBadge, cx, INPUT } from '../intranet/kit'
import { tNow } from '../intranet/i18n'
import { AGE_BANDS, AROUND_M, PRIVACY_MIN, RADII, SPEND_BANDS, TIME_BANDS, type Audience, type Other, type Sex } from '../intranet/protocol'
import { NOTIF_LIMIT, useAdmin, useLive, type AdminOffer } from './store'
import { aroundStand, deleteActivation, endActivation, funnel, gate, liveActivation, reachOf, sendActivation, targetOf, untilOf, type Duration } from './engine'
import { Breakdown, whoText } from './audience'
import { Notes } from './notes'
import { AdminShell, BarChart, CARD, CardHeader, ERR, Field, FieldShell, FilterChips, HELP, hhmm, Legend, StatCard, TextArea, ToggleGroup, useFmt, type View } from './ui'

const AUD: Audience[] = ['mine', 'radius', 'all']
const SEXES: Sex[] = ['all', 'f', 'm']
const OTHER: Other[] = ['any', 'yes', 'no']
const MIN = 60_000
const STEP5 = 5 * MIN
const DASH = '—'
const ALL = (n: number) => Array.from({ length: n }, (_, i) => i)

interface Form { creating: boolean; confirm: boolean; title: string; desc: string; points: string; minutes: string; dur: number; durMin: string; durAt: string; aud: number; radius: number; sex: number; ages: number[]; spend: number[]; time: number[]; other: number }
const fresh = (): Form => ({ creating: false, confirm: false, title: tNow('Meci de padel cu BT', 'Padel match with BT'), desc: tNow('Joci un meci la terenul BT și primești puncte pe brățară.', 'Play a match at the BT court and get points on your wristband.'), points: '50', minutes: '20', dur: 0, durMin: '60', durAt: '22:00', aud: 0, radius: 200, sex: 0, ages: ALL(AGE_BANDS.length), spend: ALL(SPEND_BANDS.length), time: ALL(TIME_BANDS.length), other: 0 })
export const useForm = create<Form & { set(p: Partial<Form>): void; reset(): void }>()(set => ({ ...fresh(), set: p => set(p), reset: () => set(fresh()) }))

function todayAt(hm: string, now: number) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hm)
  if (!m) return NaN
  const d = new Date(now)
  d.setHours(Number(m[1]), Number(m[2]), 0, 0)
  return d.getTime()
}

export function A2Offer({ now, onNav }: { now: number; onNav(v: View): void }) {
  const offers = useAdmin(s => s.offers)
  const creating = useForm(s => s.creating)
  const live = liveActivation(offers, now)
  if (live) return <LiveActivation a={live} now={now} onNav={onNav} />
  if (!creating) return <Empty onNav={onNav} />
  return <CreateForm now={now} onNav={onNav} />
}

function Empty({ onNav }: { onNav(v: View): void }) {
  const { t } = useFmt()
  const closed = useAdmin(s => s.offers.length)
  return (
    <AdminShell active="a2" onNav={onNav} crumb={t('Activare', 'Activation')} title={t('Activare', 'Activation')} context={<>{t('O singură activare poate rula la un moment dat.', 'Only one activation can run at a time.')}</>}>
      <div className={cx(CARD, 'mx-auto max-w-xl items-center gap-4 border-dashed px-8 py-12 text-center')}>
        <span className="grid size-12 place-items-center rounded-full bg-brand text-brand-foreground"><Sparkles className="size-6" aria-hidden /></span>
        <div className="grid gap-1"><p className="admin-heading">{t('Nicio activare live', 'No live activation')}</p><p className="admin-body text-muted-foreground">{t('Creezi o activare, o trimiți pe telefoanele oamenilor din jur și vezi live cine vine la stand.', 'Create an activation, send it to the phones around you and watch, live, who comes to the booth.')}</p></div>
        <Btn onClick={() => useForm.getState().set({ creating: true })}><Plus /> {t('Creează activare nouă', 'Create new activation')}</Btn>
        {closed > 0 && <button type="button" onClick={() => onNav('a3')} className="admin-caption text-muted-foreground underline underline-offset-4">{t('Vezi rezultatele activărilor de azi', 'See today’s activation results')}</button>}
      </div>
    </AdminShell>
  )
}

function CreateForm({ now, onNav }: { now: number; onNav(v: View): void }) {
  const { t, n, de, lang } = useFmt()
  const d = useForm()
  const notifUsed = useAdmin(s => s.notifUsed)
  useLive(s => s.pings)
  const [busy, setBusy] = useState(false)

  const at = Math.floor(now / 5000) * 5000
  const audience = AUD[d.aud]
  const w = { audience, radius: d.radius, sex: SEXES[d.sex], ages: d.ages, spend: d.spend, time: d.time, other: OTHER[d.other] }
  const r = reachOf(targetOf(w), at)
  const reach = r.total
  const who = whoText(w, lang)

  const pointsN = Number(d.points)
  const minN = Number(d.minutes)
  const durMinN = Number(d.durMin)
  const atTs = todayAt(d.durAt, now)
  const duration: Duration = d.dur === 0 ? { kind: 'min', min: durMinN } : d.dur === 1 ? { kind: 'until', at: atTs } : { kind: 'day' }
  const pointsOk = /^\d+$/.test(d.points) && pointsN >= 10 && pointsN <= 200
  const minOk = /^\d+$/.test(d.minutes) && minN >= 1 && minN <= 60
  const durOk = d.dur === 0 ? /^\d+$/.test(d.durMin) && durMinN >= 5 && durMinN <= 720 : d.dur === 1 ? Number.isFinite(atTs) && atTs > now + 5 * MIN : true
  const cost = pointsOk ? reach * pointsN : 0
  const left = Math.max(0, NOTIF_LIMIT - notifUsed)
  const blocked = r.below || left === 0 || !pointsOk || !minOk || !durOk || !d.title.trim()

  const send = async () => {
    if (busy) return
    setBusy(true)
    try {
      const o = await sendActivation({ title: d.title, desc: d.desc, points: pointsN, minutes: minN, duration, ...w })
      if (o) d.reset()
    } finally { setBusy(false) }
  }
  const all = t('Toate', 'All')

  const about = (
    <Section n={1} title={t('Despre activare', 'About the activation')} desc={t('Ce văd oamenii în notificare și în aplicație.', 'What people see in the notification and in the app.')}>
      <Field id="ac-nume" label={t('Numele activării', 'Activation name')} value={d.title} maxLength={40} aside={`${d.title.length}/40`} onChange={v => d.set({ title: v.slice(0, 40), confirm: false })} error={!d.title.trim() ? t('Scrie numele activării.', 'Write the activation name.') : undefined} />
      <TextArea id="ac-desc" label={t('Descriere scurtă', 'Short description')} value={d.desc} maxLength={140} aside={`${d.desc.length}/140`} onChange={v => d.set({ desc: v, confirm: false })} help={t('Apare sub titlu pe telefon.', 'Shows under the title on the phone.')} />
    </Section>
  )

  const reward = (
    <Section n={2} title={t('Recompensă și durată', 'Reward and duration')} desc={t('Cât primește omul și cât stă activarea pe telefoane.', 'What people get and how long the activation stays on phones.')}>
      <div className="grid grid-cols-2 gap-4">
        <Field id="ac-puncte" label={t('Puncte', 'Points')} value={d.points} inputMode="numeric" suffix={t('puncte', 'points')} onChange={v => d.set({ points: v.replace(/\D/g, '').slice(0, 3), confirm: false })} error={!pointsOk ? t('Între 10 și 200.', 'Between 10 and 200.') : undefined} help={t('Între 10 și 200.', 'Between 10 and 200.')} />
        <Field id="ac-min" label={t('Timp minim la stand', 'Minimum time at the booth')} value={d.minutes} inputMode="numeric" suffix="min" onChange={v => d.set({ minutes: v.replace(/\D/g, '').slice(0, 2), confirm: false })} error={!minOk ? t('Între 1 și 60.', 'Between 1 and 60.') : undefined} help={t(`La cel mult ${AROUND_M} m de stand.`, `Within ${AROUND_M} m of the booth.`)} />
      </div>
      <FieldShell label={t('Cât ține activarea', 'How long it runs')} error={!durOk ? (d.dur === 0 ? t('Între 5 și 720 de minute.', 'Between 5 and 720 minutes.') : t('Alege o oră care n-a trecut încă.', 'Pick a time that hasn’t passed yet.')) : undefined} help={d.dur === 2 ? t('Până la închiderea festivalului.', 'Until the festival closes.') : t(`Se încheie la ${hhmm(untilOf(duration, now))}.`, `Ends at ${hhmm(untilOf(duration, now))}.`)}>
        <div className={cx('grid gap-4', d.dur === 2 ? 'grid-cols-1' : 'grid-cols-[minmax(0,1fr)_140px]')}>
          <ToggleGroup full label={t('Cât ține activarea', 'How long it runs')} options={[t('Minute', 'Minutes'), t('Până la ora', 'Until'), t('Toată ziua', 'All day')]} chosen={d.dur} onChoose={i => d.set({ dur: i, confirm: false })} />
          {d.dur === 0 && <div className="relative"><input aria-label={t('Durata în minute', 'Duration in minutes')} inputMode="numeric" value={d.durMin} onChange={e => d.set({ durMin: e.target.value.replace(/\D/g, '').slice(0, 3), confirm: false })} aria-invalid={!durOk || undefined} className={cx(INPUT, 'pr-12')} /><span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">min</span></div>}
          {d.dur === 1 && <input type="time" aria-label={t('Până la ora', 'Until')} value={d.durAt} onChange={e => d.set({ durAt: e.target.value, confirm: false })} aria-invalid={!durOk || undefined} className={INPUT} />}
        </div>
      </FieldShell>
    </Section>
  )

  const audienceSection = (
    <Section n={3} title={t('Publicul', 'Audience')} desc={t('Cine primește activarea pe telefon. Fără filtre, o primesc toți din zonă.', 'Who gets the activation on their phone. With no filters, everyone in the area gets it.')}>
      <Group title={t('Unde', 'Where')}>
        <FieldShell label={t('Zonă', 'Area')} help={audience === 'mine' ? t('Cei din Promenadă, zona standului.', 'People in the Promenade, the booth’s zone.') : audience === 'all' ? t('Toți cei din festival.', 'Everyone at the festival.') : undefined}>
          <ToggleGroup full label={t('Zonă', 'Area')} options={[t('Zona mea', 'My zone'), t('Rază', 'Radius'), t('Toată lumea', 'Everyone')]} chosen={d.aud} onChoose={i => d.set({ aud: i, confirm: false })} />
        </FieldShell>
        {audience === 'radius' && <FieldShell label={t('Raza față de stand', 'Distance from the booth')}><ToggleGroup full label={t('Raza', 'Radius')} options={RADII.map(m => `${m} m`)} chosen={RADII.indexOf(d.radius as (typeof RADII)[number])} onChoose={i => d.set({ radius: RADII[i], confirm: false })} /></FieldShell>}
      </Group>
      <Group title={t('Cine', 'Who')}>
        <FieldShell label={t('Sex', 'Sex')}><ToggleGroup full label={t('Sex', 'Sex')} options={[t('Toți', 'All'), t('Femei', 'Women'), t('Bărbați', 'Men')]} chosen={d.sex} onChoose={i => d.set({ sex: i, confirm: false })} /></FieldShell>
        <FieldShell label={t('Vârstă', 'Age')}><FilterChips label={t('Vârstă', 'Age')} allLabel={all} options={AGE_BANDS} chosen={d.ages} onChange={v => d.set({ ages: v, confirm: false })} /></FieldShell>
      </Group>
      <Group title={t('Ce a făcut azi', 'What they did today')}>
        <FieldShell label={t('Bani cheltuiți azi', 'Spent today')}><FilterChips label={t('Bani cheltuiți azi', 'Spent today')} allLabel={all} options={SPEND_BANDS} chosen={d.spend} onChange={v => d.set({ spend: v, confirm: false })} /></FieldShell>
        <FieldShell label={t('De cât timp e în festival', 'Time at the festival')}><FilterChips label={t('De cât timp e în festival', 'Time at the festival')} allLabel={all} options={['sub 1 h', '1–3 h', '3–6 h', 'peste 6 h'].map((x, k) => lang === 'en' ? ['under 1 h', '1–3 h', '3–6 h', 'over 6 h'][k] : x)} chosen={d.time} onChange={v => d.set({ time: v, confirm: false })} /></FieldShell>
        <FieldShell label={t('A fost azi la alte activări', 'Joined other activations today')}><ToggleGroup full label={t('A fost azi la alte activări', 'Joined other activations today')} options={[t('Oricum', 'Either'), t('Da', 'Yes'), t('Nu', 'No')]} chosen={d.other} onChoose={i => d.set({ other: i, confirm: false })} /></FieldShell>
      </Group>
    </Section>
  )

  const footer = d.confirm ? (
    <div role="group" aria-label={t('Confirmare', 'Confirmation')} className="grid gap-3 rounded-lg border bg-sunken p-3">
      <p className="admin-label">{t(`Trimiți activarea la ${n(reach)}${de(reach)} oameni?`, `Send the activation to ${n(reach)} people?`)}</p>
      <p className={HELP}>{t(`Costă cel mult ${n(cost)}${de(cost)} puncte și folosește o notificare din cele ${left} rămase azi.`, `It costs at most ${n(cost)} points and uses one of your ${left} remaining notifications today.`)}</p>
      <div className="grid grid-cols-2 gap-2"><Btn v="outline" onClick={() => d.set({ confirm: false })} disabled={busy}>{t('Înapoi', 'Back')}</Btn><Btn onClick={send} disabled={busy}>{t('Lansează acum', 'Launch now')} <Rocket /></Btn></div>
    </div>
  ) : (
    <div className="grid grid-cols-[auto_1fr] gap-2"><Btn v="outline" onClick={d.reset}>{t('Renunță', 'Cancel')}</Btn><Btn onClick={() => d.set({ confirm: true })} disabled={blocked}>{t('Lansează activarea', 'Launch activation')} <Rocket /></Btn></div>
  )

  const side = (
    <div data-slot="card" className={cx(CARD, 'sticky top-(--space-admin-pad) gap-5 py-5')}>
      <CardHeader title={t('Publicul ales', 'Selected audience')} desc={who} />
      <div data-slot="card-content" className="grid gap-5 px-6">
        <div className="grid gap-1 rounded-lg border bg-sunken px-4 py-3">
          <p className={HELP}>{t('O primesc acum', 'Reaches now')}</p>
          {r.below ? <p className="admin-label text-destructive">{t('Prea puțini oameni', 'Too few people')}</p> : <p className="flex items-baseline gap-2"><span className="admin-kpi tabular-nums" data-testid="reach">{n(reach)}</span><span className={HELP}>{t(`din ${n(r.pool)} în zonă`, `of ${n(r.pool)} in the area`)}</span></p>}
        </div>
        {r.below ? <p className={ERR}>{t('Publicul e sub pragul minim. Lărgește zona sau filtrele.', 'This audience is below the minimum. Widen the area or the filters.')}</p> : <Breakdown people={r.people} show={['sex', 'age', 'spend']} />}
        <dl className="grid grid-cols-2 gap-4 border-t pt-4">
          <div className="grid gap-1"><dt className={HELP}>{t('Cost maxim', 'Maximum cost')}</dt><dd className="admin-heading tabular-nums">{r.below || !pointsOk ? DASH : t(`${n(cost)} puncte`, `${n(cost)} points`)}</dd></div>
          <div className="grid gap-1"><dt className={HELP}>{t('Notificări rămase azi', 'Notifications left today')}</dt><dd className="admin-heading tabular-nums">{left} {t(`din ${NOTIF_LIMIT}`, `of ${NOTIF_LIMIT}`)}</dd></div>
        </dl>
        {left === 0 && <AlertBox icon={<BellOff />} destructive title={t('Limită de notificări atinsă', 'Notification limit reached')} text={t('Poți trimite din nou mâine.', 'You can send again tomorrow.')} />}
        {footer}
      </div>
    </div>
  )

  return (
    <AdminShell active="a2" onNav={onNav} crumb={t('Activare nouă', 'New activation')} title={t('Activare nouă', 'New activation')} context={<>{t('Standul BT · Promenadă · o singură activare poate rula la un moment dat', 'BT booth · Promenade · only one activation can run at a time')}</>}>
      <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-(--space-admin-gap)">
        <div data-slot="card" className={cx(CARD, 'gap-0 py-0')}>{about}{reward}{audienceSection}</div>
        {side}
      </div>
    </AdminShell>
  )
}

function Section({ n, title, desc, children }: { n: number; title: string; desc: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`sec-${n}`} className="grid grid-cols-[200px_minmax(0,1fr)] gap-8 border-t px-6 py-6 first:border-t-0">
      <div className="grid content-start gap-1.5">
        <span className="admin-caption grid size-6 place-items-center rounded-full bg-muted font-semibold tabular-nums">{n}</span>
        <h2 id={`sec-${n}`} className="admin-heading">{title}</h2>
        <p className={HELP}>{desc}</p>
      </div>
      <div className="grid content-start gap-5">{children}</div>
    </section>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-4 border-t pt-4 first:border-t-0 first:pt-0">
      <legend className="admin-caption float-left mb-0 font-semibold tracking-wide text-muted-foreground uppercase">{title}</legend>
      {children}
    </fieldset>
  )
}

function LiveActivation({ a, now, onNav }: { a: AdminOffer; now: number; onNav(v: View): void }) {
  const { t, n, de, lang } = useFmt()
  useLive(s => s.pings)
  const [ask, setAsk] = useState<'end' | 'delete' | null>(null)
  const o = a.offer
  const at = Math.floor(now / 5000) * 5000
  const f = funnel(a, now)
  const nearPeople = aroundStand(at)
  const near = nearPeople.length
  const val = (x: number) => { const g = gate(x); return g == null ? DASH : n(g) }
  const left = o.until > 0 ? Math.max(0, Math.ceil((o.until - now) / MIN)) : null

  const b0 = Math.floor(o.sentAt / STEP5) * STEP5
  const nb = Math.min(24, Math.max(8, Math.ceil((now - b0) / STEP5) + 1))
  const first = Math.max(0, Math.ceil((now - b0) / STEP5) - nb + 1)
  const slots = Array.from({ length: nb }, (_, k) => b0 + (first + k) * STEP5)
  const values = slots.map(s => (s > now ? null : aroundStand(Math.min(now, s + STEP5)).length))
  const came = slots.map(s => a.real.visitAt.filter(x => x < s + STEP5).length)
  const peak = Math.max(4, ...values.map(v => v ?? 0), ...came)
  const hl = slots.findIndex(s => now >= s && now < s + STEP5)

  const tools = ask ? (
    <div role="group" aria-label={t('Confirmare', 'Confirmation')} className="flex items-center gap-3 rounded-lg border bg-card px-4 py-2">
      <p className="admin-label">{ask === 'end' ? t('Închei activarea acum? Trece în Rezultate.', 'End the activation now? It moves to Results.') : t('Ștergi activarea? Dispare de pe telefoane și din Rezultate.', 'Delete the activation? It disappears from phones and from Results.')}</p>
      <Btn s="sm" v="outline" onClick={() => setAsk(null)}>{t('Nu', 'No')}</Btn>
      <Btn s="sm" v={ask === 'delete' ? 'destructive' : 'default'} onClick={() => { const id = o.id; const kind = ask; setAsk(null); void (kind === 'end' ? endActivation(id) : deleteActivation(id)) }}>{ask === 'end' ? t('Da, închei', 'Yes, end it') : t('Da, șterg', 'Yes, delete')}</Btn>
    </div>
  ) : (
    <div className="flex gap-2"><Btn s="sm" v="outline" onClick={() => setAsk('end')}><Square /> {t('Închei acum', 'End now')}</Btn><Btn s="sm" v="outline" onClick={() => setAsk('delete')} className="text-destructive"><Trash2 /> {t('Șterge activarea', 'Delete activation')}</Btn></div>
  )

  const reward = t(`${o.stars}${de(o.stars)} puncte pentru ${o.minutes}${de(o.minutes)} minute la cel mult ${AROUND_M} m`, `${o.stars} points for ${o.minutes} minutes within ${AROUND_M} m`)
  const summary = (
    <div data-slot="card" className={cx(CARD, 'gap-3 py-5')}>
      <CardHeader title={o.title} desc={o.desc} action={<BrandBadge>Live</BrandBadge>} />
      <div data-slot="card-content" className="grid gap-1 px-6">
        <p className="admin-caption text-muted-foreground">{t('Public', 'Audience')}: <span className="text-foreground">{whoText(o, lang)}</span></p>
        <p className="admin-caption text-muted-foreground">{t('Recompensă', 'Reward')}: <span className="text-foreground">{reward}</span></p>
        <p className="admin-caption text-muted-foreground">{t('Durată', 'Duration')}: <span className="text-foreground">{t(`pornită la ${hhmm(o.sentAt)}`, `started at ${hhmm(o.sentAt)}`)}{left == null ? t(', toată ziua', ', all day') : t(`, se încheie la ${hhmm(o.until)} (mai ține ${left} min)`, `, ends at ${hhmm(o.until)} (${left} min left)`)}</span></p>
      </div>
    </div>
  )

  const kpis = (
    <div className="grid grid-cols-4 gap-(--space-admin-gap)">
      <StatCard name={t(`În jurul activării (${AROUND_M} m)`, `Around the activation (${AROUND_M} m)`)} value={near && near < PRIVACY_MIN ? DASH : n(near)} foot={t('acum, după GPS', 'now, from GPS')} />
      <StatCard name={t('Au primit notificarea', 'Got the notification')} value={val(f.received)} foot={t(`${n(a.reach)} în public la lansare`, `${n(a.reach)} in the audience at launch`)} />
      <StatCard name={t('Au venit', 'Came')} value={val(f.came)} foot={t(`au stat ${o.minutes}${de(o.minutes)} minute la stand`, `stayed ${o.minutes} minutes at the booth`)} />
      <StatCard name={t('Puncte acordate', 'Points given')} value={gate(f.came) == null ? DASH : n(f.spent)} foot={t(`${o.stars}${de(o.stars)} puncte de vizită`, `${o.stars} points per visit`)} />
    </div>
  )

  const chart = (
    <div data-slot="card" className={cx(CARD, 'gap-4')}>
      <CardHeader title={t('Cum performează', 'How it performs')} desc={t(`Din 5 în 5 minute, de la lansare: oameni în jur de ${AROUND_M} m și câți au venit`, `Every 5 minutes since launch: people within ${AROUND_M} m and how many came`)} />
      <div data-slot="card-content" className="grid gap-3 px-6">
        <Legend items={[['bar', t(`În jur de ${AROUND_M} m`, `Within ${AROUND_M} m`)], ['hl', t('Acum', 'Now')], ['line', t('Au venit, cumulat', 'Came, cumulative')]]} />
        <BarChart values={values} compare={came} labels={slots.map((s, k) => (k % 2 ? '' : hhmm(s)))} highlight={hl} h={124} max={Math.ceil((peak * 1.2) / 4) * 4} aria={t('Oameni în jurul activării și vizite, din 5 în 5 minute.', 'People around the activation and visits, every 5 minutes.')} />
      </div>
    </div>
  )

  const whoCard = (
    <div data-slot="card" className={cx(CARD, 'gap-3 py-4')}>
      <CardHeader title={t('Cine e în jur acum', 'Who is around now')} desc={t(`La cel mult ${AROUND_M} m de stand`, `Within ${AROUND_M} m of the booth`)} />
      <div data-slot="card-content" className="px-6">{near === 0 ? <p className="text-sm text-muted-foreground">{t('Încă nimeni în jur.', 'No one around yet.')}</p> : near < PRIVACY_MIN ? <p className="text-sm text-muted-foreground">{t('Sub pragul de afișare.', 'Below the display threshold.')}</p> : <Breakdown people={nearPeople} show={['sex', 'age']} />}</div>
    </div>
  )

  return (
    <AdminShell active="a2" onNav={onNav} crumb={t('Activare', 'Activation')} right={<BrandBadge>Live</BrandBadge>} title={t('Activare live', 'Live activation')} tools={tools}
      context={<>{t('Standul BT · Promenadă · o singură activare poate rula la un moment dat', 'BT booth · Promenade · only one activation can run at a time')}</>}>
      <div className="grid gap-(--space-admin-gap)">
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-(--space-admin-gap)">{summary}<Notes a={a} compact /></div>
        {kpis}
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-(--space-admin-gap)">{chart}{whoCard}</div>
      </div>
    </AdminShell>
  )
}
