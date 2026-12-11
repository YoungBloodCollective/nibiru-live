import type { Category } from '../data/venue'

const PATHS: Record<Category | 'locate' | 'search' | 'home' | 'compass' | 'share', string> = {
  stage: 'M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0Z M20 16a3 3 0 1 1-6 0a3 3 0 0 1 6 0Z',
  food: 'M7 3v8 M4 3v5a3 3 0 0 0 6 0V3 M7 11v10 M17 21V3c-2.5 1-4 4-4 8h4',
  bar: 'M5 4h14l-7 8z M12 12v8 M8 20h8',
  wc: '',
  medic: 'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z',
  shop: 'M6 8h12l-1 12H7z M9 8V6a3 3 0 0 1 6 0v2',
  entry: 'M14 4h5v16h-5 M3 12h11 M10 8l4 4l-4 4',
  info: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18Z M12 11v6 M12 7.5v.5',
  sponsor: 'M12 3l2.7 5.6l6.1.9l-4.4 4.3l1 6.1L12 17l-5.4 2.9l1-6.1l-4.4-4.3l6.1-.9z',
  activity: 'M12 3a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z M12 3v16 M4 11h16 M6.3 5.3l11.4 11.4 M17.7 5.3L6.3 16.7 M8 21h8',
  locate: 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8Z M12 2v4 M12 18v4 M2 12h4 M18 12h4',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13Z M15.5 15.5L21 21',
  home: 'M3 11l9-7l9 7 M5 9.5V20h5v-6h4v6h5V9.5',
  compass: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18Z M15.5 8.5l-2 5l-5 2l2-5z',
  share: 'M12 15V3 M8 7l4-4l4 4 M5 12v8h14v-8',
}

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  if (name === 'wc') return <span className="ico-text" style={{ fontSize: size * 0.58 }}>WC</span>
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  )
}
