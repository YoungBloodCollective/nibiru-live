import type { Transport, TransportEvents } from '../types'

type Msg =
  | { t: 'hello' | 'ack'; id: string; nick: string; to?: string }
  | { t: 'bye'; id: string }
  | { t: 'data'; from: string; to?: string; data: string }

export class BroadcastTransport implements Transport {
  readonly name = 'tab'
  private ch: BroadcastChannel | null = null
  private peers = new Map<string, string>()
  private bye = () => this.ch?.postMessage({ t: 'bye', id: this.id } satisfies Msg)

  constructor(private id: string, private nick: string, private ev: TransportEvents) {}

  async start() {
    if (typeof BroadcastChannel === 'undefined') throw new Error('BroadcastChannel indisponibil')
    this.ch = new BroadcastChannel('nibiru-mesh-v1')
    this.ch.onmessage = (e: MessageEvent<Msg>) => this.handle(e.data)
    this.ch.postMessage({ t: 'hello', id: this.id, nick: this.nick } satisfies Msg)
    window.addEventListener('pagehide', this.bye)
    this.ev.onStatus(this.name, 'on', 'tab-uri din același browser')
  }

  async stop() {
    this.bye()
    window.removeEventListener('pagehide', this.bye)
    this.ch?.close()
    this.ch = null
    for (const id of this.peers.keys()) this.ev.onLink(this.name, id, '', false)
    this.peers.clear()
  }

  private handle(m: Msg) {
    if (m.t === 'hello' || m.t === 'ack') {
      if (m.id === this.id || (m.to && m.to !== this.id)) return
      const isNew = !this.peers.has(m.id)
      this.peers.set(m.id, m.nick)
      if (m.t === 'hello') this.ch?.postMessage({ t: 'ack', id: this.id, nick: this.nick, to: m.id } satisfies Msg)
      if (isNew) this.ev.onLink(this.name, m.id, m.nick, true)
    } else if (m.t === 'bye') {
      if (this.peers.delete(m.id)) this.ev.onLink(this.name, m.id, '', false)
    } else if (m.t === 'data') {
      if (m.from === this.id || (m.to && m.to !== this.id)) return
      this.ev.onData(this.name, m.from, m.data)
    }
  }

  send(data: string, except?: string, only?: string) {
    if (!this.ch || !this.peers.size) return
    if (only) {
      this.ch.postMessage({ t: 'data', from: this.id, to: only, data } satisfies Msg)
      return
    }
    if (except && this.peers.size === 1 && this.peers.has(except)) return
    this.ch.postMessage({ t: 'data', from: this.id, data } satisfies Msg)
  }

  linkCount() {
    return this.peers.size
  }
}
