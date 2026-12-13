import { AGE_BANDS, SPEND_BANDS, TIME_BANDS, type Audience, type Other, type Sex } from '../intranet/protocol'
import type { Lang } from '../intranet/i18n'
import { ZONE_BY_ID, type ZoneId } from '../intranet/zones'
import { gate } from './engine'
import { MeterRow, PAIR_GRID, PairRow, Split, useFmt } from './ui'

const LOW = [14, 18, 25, 35, 45]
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

export interface Who { audience: Audience; zone?: ZoneId; radius?: number; sex: Sex; ages: number[]; spend?: number[]; time?: number[]; other?: Other }

export function whoText(w: Who, lang: Lang) {
  const en = lang === 'en'
  const parts = [w.audience === 'mine' ? (w.zone ? (en ? `people in ${ZONE_BY_ID[w.zone].en}` : `cei din ${ZONE_BY_ID[w.zone].ro}`) : en ? 'people in my zone' : 'cei din zona mea') : w.audience === 'radius' ? (en ? `people within ${w.radius} m` : `cei pe o rază de ${w.radius} m`) : en ? 'everyone at the festival' : 'toți cei din festival']
  if (w.sex !== 'all') parts.push(w.sex === 'f' ? (en ? 'women' : 'femei') : en ? 'men' : 'bărbați')
  const at = ageText(w.ages, lang)
  if (at) parts.push(at)
  if (w.spend?.length && w.spend.length < SPEND_BANDS.length) parts.push(en ? `spent ${w.spend.map(i => SPEND_BANDS[i]).join(', ')} today` : `au cheltuit azi ${w.spend.map(i => SPEND_BANDS[i]).join(', ')}`)
  if (w.time?.length && w.time.length < TIME_BANDS.length) parts.push(en ? `at the festival for ${w.time.map(i => TIME_BANDS[i][1]).join(', ')}` : `în festival de ${w.time.map(i => TIME_BANDS[i][0]).join(', ')}`)
  if (w.other === 'yes') parts.push(en ? 'joined other activations today' : 'au fost azi la alte activări')
  if (w.other === 'no') parts.push(en ? 'no other activations today' : 'n-au fost azi la alte activări')
  return parts.join(', ')
}

export interface Person { sx?: 'f' | 'm'; ab?: number; sb?: number; tb?: number }

export function Breakdown({ people, show = ['sex', 'age', 'spend', 'time'] }: { people: Person[]; show?: ('sex' | 'age' | 'spend' | 'time')[] }) {
  const { t } = useFmt()
  const total = people.length
  const count = (f: (p: Person) => boolean) => gate(people.filter(f).length)
  const fem = count(p => p.sx === 'f')
  const male = count(p => p.sx === 'm')
  return (
    <div className="grid gap-3">
      {show.includes('sex') && <Split of={total} aria={t('Femei și bărbați', 'Women and men')} items={[{ label: t('Femei', 'Women'), value: fem, tone: 'bg-chart-3' }, { label: t('Bărbați', 'Men'), value: male, tone: 'bg-chart-1' }]} />}
      {show.includes('age') && (
        <div className="grid gap-2">
          <p className={`${PAIR_GRID} admin-caption text-muted-foreground`}><span>{t('Vârstă', 'Age')}</span><span /><span className="flex items-center justify-end gap-1"><span className="size-2 rounded-[2px] bg-chart-3" aria-hidden />{t('femei', 'women')}</span><span className="flex items-center justify-end gap-1"><span className="size-2 rounded-[2px] bg-chart-1" aria-hidden />{t('bărbați', 'men')}</span></p>
          {AGE_BANDS.map((b, i) => <PairRow key={b} label={b} f={count(p => p.ab === i && p.sx === 'f')} m={count(p => p.ab === i && p.sx === 'm')} of={Math.max(1, ...AGE_BANDS.map((_, k) => people.filter(p => p.ab === k).length))} />)}
        </div>
      )}
      {show.includes('spend') && (
        <div className="grid gap-2">
          <p className="admin-caption text-muted-foreground">{t('Bani cheltuiți azi', 'Spent today')}</p>
          {SPEND_BANDS.map((b, i) => <MeterRow key={b} label={b} value={count(p => p.sb === i)} of={total} />)}
        </div>
      )}
      {show.includes('time') && (
        <div className="grid gap-2">
          <p className="admin-caption text-muted-foreground">{t('De cât timp e în festival', 'Time at the festival')}</p>
          {TIME_BANDS.map((b, i) => <MeterRow key={b[0]} label={t(b[0], b[1])} value={count(p => p.tb === i)} of={total} />)}
        </div>
      )}
    </div>
  )
}
