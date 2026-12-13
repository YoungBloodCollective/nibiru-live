import type { Transport, TransportEvents } from '../types'

export class CloudTransport implements Transport {
  readonly name = 'cloud'
  private ws: WebSocket | null = null
  private up = false
  private stopped = true
  private timer = 0
  private wait = 2000
  private chans = new Set<string>()
  private push: unknown = null
  private kick = () => this.connect()
  private seen = () => { if (this.up) this.ws?.send(JSON.stringify({ away: document.visibilityState !== 'visible' })) }

  constructor(private url: string, private ev: TransportEvents) {}

  async start() {
    this.stopped = false
    window.addEventListener('online', this.kick)
    document.addEventListener('visibilitychange', this.seen)
    this.connect()
  }

  async stop() {
    this.stopped = true
    window.removeEventListener('online', this.kick)
    document.removeEventListener('visibilitychange', this.seen)
    window.clearTimeout(this.timer)
    this.ws?.close()
    this.ws = null
    this.down()
  }

  setPush(p: unknown) {
    if (JSON.stringify(p) === JSON.stringify(this.push)) return
    this.push = p
    if (this.up) this.subscribe()
  }

  setChannels(list: string[]) {
    const next = new Set(list)
    if (next.size === this.chans.size && [...next].every(c => this.chans.has(c))) return
    this.chans = next
    if (!next.size) {
      this.ws?.close()
      return
    }
    if (this.up) this.subscribe()
    else this.connect()
  }

  send(data: string) {
    if (!this.up || this.ws?.readyState !== WebSocket.OPEN) return
    let ch: unknown
    try { ch = JSON.parse(data)?.ch } catch { return }
    if (typeof ch === 'string' && this.chans.has(ch)) this.ws.send(data)
  }

  linkCount() {
    return this.up ? 1 : 0
  }

  private subscribe() {
    this.ws?.send(JSON.stringify(this.push ? { sub: [...this.chans], push: this.push } : { sub: [...this.chans] }))
  }

  private connect() {
    if (this.stopped || this.ws || !this.chans.size || navigator.onLine === false) return
    window.clearTimeout(this.timer)
    let ws: WebSocket
    try {
      ws = new WebSocket(this.url)
    } catch {
      this.retry()
      return
    }
    this.ws = ws
    ws.onopen = () => {
      this.up = true
      this.wait = 2000
      this.subscribe()
      this.ev.onLink(this.name, 'cloud', 'Internet', true)
      this.ev.onStatus(this.name, 'on')
    }
    ws.onmessage = e => { if (typeof e.data === 'string') this.ev.onData(this.name, 'cloud', e.data) }
    ws.onclose = () => {
      if (this.ws === ws) this.ws = null
      this.down()
      this.retry()
    }
    ws.onerror = () => ws.close()
  }

  private down() {
    if (!this.up) return
    this.up = false
    this.ev.onLink(this.name, 'cloud', 'Internet', false)
    this.ev.onStatus(this.name, 'off')
  }

  private retry() {
    if (this.stopped || !this.chans.size) return
    window.clearTimeout(this.timer)
    this.timer = window.setTimeout(() => this.connect(), this.wait)
    this.wait = Math.min(this.wait * 2, 30_000)
  }
}
