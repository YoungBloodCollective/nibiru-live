import type { ReactNode } from 'react'
import { ChartColumn, Check, ChevronRight, Radio, Ticket, TrendingDown, TrendingUp } from 'lucide-react'
import { Avatar, cx, INPUT, LABEL } from '../intranet/kit'
import { useLang, useT, num, type Lang } from '../intranet/i18n'

export const CARD = 'flex flex-col rounded-xl border bg-card py-6 text-card-foreground shadow-sm'
export const CARD_HEADER = '@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto]'
const BADGE = 'inline-flex w-fit shrink-0 items-center justify-center overflow-hidden rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap'

export function useFmt() {
  const lang = useLang(s => s.lang)
  const t = useT()
  return { t, lang, n: (x: number) => num(x, lang), de: (x: number) => deWord(x, lang) }
}

export function deWord(x: number, lang: Lang) {
  if (lang === 'en') return ''
  const r = Math.abs(x) % 100
  return Math.abs(x) >= 20 && (r === 0 || r >= 20) ? ' de' : ''
}

export function hhmm(ts: number) {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function CardHeader({ title, desc, action }: { title: ReactNode; desc?: ReactNode; action?: ReactNode }) {
  return (
    <div data-slot="card-header" className={CARD_HEADER}>
      <div data-slot="card-title" className="leading-none font-semibold">{title}</div>
      {desc && <div data-slot="card-description" className="text-sm text-muted-foreground">{desc}</div>}
      {action && <div data-slot="card-action" className="col-start-2 row-span-2 row-start-1 self-start justify-self-end">{action}</div>}
    </div>
  )
}

export function Trend({ text, up = true }: { text: string; up?: boolean }) {
  return <span data-slot="badge" className={cx(BADGE, 'gap-1 border-border text-foreground [&>svg]:size-3')}>{up ? <TrendingUp /> : <TrendingDown />}{text}</span>
}

export function StatCard({ name, value, unit, trend, foot }: { name: ReactNode; value: ReactNode; unit?: ReactNode; trend?: ReactNode; foot: ReactNode }) {
  return (
    <div data-slot="card" className={cx(CARD, 'gap-4')}>
      <div data-slot="card-header" className={CARD_HEADER}>
        <div data-slot="card-description" className="text-sm text-muted-foreground">{name}</div>
        <div data-slot="card-title" className="admin-kpi tabular-nums">{value}{unit && <span className="admin-label ml-1 text-muted-foreground">{unit}</span>}</div>
        {trend && <div data-slot="card-action" className="col-start-2 row-span-2 row-start-1 self-start justify-self-end">{trend}</div>}
      </div>
      <div data-slot="card-footer" className="flex items-center px-6"><p className="admin-caption text-muted-foreground">{foot}</p></div>
    </div>
  )
}

export type View = 'a1' | 'a2' | 'a3'
const NAV: [View, typeof Radio, string, string][] = [
  ['a1', Radio, 'Live Dashboard', 'Live Dashboard'],
  ['a2', Ticket, 'Activare', 'Activation'],
  ['a3', ChartColumn, 'Rezultate', 'Results'],
]

export function AdminShell({ active, onNav, crumb, right, title, context, tools, children }: { active: View; onNav(v: View): void; crumb: ReactNode; right?: ReactNode; title: ReactNode; context: ReactNode; tools?: ReactNode; children: ReactNode }) {
  const t = useT()
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="flex w-(--size-sidebar) shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
        <div className="flex h-(--size-topbar) items-center gap-2 border-b border-sidebar-border px-5"><span className="admin-heading">Orbita Nibiru</span></div>
        <nav aria-label={t('Panou', 'Dashboard')} className="grid gap-1 px-3 py-4">
          {NAV.map(([id, Icon, ro, en]) => (
            <a key={id} href={`#${id}`} onClick={e => { e.preventDefault(); onNav(id) }} aria-current={id === active ? 'page' : undefined} className="admin-label flex h-9 items-center gap-2.5 rounded-md px-3 text-sidebar-foreground outline-none hover:bg-sidebar-accent focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/50 aria-[current=page]:bg-sidebar-primary aria-[current=page]:text-sidebar-primary-foreground"><Icon className="size-4" aria-hidden />{t(ro, en)}</a>
          ))}
        </nav>
        <div className="mt-auto flex items-center gap-3 border-t border-sidebar-border px-5 py-4"><Avatar text="AP" /><div><p className="admin-label">Ana Pop</p><p className="admin-caption text-muted-foreground">{t('Brand manager, BT', 'Brand manager, BT')}</p></div></div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-(--size-topbar) shrink-0 items-center justify-between border-b bg-background px-(--space-admin-pad)">
          <nav aria-label={t('Ești aici', 'You are here')} className="admin-body flex items-center gap-2 text-muted-foreground">BT <ChevronRight className="size-4" aria-hidden /> <span className="admin-label text-foreground">{crumb}</span></nav>
          <div className="flex items-center gap-3">{right}</div>
        </header>
        <main className="flex-1 bg-sunken p-(--space-admin-pad)">
          <div className="mb-(--space-admin-gap) flex flex-wrap items-end justify-between gap-4"><div><h1 className="admin-title">{title}</h1><p className="admin-body text-muted-foreground">{context}</p></div>{tools}</div>
          {children}
        </main>
      </div>
    </div>
  )
}

export function FunnelRow({ name, def, width, value, pct, last, extra }: { name: ReactNode; def: ReactNode; width: number; value: ReactNode; pct: ReactNode; last?: boolean; extra?: ReactNode }) {
  return (
    <div className="grid grid-cols-[236px_1fr_128px] items-center gap-4">
      <div><p className="admin-label flex items-center gap-2">{name}{extra}</p><p className="admin-caption text-muted-foreground">{def}</p></div>
      <div className="h-7 rounded-sm bg-muted">{width > 0 && <div className={cx('h-full rounded-sm', last ? 'bg-brand outline outline-1 -outline-offset-1 outline-foreground' : 'bg-primary')} style={{ width: `${Math.min(100, width)}%` }} />}</div>
      <div className="text-right"><p className="admin-heading tabular-nums">{value}</p><span className="admin-caption inline-flex items-center gap-1 whitespace-nowrap text-muted-foreground">{pct}</span></div>
    </div>
  )
}

export function BarChart({ values, labels, highlight, compare, max, aria, h = 220 }: { values: (number | null)[]; labels: string[]; highlight: number; compare?: number[]; max: number; aria: string; h?: number }) {
  const W = 560, H = h, L = 34, R = 552, B = h - 16, T = 14
  const step = (R - L) / values.length
  const bw = step * 0.56
  const y = (v: number) => B - ((B - T) * v) / max
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={aria}>
      {[0, 0.25, 0.5, 0.75, 1].map(k => {
        const yy = +y(max * k).toFixed(1)
        return (
          <g key={k}>
            <line x1={L} x2={R} y1={yy} y2={yy} className="stroke-border" strokeWidth={1} />
            <text x={L - 8} y={+(yy + 4).toFixed(1)} textAnchor="end" className="fill-muted-foreground" style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{Math.round(max * k)}</text>
          </g>
        )
      })}
      {values.map((v, i) => {
        if (v == null) return null
        const x = +(L + i * step + (step - bw) / 2).toFixed(1)
        const hl = i === highlight
        return (
          <g key={i}>
            <rect x={x} y={+y(v).toFixed(1)} width={+bw.toFixed(1)} height={+(B - y(v)).toFixed(1)} rx={2} className={hl ? 'fill-chart-3 stroke-foreground' : 'fill-chart-1'} strokeWidth={hl ? 1 : undefined} />
            {hl && <text x={+(x + bw / 2).toFixed(1)} y={+(y(v) - 6).toFixed(1)} textAnchor="middle" className="fill-foreground" style={{ fontSize: 12, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{v}</text>}
          </g>
        )
      })}
      {compare && <polyline fill="none" className="stroke-chart-2" strokeWidth={1.5} strokeDasharray="4 4" points={compare.map((v, i) => `${(L + i * step + step / 2).toFixed(1)},${y(v).toFixed(1)}`).join(' ')} />}
      {labels.map((l, i) => l ? <text key={i} x={+(L + i * step + step / 2).toFixed(1)} y={H - 1} textAnchor="middle" className="fill-muted-foreground" style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{l}</text> : null)}
    </svg>
  )
}

export function Legend({ items }: { items: ['bar' | 'hl' | 'line', string][] }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {items.map(([kind, word]) => (
        <span key={word} className="admin-caption inline-flex items-center gap-1.5 text-muted-foreground">
          {kind === 'bar' ? <span className="size-2.5 rounded-[2px] bg-chart-1" /> : kind === 'hl' ? <span className="size-2.5 rounded-[2px] bg-chart-3 outline outline-1 -outline-offset-1 outline-foreground" /> : <span className="w-4 border-t-[1.5px] border-dashed border-chart-2" />}
          {word}
        </span>
      ))}
    </div>
  )
}

const SEG = 'inline-flex h-7 min-w-0 items-center justify-center rounded-[5px] px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-[color,background-color,box-shadow] outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm'

export function ToggleGroup({ label, options, chosen, disabled, full, onChoose }: { label: string; options: string[]; chosen: number; disabled?: boolean; full?: boolean; onChoose(i: number): void }) {
  return (
    <div role="radiogroup" aria-label={label} data-slot="toggle-group" className={cx('items-center gap-0.5 rounded-md bg-muted p-[3px]', full ? 'grid auto-cols-fr grid-flow-col' : 'inline-flex w-fit')}>
      {options.map((o, i) => <button key={o} type="button" role="radio" data-state={i === chosen ? 'on' : 'off'} aria-checked={i === chosen} disabled={disabled} onClick={() => onChoose(i)} className={SEG}>{o}</button>)}
    </div>
  )
}

const CHIP = 'inline-flex h-8 items-center gap-1.5 rounded-full border border-input bg-background px-3 text-sm font-medium whitespace-nowrap text-foreground transition-colors outline-none data-[state=off]:hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[state=on]:border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background [&>svg]:size-3.5'

export function FilterChips({ label, options, chosen, allLabel, disabled, onChange }: { label: string; options: readonly string[]; chosen: number[]; allLabel: string; disabled?: boolean; onChange(v: number[]): void }) {
  const all = options.map((_, i) => i)
  const isAll = chosen.length === 0 || chosen.length === options.length
  const pick = (i: number) => {
    if (isAll) return onChange([i])
    const next = chosen.includes(i) ? chosen.filter(x => x !== i) : [...chosen, i].sort((a, b) => a - b)
    onChange(next.length === 0 || next.length === options.length ? all : next)
  }
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      <button type="button" data-state={isAll ? 'on' : 'off'} aria-pressed={isAll} disabled={disabled} onClick={() => onChange(all)} className={CHIP}>{isAll && <Check aria-hidden />}{allLabel}</button>
      {options.map((o, i) => { const on = !isAll && chosen.includes(i); return <button key={o} type="button" data-state={on ? 'on' : 'off'} aria-pressed={on} disabled={disabled} onClick={() => pick(i)} className={CHIP}>{on && <Check aria-hidden />}{o}</button> })}
    </div>
  )
}

export const HELP = 'admin-caption text-muted-foreground'
export const ERR = 'admin-caption text-destructive'

export function FieldShell({ id, label, aside, help, error, children }: { id?: string; label: ReactNode; aside?: ReactNode; help?: ReactNode; error?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-3">{id ? <label data-slot="label" htmlFor={id} className={LABEL}>{label}</label> : <p data-slot="label" className={LABEL}>{label}</p>}{aside && <span className={cx(HELP, 'tabular-nums')}>{aside}</span>}</div>
      {children}
      {error ? <p className={ERR}>{error}</p> : help ? <p className={HELP}>{help}</p> : null}
    </div>
  )
}

export function Field({ id, label, value, help, error, disabled, maxLength, inputMode, suffix, aside, type = 'text', onChange }: { id: string; label: string; value: string; help?: ReactNode; error?: ReactNode; disabled?: boolean; maxLength?: number; inputMode?: 'numeric'; suffix?: string; aside?: ReactNode; type?: 'text' | 'time'; onChange(v: string): void }) {
  return (
    <FieldShell id={id} label={label} aside={aside} help={help} error={error}>
      <div className="relative">
        <input data-slot="input" id={id} type={type} value={value} maxLength={maxLength} inputMode={inputMode} aria-invalid={error ? true : undefined} disabled={disabled} onChange={e => onChange(e.target.value)} className={cx(INPUT, suffix && 'pr-16')} />
        {suffix && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">{suffix}</span>}
      </div>
    </FieldShell>
  )
}

export function MeterRow({ label, value, of }: { label: string; value: number | null; of: number }) {
  return (
    <div className="grid grid-cols-[84px_1fr_32px] items-center gap-3">
      <span className="admin-caption text-muted-foreground">{label}</span>
      <span className="h-2 rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${value == null || !of ? 0 : Math.round((value / of) * 100)}%` }} /></span>
      <span className="admin-caption text-right tabular-nums">{value ?? '—'}</span>
    </div>
  )
}

export function Slider({ id, label, value, steps, unit, onChange }: { id: string; label: string; value: number; steps: readonly number[]; unit: string; onChange(v: number): void }) {
  const i = Math.max(0, steps.indexOf(value))
  return (
    <div className="flex items-center gap-3">
      <input id={id} type="range" aria-label={label} aria-valuetext={`${value} ${unit}`} min={0} max={steps.length - 1} step={1} value={i} onChange={e => onChange(steps[Number(e.target.value)])} className="h-2 w-44 cursor-pointer accent-(--color-primary)" />
      <span className="admin-label w-16 tabular-nums">{value} {unit}</span>
    </div>
  )
}

export function TextArea({ id, label, value, help, error, maxLength, disabled, aside, rows = 2, onChange }: { id: string; label: string; value: string; help?: ReactNode; error?: ReactNode; maxLength: number; disabled?: boolean; aside?: ReactNode; rows?: number; onChange(v: string): void }) {
  return (
    <FieldShell id={id} label={label} aside={aside} help={help} error={error}>
      <textarea id={id} value={value} rows={rows} aria-invalid={error ? true : undefined} maxLength={maxLength} disabled={disabled} onChange={e => onChange(e.target.value)} className={cx(INPUT, 'h-auto min-h-16 resize-none py-2')} />
    </FieldShell>
  )
}

export function Split({ items, aria, of }: { items: { label: string; value: number | null; tone: string }[]; aria: string; of?: number }) {
  const total = of ?? items.reduce((s, x) => s + (x.value ?? 0), 0)
  return (
    <div className="grid gap-3">
      <div className="flex h-3 overflow-hidden rounded-full bg-muted" role="img" aria-label={aria}>{total > 0 && items.map(x => x.value ? <span key={x.label} className={x.tone} style={{ width: `${(x.value / total) * 100}%` }} /> : null)}</div>
      <dl className="grid grid-cols-[10px_1fr_48px_40px] items-center gap-x-2 gap-y-1.5">
        {items.map(x => (
          <div key={x.label} className="contents">
            <span className={cx('size-2.5 rounded-[2px]', x.tone)} aria-hidden />
            <dt className="admin-caption">{x.label}</dt>
            <dd className="admin-label text-right tabular-nums">{x.value == null ? '—' : total ? `${Math.round((x.value / total) * 100)}%` : '0%'}</dd>
            <dd className="admin-caption text-right text-muted-foreground tabular-nums">{x.value == null ? '' : x.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export const PAIR_GRID = 'grid grid-cols-[48px_1fr_56px_56px] items-center gap-x-2'

export function PairRow({ label, f, m, of }: { label: string; f: number | null; m: number | null; of: number }) {
  const w = (v: number | null) => `${v == null || !of ? 0 : Math.round((v / of) * 100)}%`
  return (
    <div className={PAIR_GRID}>
      <span className="admin-caption text-muted-foreground">{label}</span>
      <span className="grid gap-1"><span className="h-2 rounded-full bg-muted"><span className="block h-full rounded-full bg-chart-3" style={{ width: w(f) }} /></span><span className="h-2 rounded-full bg-muted"><span className="block h-full rounded-full bg-chart-1" style={{ width: w(m) }} /></span></span>
      <span className="admin-caption text-right tabular-nums">{f ?? '—'}</span>
      <span className="admin-caption text-right tabular-nums">{m ?? '—'}</span>
    </div>
  )
}
