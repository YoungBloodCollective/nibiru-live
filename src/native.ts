import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core'

export type ZoneAuth = 'always' | 'whenInUse' | 'denied' | 'notDetermined'
export interface ZoneEvent { zone: string; kind: 'enter' | 'exit'; at: number }
export interface NativeOffer { id: string; zone: string; title: string; body: string; until: number }

interface NibiruNativePlugin {
  haptic(o: { kind: 'light' | 'medium' | 'success' | 'warning' }): Promise<void>
  zonesStatus(): Promise<{ on: boolean; auth: ZoneAuth; notif: 'granted' | 'denied' | 'notDetermined' }>
  zonesEnable(o: { zones: { id: string; lat: number; lon: number; r: number }[] }): Promise<{ auth: ZoneAuth }>
  zonesDisable(): Promise<void>
  setOffers(o: { offers: NativeOffer[] }): Promise<void>
  drain(): Promise<{ events: ZoneEvent[]; open?: string }>
  addListener(e: 'open', cb: (d: { offer: string }) => void): Promise<PluginListenerHandle>
}

export const HAS_NATIVE = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios'
export const Native = registerPlugin<NibiruNativePlugin>('NibiruNative')

export function haptic(kind: 'light' | 'medium' | 'success' | 'warning' = 'light') {
  if (HAS_NATIVE) void Native.haptic({ kind }).catch(() => undefined)
}
