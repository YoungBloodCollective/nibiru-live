import { POIS } from '../../data/venue'
import type { XZ } from '../../geo/geo'
import { seal, type SquadKey } from '../crypto'
import { aad } from '../node'
import type { ChatBody, Envelope, LocBody, Transport, TransportEvents } from '../types'

interface Bot {
  id: string
  nick: string
  color: string
  pos: XZ
  target: XZ
  speed: number
  bat: number
}

const SPOTS = POIS.filter(p => ['stage', 'food', 'bar', 'sponsor', 'activity'].includes(p.cat)).map(p => p.pos)
const REPLIES = [
  'sunt la {poi}, vino încoace',
  'aici e full, ne vedem la Main Stage la 23:30?',
  'mi s-a terminat bateria aproape',
  'ok, vin acum',
  'cine ia apă? eu sunt lângă {poi}',
  'ne strângem la Dome după concert',
  'te văd pe hartă, vin spre tine',
]

function pick<T>(a: T[]) {
  return a[Math.floor(Math.random() * a.length)]
}

function nearestPoiName(p: XZ) {
  let best = POIS[0]
  let bd = Infinity
  for (const poi of POIS) {
    const d = Math.hypot(poi.pos[0] - p[0], poi.pos[1] - p[1])
    if (d < bd) { bd = d; best = poi }
  }
  return best.name
}

export class SimTransport implements Transport {
  readonly name = 'sim'
  private bots: Bot[] = []
  private timers: number[] = []
  private lastReplied = ''

  constructor(private getSquad: () => SquadKey | null, private ev: TransportEvents) {}

  async start() {
    const seeds: [string, string][] = [['Ioana', '#ff6bd6'], ['Vlad', '#36e0ff'], ['Mara', '#ffd23f']]
    this.bots = seeds.map(([nick, color], i) => ({
      id: `sim-${nick.toLowerCase()}`,
      nick,
      color,
      pos: [...pick(SPOTS)] as XZ,
      target: pick(SPOTS),
      speed: 1.1 + i * 0.25,
      bat: 40 + Math.round(Math.random() * 55),
    }))
    this.bots.forEach((b, i) => {
      window.setTimeout(() => this.ev.onLink(this.name, b.id, b.nick, true), 600 + i * 900)
    })
    this.timers.push(window.setInterval(() => this.tick(1), 1000))
    this.timers.push(window.setInterval(() => this.bots.forEach(b => void this.emitLoc(b)), 4000))
    this.ev.onStatus(this.name, 'on', 'prieteni simulați pentru demo')
  }

  async stop() {
    this.timers.forEach(t => window.clearInterval(t))
    this.timers = []
    this.bots.forEach(b => this.ev.onLink(this.name, b.id, '', false))
    this.bots = []
  }

  private tick(dt: number) {
    for (const b of this.bots) {
      const dx = b.target[0] - b.pos[0]
      const dz = b.target[1] - b.pos[1]
      const d = Math.hypot(dx, dz)
      const step = b.speed * dt * 6
      if (d < step) {
        b.pos = [...b.target] as XZ
        b.target = pick(SPOTS)
      } else {
        b.pos = [b.pos[0] + (dx / d) * step, b.pos[1] + (dz / d) * step]
      }
    }
  }

  private async envelope(b: Bot, k: 'chat' | 'loc', body: unknown): Promise<Envelope | null> {
    const squad = this.getSquad()
    if (!squad) return null
    const base = { v: 1 as const, id: `${b.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, k, from: b.id, nick: b.nick, ts: Date.now(), ttl: 5, ch: squad.ch, hops: 0 }
    return { ...base, ...(await seal(squad.key, body, aad(base))) }
  }

  private async emitLoc(b: Bot) {
    const body: LocBody = { x: Math.round(b.pos[0]), z: Math.round(b.pos[1]), acc: 8, color: b.color, bat: b.bat }
    const env = await this.envelope(b, 'loc', body)
    if (env) this.ev.onData(this.name, b.id, JSON.stringify(env))
  }

  send(data: string) {
    let env: Envelope
    try { env = JSON.parse(data) } catch { return }
    if (env.k !== 'chat' || env.from.startsWith('sim-') || env.id === this.lastReplied || Date.now() - env.ts > 20000) return
    this.lastReplied = env.id
    const b = pick(this.bots)
    if (!b) return
    window.setTimeout(async () => {
      const text = pick(REPLIES).replace('{poi}', nearestPoiName(b.pos))
      const reply = await this.envelope(b, 'chat', { text, color: b.color } satisfies ChatBody)
      if (reply) this.ev.onData(this.name, b.id, JSON.stringify(reply))
    }, 1500 + Math.random() * 3500)
  }

  linkCount() {
    return this.bots.length
  }
}
