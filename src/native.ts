import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import { FRAMED } from './mobile/host'
import { simGeo } from './mobile/simGeo'

export type ZoneAuth = 'always' | 'whenInUse' | 'denied' | 'notDetermined'
export interface ZoneEvent { zone: string; kind: 'enter' | 'exit'; at: number }
export interface NativeOffer { id: string; zone: string; title: string; body: string; until: number; kind: 'all' | 'zone' | 'radius'; lat?: number; lon?: number; r?: number }

interface NibiruNativePlugin {
  haptic(o: { kind: 'light' | 'medium' | 'success' | 'warning' }): Promise<void>
  zonesStatus(): Promise<{ on: boolean; auth: ZoneAuth; notif: 'granted' | 'denied' | 'notDetermined' }>
  zonesEnable(o: { zones: { id: string; lat: number; lon: number; r: number }[] }): Promise<{ auth: ZoneAuth }>
  zonesDisable(): Promise<void>
  setOffers(o: { offers: NativeOffer[] }): Promise<void>
  drain(): Promise<{ events: ZoneEvent[]; open?: string; chat?: { ch: string; from: string } }>
  pushRegister(): Promise<{ token?: string; topic: string; sandbox: boolean }>
  geoStart(): Promise<void>
  geoStop(): Promise<void>
  geoCurrent(): Promise<NativeFix>
  addListener(e: 'open', cb: (d: { offer?: string; chat?: string }) => void): Promise<PluginListenerHandle>
  addListener(e: 'position', cb: (d: NativeFix) => void): Promise<PluginListenerHandle>
  addListener(e: 'geoError', cb: (d: { code: number }) => void): Promise<PluginListenerHandle>
}

interface NativeFix { lat: number; lon: number; acc: number; ts: number }

export const HAS_NATIVE = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios'
export const Native = registerPlugin<NibiruNativePlugin>('NibiruNative')

export function haptic(kind: 'light' | 'medium' | 'success' | 'warning' = 'light') {
  if (HAS_NATIVE) void Native.haptic({ kind }).catch(() => undefined)
}

const toPosition = (f: NativeFix) => ({ timestamp: f.ts, coords: { latitude: f.lat, longitude: f.lon, accuracy: f.acc, altitude: null, altitudeAccuracy: null, heading: null, speed: null } }) as unknown as GeolocationPosition
const toError = (code: number) => ({ code, message: '', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }) as GeolocationPositionError

const nativeGeo = {
  getCurrentPosition(ok: PositionCallback, err?: PositionErrorCallback | null) {
    Native.geoCurrent().then(f => ok(toPosition(f)), (e: { code?: string }) => err?.(toError(Number(e?.code) || 2)))
  },
  watchPosition(ok: PositionCallback, err?: PositionErrorCallback | null) {
    const hs = [Native.addListener('position', f => ok(toPosition(f))), Native.addListener('geoError', e => err?.(toError(e.code)))]
    void Native.geoStart()
    const id = nextWatch++
    watches.set(id, hs)
    return id
  },
  clearWatch(id: number) {
    for (const h of watches.get(id) ?? []) void h.then(x => x.remove())
    watches.delete(id)
    if (!watches.size) void Native.geoStop()
  },
}
let nextWatch = 1
const watches = new Map<number, Promise<PluginListenerHandle>[]>()

export const GEO: Pick<Geolocation, 'getCurrentPosition' | 'watchPosition' | 'clearWatch'> | null = HAS_NATIVE ? nativeGeo : FRAMED ? simGeo : typeof navigator !== 'undefined' && 'geolocation' in navigator ? navigator.geolocation : null

export async function geoGranted() {
  if (HAS_NATIVE) return Native.zonesStatus().then(s => s.auth === 'always' || s.auth === 'whenInUse', () => false)
  if (FRAMED) return true
  const st = await navigator.permissions?.query({ name: 'geolocation' as PermissionName })
  return st?.state === 'granted'
}
