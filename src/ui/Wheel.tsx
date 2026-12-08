import type { WheelSegment } from '../data/challenges'

const COLORS = ['#ff4d9d', '#8b5cf6', '#22d3ee', '#ffb86b', '#34d399', '#3b2a6e']

function arc(i: number, n: number, r: number) {
  const a0 = ((i / n) * 360 - 90) * (Math.PI / 180)
  const a1 = (((i + 1) / n) * 360 - 90) * (Math.PI / 180)
  return `M0 0 L${r * Math.cos(a0)} ${r * Math.sin(a0)} A${r} ${r} 0 0 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)} Z`
}

export function wheelRotation(index: number, n: number, turns = 5) {
  const seg = 360 / n
  const jitter = (Math.random() - 0.5) * seg * 0.5
  return turns * 360 + (360 - (index * seg + seg / 2)) + jitter
}

export function Wheel({ segments, rotation, spinning }: { segments: WheelSegment[]; rotation: number; spinning: boolean }) {
  const n = segments.length
  return (
    <div className="wheel">
      <div className="wheel-pointer" aria-hidden />
      <svg viewBox="-110 -110 220 220" className="wheel-svg" style={{ transform: `rotate(${rotation}deg)`, transition: spinning ? 'transform 3s cubic-bezier(0.17, 0.67, 0.2, 1)' : 'none' }} role="img" aria-label="Roata cu premii">
        {segments.map((s, i) => {
          const mid = ((i + 0.5) / n) * 360 - 90
          return (
            <g key={s.id}>
              <path d={arc(i, n, 104)} fill={COLORS[i % COLORS.length]} stroke="#0b0820" strokeWidth={2} />
              <text transform={`rotate(${mid}) translate(62 0) rotate(90)`} textAnchor="middle" dominantBaseline="middle" fill={i % COLORS.length === 5 ? '#fff' : '#12052a'} fontSize={11} fontWeight={800}>
                {s.label.length > 14 ? `${s.label.slice(0, 13)}…` : s.label}
              </text>
            </g>
          )
        })}
        <circle r={16} fill="#0b0820" stroke="#fff" strokeWidth={3} />
      </svg>
    </div>
  )
}
