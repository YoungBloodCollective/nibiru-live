import { create } from 'zustand'
import type { Voice } from '../mesh/types'

export const MAX_MS = 10_000
const MIMES = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus']

export const usePlaying = create<{ id: string | null }>(() => ({ id: null }))

export function voiceSupported() {
  return typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
}

const pickMime = () => MIMES.find(m => MediaRecorder.isTypeSupported?.(m)) ?? ''

async function toB64(blob: Blob) {
  const buf = new Uint8Array(await blob.arrayBuffer())
  let s = ''
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000))
  return btoa(s)
}

export interface Recording {
  stop(): Promise<Voice | null>
  cancel(): void
}

export async function startRecording(onLimit: () => void): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
  const mime = pickMime()
  const rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), audioBitsPerSecond: 24000 })
  const chunks: Blob[] = []
  rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data) }
  const t0 = performance.now()
  rec.start()
  const limit = window.setTimeout(onLimit, MAX_MS)
  const release = () => {
    window.clearTimeout(limit)
    stream.getTracks().forEach(t => t.stop())
  }
  return {
    stop: () => new Promise(resolve => {
      if (rec.state === 'inactive') { release(); resolve(null); return }
      rec.onstop = async () => {
        release()
        const ms = Math.min(MAX_MS, Math.round(performance.now() - t0))
        const blob = new Blob(chunks, { type: rec.mimeType || mime || 'audio/mp4' })
        resolve(ms < 400 || !blob.size ? null : { mime: blob.type, b64: await toB64(blob), ms })
      }
      rec.stop()
    }),
    cancel: () => {
      rec.onstop = null
      if (rec.state !== 'inactive') rec.stop()
      release()
    },
  }
}

let current: HTMLAudioElement | null = null

export async function playVoice(id: string, v: Voice) {
  if (!v.b64) return false
  current?.pause()
  const bin = atob(v.b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  const url = URL.createObjectURL(new Blob([bytes], { type: v.mime }))
  const a = new Audio(url)
  current = a
  usePlaying.setState({ id })
  const done = () => {
    URL.revokeObjectURL(url)
    if (current === a) { current = null; usePlaying.setState({ id: null }) }
  }
  a.onended = done
  a.onerror = done
  try {
    await a.play()
    return true
  } catch {
    done()
    return false
  }
}

export function stopVoice() {
  current?.pause()
  current = null
  usePlaying.setState({ id: null })
}
