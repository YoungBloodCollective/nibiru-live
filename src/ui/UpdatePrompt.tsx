import { useRegisterSW } from 'virtual:pwa-register/react'

export function UpdatePrompt() {
  const { needRefresh: [needRefresh, setNeedRefresh], offlineReady: [offlineReady, setOfflineReady], updateServiceWorker } = useRegisterSW()
  if (!needRefresh && !offlineReady) return null
  return (
    <div className="toast" role="status">
      {needRefresh ? (
        <>
          <span>Versiune nouă a hărții.</span>
          <button className="btn btn-small btn-primary" onClick={() => void updateServiceWorker(true)}>Actualizează</button>
          <button className="btn btn-small" onClick={() => setNeedRefresh(false)}>Mai târziu</button>
        </>
      ) : (
        <>
          <span>Harta merge acum și offline.</span>
          <button className="btn btn-small" onClick={() => setOfflineReady(false)}>OK</button>
        </>
      )}
    </div>
  )
}
