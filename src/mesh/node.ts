import { open, seal, type SquadKey } from './crypto'
import { PUBLIC_CH, type Delivered, type Envelope, type Kind, type Transport, type TransportEvents } from './types'

const STORE_MAX = 400
const STORE_AGE_MS = 3 * 60 * 60 * 1000
const SEEN_MAX = 6000
const DEFAULT_TTL: Record<Kind, number> = { chat: 8, loc: 6, ann: 12, offer: 12, evt: 8 }

export interface MeshCallbacks {
  onDeliver(d: Delivered): void
  onLinks(links: { transport: string; id: string; name: string }[]): void
  onStatus(transport: string, state: string, detail?: string): void
}

function uid() {
  const r = crypto.getRandomValues(new Uint8Array(9))
  return [...r].map(b => b.toString(36).padStart(2, '0')).join('').slice(0, 14)
}

export function aad(e: Pick<Envelope, 'id' | 'from' | 'k' | 'ch'>) {
  return `${e.id}|${e.from}|${e.k}|${e.ch}`
}

export class MeshNode implements TransportEvents {
  private transports: Transport[] = []
  private seen = new Map<string, number>()
  private store: Envelope[] = []
  private locTs = new Map<string, number>()
  private links = new Map<string, { transport: string; id: string; name: string }>()
  private squad: SquadKey | null = null
  private extra = new Map<string, SquadKey>()

  constructor(public readonly me: { id: string; nick: string }, private cb: MeshCallbacks) {}

  setSquad(squad: SquadKey | null) {
    this.squad = squad
    if (!squad) return
    for (const env of this.store) if (env.ch === squad.ch) void this.deliver(env, 'store')
  }

  setChannels(keys: SquadKey[]) {
    const before = this.extra
    this.extra = new Map(keys.map(k => [k.ch, k]))
    for (const env of this.store) if (this.extra.has(env.ch) && !before.has(env.ch)) void this.deliver(env, 'store')
  }

  async addTransport(t: Transport) {
    this.transports.push(t)
    try {
      await t.start()
    } catch (e) {
      this.cb.onStatus(t.name, 'error', e instanceof Error ? e.message : String(e))
    }
  }

  async removeTransport(name: string) {
    const t = this.transports.find(x => x.name === name)
    if (!t) return
    this.transports = this.transports.filter(x => x !== t)
    for (const [k, l] of this.links) if (l.transport === name) this.links.delete(k)
    this.cb.onLinks([...this.links.values()])
    await t.stop()
  }

  hasTransport(name: string) {
    return this.transports.some(t => t.name === name)
  }

  linkCount() {
    return this.links.size
  }

  async publish(k: Kind, body: unknown, opts: { public?: boolean; anonId?: string; ttl?: number; ts?: number; key?: SquadKey } = {}) {
    const isPublic = opts.public || k === 'ann' || k === 'offer' || k === 'evt'
    const key = opts.key ?? this.squad
    if (!isPublic && !key) return null
    const base = { v: 1 as const, id: uid(), k, from: opts.anonId ?? this.me.id, nick: opts.anonId ? '' : this.me.nick, ts: opts.ts ?? Date.now(), ttl: opts.ttl ?? DEFAULT_TTL[k], ch: isPublic ? PUBLIC_CH : key!.ch, hops: 0 }
    const env: Envelope = isPublic ? { ...base, body } : { ...base, ...(await seal(key!.key, body, aad(base))) }
    this.remember(env)
    this.broadcast(env)
    return env
  }

  onLink(transport: string, peerId: string, name: string, up: boolean) {
    const key = `${transport}:${peerId}`
    if (up) {
      this.links.set(key, { transport, id: peerId, name })
      this.flushTo(transport, peerId)
    } else {
      this.links.delete(key)
    }
    this.cb.onLinks([...this.links.values()])
  }

  onStatus(transport: string, state: string, detail?: string) {
    this.cb.onStatus(transport, state, detail)
  }

  onData(transport: string, peerId: string, data: string) {
    let env: Envelope
    try {
      env = JSON.parse(data)
    } catch {
      return
    }
    if (env?.v !== 1 || typeof env.id !== 'string' || this.seen.has(env.id)) return
    if (Date.now() - env.ts > STORE_AGE_MS) return
    if (env.k === 'loc' && (this.locTs.get(`${env.ch}|${env.from}`) ?? 0) >= env.ts) {
      this.seen.set(env.id, env.ts)
      return
    }
    env.hops = (env.hops ?? 0) + 1
    this.remember(env)
    void this.deliver(env, `${transport}:${peerId}`)
    if (env.ttl > 1) this.broadcast({ ...env, ttl: env.ttl - 1 }, `${transport}:${peerId}`)
  }

  private async deliver(env: Envelope, via: string) {
    if (env.from === this.me.id) return
    if (env.ch === PUBLIC_CH) {
      this.cb.onDeliver({ env, body: env.body, via })
      return
    }
    const key = this.squad && env.ch === this.squad.ch ? this.squad : this.extra.get(env.ch)
    if (!key || !env.iv || !env.enc) return
    const body = await open(key.key, env.iv, env.enc, aad(env))
    if (body) this.cb.onDeliver({ env, body, via })
  }

  private remember(env: Envelope) {
    this.seen.set(env.id, env.ts)
    if (this.seen.size > SEEN_MAX) {
      const drop = [...this.seen.entries()].sort((a, b) => a[1] - b[1]).slice(0, SEEN_MAX / 4)
      for (const [id] of drop) this.seen.delete(id)
    }
    if (env.k === 'loc') {
      this.locTs.set(`${env.ch}|${env.from}`, env.ts)
      this.store = this.store.filter(e => !(e.k === env.k && e.from === env.from && e.ch === env.ch))
    }
    this.store.push(env)
    const cutoff = Date.now() - STORE_AGE_MS
    this.store = this.store.filter(e => e.ts > cutoff).slice(-STORE_MAX)
  }

  private broadcast(env: Envelope, exceptKey?: string) {
    const data = JSON.stringify(env)
    for (const t of this.transports) {
      const except = exceptKey?.startsWith(`${t.name}:`) ? exceptKey.slice(t.name.length + 1) : undefined
      t.send(data, except)
    }
  }

  private flushTo(transport: string, peerId: string) {
    const t = this.transports.find(x => x.name === transport)
    if (!t) return
    for (const env of this.store) if (env.ttl > 1) t.send(JSON.stringify({ ...env, ttl: env.ttl - 1 }), undefined, peerId)
  }
}
