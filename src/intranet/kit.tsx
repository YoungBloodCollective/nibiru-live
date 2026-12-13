import { haptic } from '../native'
import type { ReactNode } from 'react'
import { ArrowRight, ChevronLeft, Clock, Gift, House, MapPin, User, Users, WifiOff, X } from 'lucide-react'
import { useT } from './i18n'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
export const FOCUS = 'outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50'

export const BTN_BASE = 'inline-flex shrink-0 items-center justify-center text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0'
export const BTN_V = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  outline: 'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50',
  ghost: 'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
  destructive: 'bg-destructive text-white hover:bg-destructive/90',
}
const SVG4 = "[&_svg:not([class*='size-'])]:size-4"
const BTN_S = {
  default: `h-9 gap-2 rounded-md px-4 py-2 has-[>svg]:px-3 ${SVG4}`,
  sm: `h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5 ${SVG4}`,
  'icon-sm': `size-8 rounded-md ${SVG4}`,
  cta: "h-(--size-cta) w-full gap-0.5 rounded-lg px-6 user-btn-lg [&_svg:not([class*='size-'])]:size-[22px]",
  'cta-sm': 'h-(--size-control) w-full gap-2 rounded-lg px-6 user-btn',
  'pill-lg': 'h-(--size-control) gap-2 rounded-full px-5 user-btn-lg',
  pill: 'h-[34.5px] gap-2 rounded-full px-5 user-btn-sm',
}

type BtnProps = { v?: keyof typeof BTN_V; s?: keyof typeof BTN_S; className?: string; children: ReactNode; onClick?: () => void; disabled?: boolean; label?: string; type?: 'button' | 'submit' }
export function Btn({ v = 'default', s = 'default', className, children, onClick, disabled, label, type = 'button' }: BtnProps) {
  return <button type={type} data-slot="button" aria-label={label} disabled={disabled} onClick={onClick} className={cx(BTN_BASE, BTN_V[v], BTN_S[s], className)}>{children}</button>
}

const BADGE = 'inline-flex w-fit shrink-0 items-center justify-center overflow-hidden rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap'
export const StatusBadge = ({ dot, children }: { dot: string; children: ReactNode }) => <span data-slot="badge" className={cx(BADGE, 'gap-1.5 border-border text-foreground')}><span className={cx('size-1.5 rounded-full', dot)} />{children}</span>
export const BrandBadge = ({ children }: { children: ReactNode }) => <span data-slot="badge" className={cx(BADGE, 'gap-1.5 border-transparent bg-brand text-brand-foreground')}><span className="size-1.5 rounded-full bg-brand-foreground" />{children}</span>
export const SecondaryBadge = ({ children }: { children: ReactNode }) => <span data-slot="badge" className={cx(BADGE, 'gap-1 border-transparent bg-secondary text-secondary-foreground')}>{children}</span>
export const Tag = ({ children, icon }: { children: ReactNode; icon?: ReactNode }) => <span data-slot="badge" className="inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden border border-transparent whitespace-nowrap bg-secondary text-secondary-foreground h-[23.5px] rounded-[4px] px-2 py-0 user-caption [&>svg]:size-3">{icon}{children}</span>

export const INPUT = 'h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20'
export const LABEL = 'flex items-center gap-2 text-sm leading-none font-medium select-none'

export function AlertBox({ icon, title, text, destructive, className }: { icon: ReactNode; title: ReactNode; text?: ReactNode; destructive?: boolean; className?: string }) {
  return (
    <div role={destructive ? 'alert' : 'status'} data-slot="alert" className={cx('relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border bg-card px-4 py-3 text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current', destructive ? 'text-destructive' : 'text-card-foreground', className)}>
      {icon}
      <div className="col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight">{title}</div>
      {text && <div className={cx('col-start-2 text-sm', destructive ? 'text-destructive/90' : 'text-muted-foreground')}>{text}</div>}
    </div>
  )
}

export const Gap = ({ h }: { h: number }) => <div style={{ height: h }} />

export type UserTab = 'home' | 'crew' | 'map' | 'profile'
const TABS: [UserTab, typeof House, string, string][] = [
  ['home', House, 'Acasă', 'Home'],
  ['crew', Users, 'Gașcă', 'Crew'],
  ['map', MapPin, 'Hartă', 'Map'],
  ['profile', User, 'Profil', 'Profile'],
]
export function TabBar({ active, onTab, badge }: { active: UserTab; onTab(t: UserTab): void; badge?: Partial<Record<UserTab, number>> }) {
  const t = useT()
  return (
    <div className="absolute inset-x-0 bottom-0 z-40 border-t border-border bg-background" data-theme="dark">
      <nav aria-label={t('Principal', 'Main')} className="mx-auto flex max-w-[480px] items-start gap-1 bg-background px-(--space-gutter-feed) pt-[11px]" style={{ height: 'calc(var(--size-tabbar) + env(safe-area-inset-bottom, 0px))' }}>
        {TABS.map(([id, Icon, ro, en]) => (
          <button key={id} type="button" onClick={() => { if (id !== active) haptic(); onTab(id) }} aria-current={id === active ? 'page' : undefined} className={cx('relative flex h-[50px] min-w-0 items-center justify-center gap-2.5 rounded-full text-foreground transition-[flex-grow,background-color] duration-200 aria-[current=page]:flex-[2.4] aria-[current=page]:bg-primary aria-[current=page]:px-4 aria-[current=page]:text-primary-foreground flex-1', FOCUS)}>
            <span className="relative flex shrink-0">
              <Icon className="size-7" strokeWidth={1.9} aria-hidden />
              {!!badge?.[id] && id !== active && <span className="absolute -top-2 -right-2.5 flex size-[18px] items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">{badge[id]}</span>}
            </span>
            <span className={id === active ? 'truncate py-1 text-[17px] leading-[1.3] font-extrabold tracking-[0.02em] uppercase' : 'sr-only'}>{t(ro, en)}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

export function Phone({ children, tab = true, bottom, top = 68.5 }: { children: ReactNode; tab?: boolean; bottom?: ReactNode; top?: number }) {
  return (
    <div data-theme="dark" className="absolute inset-0 z-30 bg-background" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <div className="h-full overflow-y-auto overscroll-contain [scrollbar-width:none]">
        <div className={cx('relative mx-auto max-w-[480px] [&>header]:sticky [&>header]:top-0 [&>header]:z-20 [&>header]:-my-2.5 [&>header]:bg-background [&>header]:py-2.5', tab ? 'pb-[113px]' : 'pb-6')} style={{ paddingTop: `max(14px, calc(${top}px - env(safe-area-inset-top, 0px)))` }}>{children}</div>
      </div>
      {bottom && <div className="pointer-events-none absolute inset-0 mx-auto max-w-[480px] [&>*]:pointer-events-auto">{bottom}</div>}
    </div>
  )
}

export function CloseBtn({ onClick }: { onClick(): void }) {
  const t = useT()
  return <header className="flex justify-end px-(--space-gutter)"><button type="button" data-slot="button" onClick={onClick} aria-label={t('Închide', 'Close')} className={cx(BTN_BASE, 'border shadow-xs hover:bg-accent hover:text-accent-foreground size-[31px] rounded-full border-border bg-card dark:border-border dark:bg-card')}><X className="size-[18px]" /></button></header>
}

export function IconBtn({ icon, label, onClick }: { icon: ReactNode; label: string; onClick?: () => void }) {
  return <Btn v="outline" s="icon-sm" label={label} onClick={onClick}>{icon}</Btn>
}

export function DetailHeader({ title, right, onBack }: { title: ReactNode; right?: ReactNode; onBack(): void }) {
  const t = useT()
  return (
    <header className="flex items-center gap-[11.5px] px-(--space-gutter)">
      <button type="button" data-slot="button" onClick={onBack} aria-label={t('Înapoi', 'Back')} className={cx(BTN_BASE, BTN_V.default, 'size-[30.5px] rounded-full')}><ChevronLeft className="size-[18px]" /></button>
      <h1 className="user-page-title min-w-0 flex-1 truncate uppercase">{title}</h1>
      {right}
    </header>
  )
}

export function FieldCard({ icon, label, value, onClick }: { icon: ReactNode; label: string; value: string; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cx('flex h-[75px] w-full items-center gap-[14.5px] rounded-[18.5px] border border-border bg-card pr-4 pl-[17.5px] text-left', FOCUS)}>
      <span className="flex size-[35px] shrink-0 items-center justify-center rounded-sm border border-border bg-muted text-foreground [&>svg]:size-5">{icon}</span>
      <span className="min-w-0"><span className="user-label block uppercase text-muted-foreground">{label}</span><span className="user-field-value -mt-px block truncate">{value}</span></span>
    </button>
  )
}

export function PageButton({ children, arrow = true, onClick, disabled }: { children: ReactNode; arrow?: boolean; onClick?: () => void; disabled?: boolean }) {
  return <Btn s="cta" onClick={onClick} disabled={disabled}>{children}{arrow && <> <ArrowRight /></>}</Btn>
}

export function PageLink({ children, onClick }: { children: ReactNode; onClick(): void }) {
  return <p className="mt-[19.5px] text-center"><button type="button" onClick={onClick} className={cx('user-btn rounded-sm text-primary', FOCUS)}>{children}</button></p>
}

export function Banner({ text, action, onAction, onClose }: { text: ReactNode; action: string; onAction(): void; onClose(): void }) {
  const t = useT()
  return (
    <div className="px-(--space-gutter-feed)">
      <div role="status" className="flex min-h-[80px] items-center rounded-xl border border-primary bg-sunken py-[10.5px] pr-[9px] pl-[10px]">
        <MapPin className="size-[19px] shrink-0 fill-primary text-primary [&>circle]:fill-sunken [&>circle]:stroke-sunken" />
        <p className="user-caption ml-[9px] flex-1 text-muted-foreground">{text}</p>
        <button type="button" onClick={onAction} className={cx('user-btn-sm ml-2 inline-flex shrink-0 items-center gap-0.5 rounded-sm text-primary', FOCUS)}>{action} <ArrowRight className="size-4" /></button>
        <button type="button" onClick={onClose} aria-label={t('Închide', 'Close')} className={cx('ml-1.5 shrink-0 rounded-sm text-foreground', FOCUS)}><X className="size-4" /></button>
      </div>
    </div>
  )
}

export function Segmented({ label, options, chosen, onChoose }: { label: string; options: string[]; chosen: number; onChoose(i: number): void }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex h-(--size-control) items-center gap-1 rounded-full border border-border bg-card px-[3.5px]">
      {options.map((o, i) => <button key={o} type="button" role="radio" aria-checked={i === chosen} onClick={() => onChoose(i)} className={cx('user-nav h-[33px] min-w-[53px] rounded-full px-3.5 text-muted-foreground', FOCUS, 'aria-checked:bg-primary aria-checked:text-primary-foreground')}>{o}</button>)}
    </div>
  )
}

export interface OfferCardProps { thumb: string; tone?: string; title: string; sub: string; badge?: ReactNode; prize?: string; prizeLabel?: string; muted?: boolean; body?: string; desc?: string; button?: ReactNode }
export function OfferCard(o: OfferCardProps) {
  return (
    <article className="rounded-xl border border-border bg-card p-[14px]">
      <div className="flex items-center gap-[15px]">
        <div className={cx('flex h-[118px] w-[84.5px] shrink-0 items-end rounded-sm p-2 text-brand-foreground', o.tone || 'bg-tone-sky')}><span className="font-heading text-[15px] leading-[15px] font-black uppercase">{o.thumb}</span></div>
        <div className="min-w-0">
          {o.badge && <p className="mb-[7px]">{o.badge}</p>}
          <h3 className="user-card-title-lg">{o.title}</h3>
          <p className="user-body-sm mt-[7px] text-muted-foreground">{o.sub}</p>
        </div>
      </div>
      {o.desc && <p className={cx('user-body-card mt-[12px] text-subtle-foreground', o.prize ? 'line-clamp-2' : 'line-clamp-3')}>{o.desc}</p>}
      {o.prize ? (
        <div className="mt-[15px] flex gap-3 border-t border-border pt-[12px]">
          <Gift className={cx('mt-[2px] size-5 shrink-0', o.muted ? 'text-muted-foreground' : 'text-primary')} aria-hidden />
          <div className="min-w-0"><p className="user-label-sm uppercase text-muted-foreground">{o.prizeLabel}</p><p className={cx('user-body-card mt-[4px] line-clamp-2', o.muted ? 'text-muted-foreground' : 'text-foreground')}>{o.prize}</p></div>
        </div>
      ) : o.body ? <p className="user-body-card mt-[15px] border-t border-border pt-[12px] text-subtle-foreground">{o.body}</p> : null}
      {o.button}
    </article>
  )
}

export function CardButton({ children, onClick, disabled }: { children: ReactNode; onClick?: () => void; disabled?: boolean }) {
  return <Btn s="pill-lg" className="mt-[14px] w-full" onClick={onClick} disabled={disabled}>{children}</Btn>
}

export function NetAlert({ kind, text }: { kind: 'offline' | 'queued'; text: ReactNode }) {
  const t = useT()
  return <div className="px-(--space-gutter-feed)"><AlertBox icon={kind === 'offline' ? <WifiOff /> : <Clock />} title={kind === 'offline' ? t('Fără rețea', 'No connection') : t('Se trimite când revii', 'Sends when you’re back online')} text={text} /></div>
}

export function Switch({ id, on, label, onChange }: { id: string; on: boolean; label: string; onChange(v: boolean): void }) {
  const st = on ? 'checked' : 'unchecked'
  return (
    <button type="button" role="switch" id={id} data-slot="switch" aria-checked={on} aria-label={label} data-state={st} onClick={() => onChange(!on)} className="peer inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input dark:data-[state=unchecked]:bg-border-strong/60">
      <span data-slot="switch-thumb" data-state={st} className="pointer-events-none block size-4 rounded-full bg-background ring-0 transition-transform data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0 dark:data-[state=checked]:bg-primary-foreground dark:data-[state=unchecked]:bg-foreground" />
    </button>
  )
}

export function SettingRow({ title, help, control }: { title: ReactNode; help?: ReactNode; control: ReactNode }) {
  return <div className="flex items-center gap-3 border-t border-border py-3 first:border-t-0"><div className="min-w-0 flex-1"><p className="user-btn">{title}</p>{help && <p className="user-meta text-muted-foreground">{help}</p>}</div>{control}</div>
}

export function Sheet({ children, onClose }: { children: ReactNode; onClose(): void }) {
  return (
    <>
      <div className="absolute inset-0 z-50 bg-background/70" onClick={onClose} />
      <div role="dialog" aria-modal="true" className="absolute inset-x-0 bottom-0 z-50 rounded-t-[18.5px] border-t border-border bg-card px-(--space-gutter) pt-3 pb-9"><div className="mx-auto mb-5 h-1 w-9 rounded-full bg-border-strong/60" />{children}</div>
    </>
  )
}

export const TONES = ['tone-yellow', 'tone-sky', 'tone-violet', 'success', 'brand'] as const
export const TONE_BG: Record<string, string> = { 'tone-yellow': 'bg-tone-yellow', 'tone-sky': 'bg-tone-sky', 'tone-violet': 'bg-tone-violet', success: 'bg-success', brand: 'bg-brand' }
export const TONE_TEXT: Record<string, string> = { 'tone-yellow': 'text-tone-yellow', 'tone-sky': 'text-tone-sky', 'tone-violet': 'text-tone-violet', success: 'text-success', brand: 'text-brand' }

export function toneFor(id: string) {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return TONES[h % TONES.length]
}

export function initials(nick: string) {
  const parts = nick.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '')).toUpperCase()
}

export function PersonAvatar({ nick, tone, size = 'size-8' }: { nick: string; tone: string; size?: string }) {
  return <span data-slot="avatar" className={cx('relative flex shrink-0 overflow-hidden rounded-full select-none', size)}><span className={cx('flex size-full items-center justify-center rounded-full font-bold text-brand-foreground', TONE_BG[tone] ?? 'bg-muted', size === 'size-6' ? 'text-xs' : 'text-sm')}>{initials(nick)}</span></span>
}

export function Avatar({ text, size = 'size-8' }: { text: string; size?: string }) {
  return <span data-slot="avatar" className={cx('relative flex shrink-0 overflow-hidden rounded-full select-none', size)}><span className={cx('flex size-full items-center justify-center rounded-full bg-muted text-muted-foreground', size === 'size-16' ? 'text-xl' : 'text-sm')}>{text}</span></span>
}

export function Helmets() {
  const t = useT()
  const one = (x: number, y: number, r: number, color: string) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
      <rect x={-r * 0.62} y={r * 0.72} width={r * 1.24} height={r * 0.42} rx={r * 0.14} className={`fill-${color} stroke-background`} strokeWidth={3} />
      <circle cx={-r * 0.98} cy={r * 0.08} r={r * 0.2} className={`fill-${color} stroke-background`} strokeWidth={3} />
      <circle cx={r * 0.98} cy={r * 0.08} r={r * 0.2} className={`fill-${color} stroke-background`} strokeWidth={3} />
      <circle r={r} className={`fill-${color} stroke-background`} strokeWidth={3} />
      <rect x={-r * 0.7} y={-r * 0.46} width={r * 1.4} height={r * 1.02} rx={r * 0.46} className="fill-background" />
      <path d={`M ${-r * 0.42} ${-r * 0.2} q ${r * 0.12} ${-r * 0.14} ${r * 0.34} ${-r * 0.14}`} fill="none" className={`stroke-${color}`} strokeWidth={Math.max(2.5, r * 0.09)} strokeLinecap="round" />
    </g>
  )
  return (
    <svg viewBox="0 0 353 150" className="mx-auto block w-full max-w-[353px]" role="img" aria-label={t('Căști de astronaut în mai multe culori', 'Astronaut helmets in several colours')}>
      {one(46, 92, 30, 'tone-violet')}{one(304, 96, 28, 'success')}{one(98, 66, 36, 'tone-sky')}{one(254, 62, 34, 'tone-yellow')}{one(142, 108, 26, 'foreground')}{one(214, 110, 24, 'tone-violet')}{one(176, 62, 46, 'brand')}
    </svg>
  )
}
// fill-brand fill-tone-yellow fill-tone-sky fill-tone-violet fill-success fill-foreground stroke-brand stroke-tone-yellow stroke-tone-sky stroke-tone-violet stroke-success stroke-foreground
// bg-tone-yellow bg-tone-sky bg-tone-violet bg-success bg-brand text-tone-yellow text-tone-sky text-tone-violet text-success text-brand border-tone-sky border-tone-violet border-tone-yellow
