import { useEffect, useState } from 'react'
import { useStore } from '../state/store'

export function Toast() {
  const toast = useStore(s => s.toast)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!toast) return
    setVisible(true)
    const t = window.setTimeout(() => setVisible(false), 3800)
    return () => window.clearTimeout(t)
  }, [toast])
  if (!toast || !visible) return null
  return <div className="snack" role="status" onClick={() => setVisible(false)}>{toast.text}</div>
}
