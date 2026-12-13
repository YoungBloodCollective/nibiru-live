export interface TransportEvents {
  onLink(transport: string, peerId: string, name: string, up: boolean): void
  onData(transport: string, peerId: string, data: string): void
  onStatus(transport: string, state: string, detail?: string): void
}

export interface Transport {
  readonly name: string
  start(): Promise<void>
  stop(): Promise<void>
  send(data: string, except?: string, only?: string): void
  linkCount(): number
}

export type Kind = 'chat' | 'loc' | 'ann' | 'offer' | 'evt'

export interface Envelope {
  v: 1
  id: string
  k: Kind
  from: string
  nick: string
  ts: number
  ttl: number
  ch: string
  iv?: string
  enc?: string
  body?: unknown
  hops?: number
}

export interface Voice { mime: string; b64: string; ms: number }
export interface ChatBody { text: string; color: string; x?: number; z?: number; place?: string; voice?: Voice; to?: string; crew?: string; hello?: boolean }
export interface LocBody { x: number; z: number; acc: number; color: string; vx?: number; vz?: number; bat?: number; left?: boolean; hidden?: boolean; crew?: string }
export interface AnnBody { text: string }

export interface Delivered<T = unknown> {
  env: Envelope
  body: T
  via: string
}

export const PUBLIC_CH = 'public'
