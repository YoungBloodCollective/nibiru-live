import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import type { Transport, TransportEvents } from '../types'

export interface MultipeerPeer { id: string; name: string }

export interface MultipeerMeshPlugin {
  start(opts: { name: string }): Promise<void>
  stop(): Promise<void>
  send(opts: { peerIds: string[]; data: string }): Promise<void>
  addListener(event: 'peerConnected', cb: (e: MultipeerPeer) => void): Promise<PluginListenerHandle>
  addListener(event: 'peerDisconnected', cb: (e: { id: string }) => void): Promise<PluginListenerHandle>
  addListener(event: 'message', cb: (e: { from: string; data: string }) => void): Promise<PluginListenerHandle>
  addListener(event: 'status', cb: (e: { state: string; detail?: string }) => void): Promise<PluginListenerHandle>
  addListener(event: 'paths', cb: (e: { wifi: number; direct: number }) => void): Promise<PluginListenerHandle>
}

const MultipeerMesh = registerPlugin<MultipeerMeshPlugin>('MultipeerMesh')

export function multipeerAvailable() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios'
}

export class MultipeerTransport implements Transport {
  readonly name = 'multipeer'
  private handles: PluginListenerHandle[] = []
  private peers = new Map<string, string>()

  constructor(private nick: string, private ev: TransportEvents) {}

  async start() {
    this.handles.push(
      await MultipeerMesh.addListener('peerConnected', p => {
        this.peers.set(p.id, p.name)
        this.ev.onLink(this.name, p.id, p.name, true)
      }),
      await MultipeerMesh.addListener('peerDisconnected', p => {
        this.peers.delete(p.id)
        this.ev.onLink(this.name, p.id, '', false)
      }),
      await MultipeerMesh.addListener('message', m => this.ev.onData(this.name, m.from, m.data)),
      await MultipeerMesh.addListener('status', s => this.ev.onStatus(this.name, s.state, s.detail)),
      await MultipeerMesh.addListener('paths', p => this.ev.onStatus('paths', 'on', `${p.wifi},${p.direct}`)),
    )
    await MultipeerMesh.start({ name: this.nick })
  }

  async stop() {
    await MultipeerMesh.stop()
    await Promise.all(this.handles.map(h => h.remove()))
    this.handles = []
    this.peers.clear()
  }

  send(data: string, except?: string, only?: string) {
    const ids = only ? [only] : [...this.peers.keys()].filter(id => id !== except)
    if (ids.length) void MultipeerMesh.send({ peerIds: ids, data })
  }

  linkCount() { return this.peers.size }
}
