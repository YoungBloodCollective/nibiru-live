export interface SetSlot {
  id: string
  stageId: string
  day: number
  start: number
  end: number
  artist: string
  genre: string
  headliner?: boolean
}

export const LINEUP_IS_DEMO = true

export const EVENT = { name: 'Galaxia Festival 2027', venue: 'NIBIRU, Costinești', demoDay: 0, demoStart: 21 * 60 }

export const DAYS = [
  { label: 'Joi', date: '15 iul', iso: '2027-07-15' },
  { label: 'Vin', date: '16 iul', iso: '2027-07-16' },
  { label: 'Sâm', date: '17 iul', iso: '2027-07-17' },
]

type Row = [string, string, string, string]

const PROGRAM: Record<string, Row[][]> = {
  'nib-155': [
    [['18:00', '19:00', 'Orbita Zero', 'pop'], ['19:15', '20:15', 'Luna Rece', 'indie pop'], ['20:30', '22:00', 'Nova Kid', 'pop'], ['22:15', '23:30', 'Supernova Club', 'electro pop'], ['23:45', '01:00', 'Cometa', 'hip-hop'], ['01:00', '02:00', 'Gravity DJ', 'house']],
    [['18:00', '19:00', 'Satelit', 'indie'], ['19:15', '20:15', 'Eclipsa', 'pop'], ['20:30', '22:00', 'Planeta Mov', 'pop'], ['22:15', '23:30', 'Andromeda', 'dance'], ['23:45', '01:00', 'Zenit', 'hip-hop'], ['01:00', '02:00', 'Radar DJ', 'techno']],
    [['18:00', '19:00', 'Nebula', 'indie'], ['19:15', '20:15', 'Lumen', 'pop'], ['20:30', '22:00', 'Astral', 'pop'], ['22:15', '23:30', 'Galaxia All Stars', 'pop'], ['23:45', '01:00', 'Pulsar', 'trap'], ['01:00', '02:00', 'Meteor DJ', 'house']],
  ],
  'nib-350': [
    [['18:00', '19:15', 'Ana Stelară', 'acoustic'], ['19:30', '20:30', 'Duo Lunar', 'folk pop'], ['20:30', '21:30', 'Vega', 'R&B'], ['21:45', '22:45', 'Polaris', 'soul'], ['23:00', '00:30', 'Kosmos Band', 'funk'], ['00:30', '02:00', 'Selene DJ', 'disco']],
    [['18:00', '19:15', 'Aurora', 'acoustic'], ['19:30', '20:30', 'Sirius', 'folk pop'], ['20:30', '21:30', 'Orion', 'R&B'], ['21:45', '22:45', 'Lyra', 'soul'], ['23:00', '00:30', 'Cosmo Funk', 'funk'], ['00:30', '02:00', 'Altair DJ', 'disco']],
    [['18:00', '19:15', 'Deneb', 'acoustic'], ['19:30', '20:30', 'Mira', 'folk pop'], ['20:30', '21:30', 'Capella', 'R&B'], ['21:45', '22:45', 'Rigel', 'soul'], ['23:00', '00:30', 'Nadir', 'funk'], ['00:30', '02:00', 'Castor DJ', 'disco']],
  ],
  'nib-405': [
    [['18:00', '19:30', 'Big Bang Set', 'deep house'], ['19:30', '21:00', 'Event Horizon', 'melodic techno'], ['21:00', '22:30', 'Quasar', 'techno'], ['22:30', '00:00', 'Dark Matter', 'techno'], ['00:00', '01:00', 'Wormhole', 'drum & bass'], ['01:00', '02:00', 'Singularity', 'techno']],
    [['18:00', '19:30', 'Proxima', 'deep house'], ['19:30', '21:00', 'Magnetar', 'melodic techno'], ['21:00', '22:30', 'Blazar', 'techno'], ['22:30', '00:00', 'Redshift', 'techno'], ['00:00', '01:00', 'Parsec', 'drum & bass'], ['01:00', '02:00', 'Apogeu', 'techno']],
    [['18:00', '19:30', 'Perigeu', 'deep house'], ['19:30', '21:00', 'Zodiac', 'melodic techno'], ['21:00', '22:30', 'Halo', 'techno'], ['22:30', '00:00', 'Vortex', 'techno'], ['00:00', '01:00', 'Ion', 'drum & bass'], ['01:00', '02:00', 'Photon', 'techno']],
  ],
}

function minutes(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  return (h < 12 ? h + 24 : h) * 60 + m
}

function build(): SetSlot[] {
  const out: SetSlot[] = []
  for (const [stageId, days] of Object.entries(PROGRAM)) {
    days.forEach((rows, day) => {
      rows.forEach(([a, b, artist, genre], i) => {
        out.push({ id: `${stageId}-${day}-${i}`, stageId, day, start: minutes(a), end: minutes(b), artist, genre, headliner: stageId === 'nib-155' && i === 3 })
      })
    })
  }
  return out
}

export const LINEUP: SetSlot[] = build()

export function fmtTime(min: number) {
  const m = ((min % 1440) + 1440) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

let clockBase = Date.now()
let clockStart = EVENT.demoStart

export function setDemoClock(minutes: number) {
  clockStart = minutes
  clockBase = Date.now()
}

export function festivalNow(date = new Date()): { day: number; minutes: number; simulated: boolean } {
  return { day: EVENT.demoDay, minutes: clockStart + Math.floor((date.getTime() - clockBase) / 60000), simulated: true }
}

export function stageNowNext(stageId: string, now = festivalNow()) {
  const sets = LINEUP.filter(s => s.stageId === stageId && s.day === now.day).sort((a, b) => a.start - b.start)
  const current = sets.find(s => s.start <= now.minutes && now.minutes < s.end) ?? null
  const next = sets.find(s => s.start > now.minutes) ?? null
  return { current, next, sets }
}
