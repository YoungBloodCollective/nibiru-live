import type { ReactNode } from 'react'
import { MAP } from './map-data'
import { useT } from './i18n'
import { cx } from './kit'

type At = keyof typeof MAP.at

export function VenueMap({ focus, span = 230, ratio, pins = [], highlight = false, dy = 0, className }: { focus?: At; span?: number; ratio?: number; pins?: { at: At; node: ReactNode }[]; highlight?: boolean; dy?: number; className?: string }) {
  const t = useT()
  const r = ratio || MAP.w / MAP.h
  let vx = 0, vy = 0, vw = MAP.w, vh = MAP.h
  if (focus) { vw = span; vh = span / r; vx = MAP.at[focus][0] - vw / 2; vy = MAP.at[focus][1] - vh / 2 + dy }
  const [hx, hy] = MAP.at.padel
  return (
    <div className={cx('relative overflow-hidden bg-background', className)} style={{ aspectRatio: r.toFixed(4) }}>
      <svg viewBox={`${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" role="img" aria-label={t('Harta festivalului', 'Festival map')}>
        <path d={MAP.venue} className="fill-card stroke-border" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <path d={MAP.grass} className="fill-sunken" />
        <path d={MAP.paved} className="fill-muted" />
        <path d={MAP.perim} className="fill-none stroke-border" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <path d={MAP.bld} className="fill-secondary/80" />
        {highlight ? (
          <>
            <circle cx={hx} cy={hy} r={vw * 0.085} className="fill-primary/15 stroke-primary" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
            <path d={MAP.padel} className="fill-primary" />
          </>
        ) : <path d={MAP.padel} className="fill-secondary/80" />}
      </svg>
      {pins.map(({ at, node }) => (
        <span key={at} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${Math.min(77, Math.max(23, ((MAP.at[at][0] - vx) / vw) * 100)).toFixed(1)}%`, top: `${(((MAP.at[at][1] - vy) / vh) * 100).toFixed(1)}%` }}>{node}</span>
      ))}
    </div>
  )
}
