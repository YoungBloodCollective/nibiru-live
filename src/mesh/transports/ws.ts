import type { Transport, TransportEvents } from '../types'

export class WsTransport implements Transport {
  readonly name = 'ws'
  private ws: WebSocket | null = null
  private up = false
  private stopped = false
  private timer = 0

  constructor(private url: string, private ev: TransportEvents) {}

  async start() {
    this.stopped = false
    this.connect()
  }

  async stop() {
    this.stopped = true
    window.clearTimeout(this.timer)
    this.ws?.close()
    this.ws = null
    this.down()
  }

  send(data: string) {
    if (this.up && this.ws?.readyState === WebSocket.OPEN) this.ws.send(data)
  }

  linkCount() {
    return this.up ? 1 : 0
  }

  private connect() {
    if (this.stopped) return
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
      this.ev.onLink(this.name, 'relay', 'Releu laptop', true)
      this.ev.onStatus(this.name, 'on', this.url)
    }
    ws.onmessage = e => { if (typeof e.data === 'string') this.ev.onData(this.name, 'relay', e.data) }
    ws.onclose = () => {
      this.down()
      this.retry()
    }
    ws.onerror = () => ws.close()
  }

  private down() {
    if (!this.up) return
    this.up = false
    this.ev.onLink(this.name, 'relay', 'Releu laptop', false)
    this.ev.onStatus(this.name, 'off')
  }

  private retry() {
    if (this.stopped) return
    window.clearTimeout(this.timer)
    this.timer = window.setTimeout(() => this.connect(), 3000)
  }
}
