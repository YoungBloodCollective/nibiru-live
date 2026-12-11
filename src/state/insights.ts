export const ACTIONS = ['reminder_set', 'challenge_start', 'order_created', 'activity_join']
export const COMPLETES = ['challenge_complete', 'order_created', 'activity_complete']

export function funnel(ins: Record<string, number>) {
  const n = (k: string) => ins[k] ?? 0
  const sum = (ks: string[]) => ks.reduce((a, k) => a + n(k), 0)
  return [
    { label: 'Hartă deschisă', v: n('map_open') },
    { label: 'Card deschis', v: n('poi_open') },
    { label: 'Acțiune', v: sum(ACTIONS) },
    { label: 'Finalizat', v: sum(COMPLETES) },
  ]
}

export const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '–')
