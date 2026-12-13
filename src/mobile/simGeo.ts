import { toLatLon } from '../geo/geo'
import { STAND, ZONE_BY_ID } from '../intranet/zones'
import { readSpot, type SpotId } from './host'

const JITTER = [(Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8]
const watches = new Map<number, number>()
let nextWatch = 1

function fix(spot: SpotId) {
  const at = spot === 'stand' ? STAND.center : ZONE_BY_ID[spot].at
  const { lat, lon } = toLatLon(spot === 'stand' ? at : [at[0] + JITTER[0], at[1] + JITTER[1]])
  return { timestamp: Date.now(), coords: { latitude: lat, longitude: lon, accuracy: 5, altitude: null, altitudeAccuracy: null, heading: null, speed: null } } as unknown as GeolocationPosition
}

export const simGeo: Pick<Geolocation, 'getCurrentPosition' | 'watchPosition' | 'clearWatch'> = {
  getCurrentPosition(ok) {
    ok(fix(readSpot()))
  },
  watchPosition(ok) {
    let last = readSpot()
    ok(fix(last))
    const id = nextWatch++
    watches.set(id, window.setInterval(() => {
      const spot = readSpot()
      const jumps = spot === last ? 1 : 3
      last = spot
      for (let i = 0; i < jumps; i++) ok(fix(spot))
    }, 500))
    return id
  },
  clearWatch(id) {
    window.clearInterval(watches.get(id))
    watches.delete(id)
  },
}
