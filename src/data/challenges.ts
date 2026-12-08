export interface WheelSegment { id: string; label: string; isWin: boolean }

export interface Challenge {
  id: string
  type: 'wheel' | 'stamp'
  title: string
  description: string
  reward: string
  rewardCode: string
  poiIds: string[]
  segments?: WheelSegment[]
  requiredStamps?: number
}

const wheel = (main: string): WheelSegment[] => [
  { id: 's1', label: main, isWin: true },
  { id: 's2', label: 'Sticker', isWin: true },
  { id: 's3', label: 'Mai încearcă', isWin: false },
  { id: 's4', label: 'Voucher 5 lei', isWin: true },
  { id: 's5', label: 'Brățară LED', isWin: true },
  { id: 's6', label: 'Mai încearcă', isWin: false },
]

export const CHALLENGES: Challenge[] = [
  { id: 'ch-takis', type: 'wheel', title: 'Roata Takis', description: 'Check-in la stand și învârte roata.', reward: '10% reducere', rewardCode: 'NIBIRU-10', poiIds: ['nib-314'], segments: wheel('10% reducere') },
  { id: 'ch-lidl', type: 'stamp', title: 'Turul Lidl', description: 'Strânge 3 stampile: Lidl Tower #1, Lidl Tower #2 și ASAP Lidl. La a treia primești un smoothie gratuit.', reward: 'Smoothie gratuit', rewardCode: 'NIBIRU-LIDL', poiIds: ['nib-003', 'nib-005', 'nib-315'], requiredStamps: 3 },
  { id: 'ch-redbull', type: 'wheel', title: 'Roata Red Bull', description: 'Check-in la bar și învârte roata.', reward: 'Doză gratis', rewardCode: 'NIBIRU-RB', poiIds: ['nib-153', 'nib-191'], segments: wheel('Doză gratis') },
  { id: 'ch-emag', type: 'wheel', title: 'Roata eMAG', description: 'Check-in la stand și învârte roata.', reward: 'Voucher 20 lei', rewardCode: 'NIBIRU-20', poiIds: ['nib-310'], segments: wheel('Voucher 20 lei') },
  { id: 'ch-oppo', type: 'wheel', title: 'Roata Oppo', description: 'Check-in la stand și învârte roata.', reward: 'Încărcare rapidă gratis', rewardCode: 'NIBIRU-OPPO', poiIds: ['nib-317'], segments: wheel('Încărcare gratis') },
  { id: 'ch-bt', type: 'wheel', title: 'Roata BT', description: 'Check-in la stand și învârte roata.', reward: 'Cashback 10 lei', rewardCode: 'NIBIRU-BT', poiIds: ['nib-148'], segments: wheel('Cashback 10 lei') },
  { id: 'ch-sprite', type: 'wheel', title: 'Roata Sprite', description: 'Check-in la stand și învârte roata.', reward: 'Băutură gratis', rewardCode: 'NIBIRU-SPR', poiIds: ['nib-311'], segments: wheel('Băutură gratis') },
  { id: 'ch-essence', type: 'wheel', title: 'Roata Essence', description: 'Check-in la stand și învârte roata.', reward: 'Glitter makeup gratis', rewardCode: 'NIBIRU-ESS', poiIds: ['nib-309'], segments: wheel('Glitter gratis') },
]

export const CHALLENGE_BY_POI: Record<string, Challenge> = Object.fromEntries(CHALLENGES.flatMap(c => c.poiIds.map(id => [id, c])))

export function rewardCode(c: Challenge, label: string) {
  const r = crypto.getRandomValues(new Uint8Array(2))
  return label === c.reward ? c.rewardCode : `NIBIRU-${[...r].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase()}`
}
