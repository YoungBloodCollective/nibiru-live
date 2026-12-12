import { useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'
import { CameraOff } from 'lucide-react'
import { useT } from '../i18n'
import { Btn, CloseBtn } from '../kit'

const decoder = new TextDecoder()

export function Scanner({ title, hint, onResult, onClose }: { title: string; hint: string; onResult(text: string): void; onClose(): void }) {
  const t = useT()
  const video = useRef<HTMLVideoElement>(null)
  const done = useRef(onResult)
  done.current = onResult
  const [err, setErr] = useState<'denied' | 'none' | null>(null)
  useEffect(() => {
    let stream: MediaStream | null = null
    let raf = 0
    let alive = true
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const scan = () => {
      if (!alive) return
      const v = video.current
      if (v && ctx && v.readyState >= 2 && v.videoWidth) {
        const k = Math.min(1, 640 / v.videoWidth)
        canvas.width = Math.round(v.videoWidth * k)
        canvas.height = Math.round(v.videoHeight * k)
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height)
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const hit = jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' })
        if (hit && (hit.data || hit.binaryData.length)) {
          alive = false
          stream?.getTracks().forEach(tr => tr.stop())
          navigator.vibrate?.(30)
          done.current(hit.binaryData.length ? decoder.decode(new Uint8Array(hit.binaryData)) : hit.data)
          return
        }
      }
      raf = requestAnimationFrame(scan)
    }
    if (!navigator.mediaDevices?.getUserMedia) setErr('none')
    else {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(s => {
        if (!alive) { s.getTracks().forEach(tr => tr.stop()); return }
        stream = s
        const v = video.current
        if (!v) return
        v.srcObject = s
        void v.play().catch(() => undefined)
        raf = requestAnimationFrame(scan)
      }, () => { if (alive) setErr('denied') })
    }
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach(tr => tr.stop())
    }
  }, [])
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="absolute inset-0 z-50 flex flex-col bg-background" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <div className="pt-[18px]"><CloseBtn onClick={onClose} /></div>
      <div className="px-(--space-gutter) pt-3">
        <h2 className="user-card-title-lg">{title}</h2>
        <p className="user-body-sm mt-[7px] text-muted-foreground">{hint}</p>
      </div>
      <div className="relative mx-(--space-gutter) mt-5 aspect-square overflow-hidden rounded-xl border border-border bg-sunken">
        {err ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-8 text-center">
            <CameraOff className="size-6 text-muted-foreground" aria-hidden />
            <p className="user-btn">{err === 'denied' ? t('Camera nu e permisă', 'Camera not allowed') : t('Camera nu e disponibilă', 'Camera not available')}</p>
            <p className="user-meta text-muted-foreground">{err === 'denied' ? t('Permite camera din Setări, la Nibiru Live, sau scrie codul de mână.', 'Allow the camera in Settings, under Nibiru Live, or type the code by hand.') : t('Scrie codul de mână.', 'Type the code by hand.')}</p>
            <Btn v="outline" s="pill" className="mt-2 dark:border-border-strong" onClick={onClose}>{t('Scriu codul', 'Type the code')}</Btn>
          </div>
        ) : (
          <>
            <video ref={video} playsInline muted autoPlay className="absolute inset-0 size-full object-cover" />
            <div className="pointer-events-none absolute inset-[18%] rounded-lg border-2 border-primary" />
          </>
        )}
      </div>
    </div>
  )
}
