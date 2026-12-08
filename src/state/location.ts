import { inVenue, toLocal, type XZ } from '../geo/geo'
import { useStore } from './store'

const GATE: XZ = [145.8, 164.6]

function current(): Promise<XZ | null> {
  if (!('geolocation' in navigator)) return Promise.resolve(null)
  return new Promise(resolve => {
    navigator.geolocation.getCurrentPosition(
      p => resolve(toLocal(p.coords.latitude, p.coords.longitude)),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 10000 },
    )
  })
}

export function moveMeTo(pos: XZ) {
  useStore.getState().setMe({ pos, acc: 5, source: 'demo', outside: false })
  useStore.getState().fly(pos, 300)
}

export async function locateMe() {
  const st = useStore.getState()
  if (!st.me.pos) {
    st.showToast('Caut locația ta…')
    const pos = await current()
    if (pos && inVenue(pos)) useStore.getState().setMe({ pos, acc: 10, source: 'gps', outside: false })
    else {
      useStore.getState().setMe({ pos: GATE, acc: 5, source: 'demo', outside: !!pos })
      useStore.getState().showToast(pos ? 'Nu ești la Nibiru acum. Te-am pus la intrare (demo).' : 'N-am primit locația. Te-am pus la intrare (demo).')
    }
  }
  const pos = useStore.getState().me.pos
  if (pos) useStore.getState().fly(pos, 320)
  return pos
}
