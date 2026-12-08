import { CHALLENGES } from '../data/challenges'
import { fmtTime, LINEUP, type festivalNow } from '../data/lineup'
import { POI_BY_ID, POIS, STAGE_IDS, type Category } from '../data/venue'
import type { CrowdInfo } from './crowd'
import type { Reward, Stamp } from './store'

export interface Suggestion {
  id: string
  kind: 'live' | 'soon' | 'queue' | 'challenge'
  label: string
  text: string
  poiId: string
  cat: Category
  rank: number
}

export function suggestions(now: ReturnType<typeof festivalNow>, crowd: Map<string, CrowdInfo>, rewards: Reward[], stamps: Stamp[], filters: Category[], max = 3): Suggestion[] {
  const out: Suggestion[] = []
  for (const id of STAGE_IDS) {
    const sets = LINEUP.filter(s => s.stageId === id && s.day === now.day).sort((a, b) => a.start - b.start)
    const live = sets.find(s => s.start <= now.minutes && now.minutes < s.end)
    const next = sets.find(s => s.start > now.minutes)
    const name = POI_BY_ID[id]?.name ?? id
    if (live) out.push({ id: `live-${live.id}`, kind: 'live', label: 'Acum', text: `${name}: ${live.artist} până la ${fmtTime(live.end)}`, poiId: id, cat: 'stage', rank: 0 + STAGE_IDS.indexOf(id) * 0.01 })
    if (next && next.start - now.minutes <= 30) out.push({ id: `soon-${next.id}`, kind: 'soon', label: `în ${next.start - now.minutes} min`, text: `${name}: ${next.artist} începe la ${fmtTime(next.start)}`, poiId: id, cat: 'stage', rank: 1 + (next.start - now.minutes) / 100 })
  }
  const food = POIS.filter(p => p.cat === 'food').map(p => ({ p, c: crowd.get(p.id) })).filter(x => x.c?.wait != null)
  const worst = food.sort((a, b) => b.c!.wait! - a.c!.wait!)[0]
  if (worst && worst.c!.wait! >= 8) out.push({ id: `queue-${worst.p.id}`, kind: 'queue', label: 'Coadă', text: `${worst.p.name}: ${worst.c!.wait} min coadă`, poiId: worst.p.id, cat: 'food', rank: 2 })
  for (const c of CHALLENGES) {
    if (rewards.some(r => r.challengeId === c.id && r.win)) continue
    const have = stamps.filter(s => s.challengeId === c.id).length
    const text = c.type === 'stamp' ? `${c.requiredStamps} stampile la Lidl: ${c.reward}` : `${c.title}: ${c.reward}`
    out.push({ id: `ch-${c.id}`, kind: 'challenge', label: have ? `${have}/${c.requiredStamps}` : 'Provocare', text, poiId: c.poiIds[have] ?? c.poiIds[0], cat: 'sponsor', rank: 3 + (c.type === 'stamp' ? 0 : 0.1) })
  }
  const sorted = out.filter(s => filters.includes(s.cat) || s.kind === 'live').sort((a, b) => a.rank - b.rank)
  if (max > 3) return sorted.slice(0, max)
  const pick: Suggestion[] = []
  for (const kind of ['live', 'soon', 'queue', 'challenge'] as const) {
    const first = sorted.find(s => s.kind === kind)
    if (first) pick.push(first)
  }
  for (const s of sorted) if (!pick.includes(s)) pick.push(s)
  const chosen = pick.slice(0, max)
  return sorted.filter(s => chosen.includes(s))
}
