const enc = new TextEncoder()
const dec = new TextDecoder()

function b64(buf: ArrayBuffer | Uint8Array) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf)
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s)
}

function unb64(s: string) {
  const bin = atob(s)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export function normalizeCode(code: string) {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function newSquadCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const r = crypto.getRandomValues(new Uint8Array(8))
  const s = [...r].map(b => alphabet[b % alphabet.length]).join('')
  return `${s.slice(0, 4)}-${s.slice(4)}`
}

export interface SquadKey {
  ch: string
  key: CryptoKey | null
}

export const HAS_SUBTLE = typeof crypto !== 'undefined' && !!crypto.subtle

function weakHash(s: string) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 2654435761)
    h2 = Math.imul(h2 ^ c, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return ((h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0'))
}

export async function deriveSquad(code: string): Promise<SquadKey> {
  const norm = normalizeCode(code)
  if (!HAS_SUBTLE) return { ch: weakHash(`nibiru-ch:${norm}`), key: null }
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(`nibiru-ch:${norm}`))
  const ch = [...new Uint8Array(digest).slice(0, 8)].map(b => b.toString(16).padStart(2, '0')).join('')
  const base = await crypto.subtle.importKey('raw', enc.encode(norm), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: enc.encode('nibiru-live-mesh-v1'), iterations: 60000, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
  return { ch, key }
}

export async function seal(key: CryptoKey | null, body: unknown, aad: string) {
  if (!key) return { iv: 'plain', enc: btoa(unescape(encodeURIComponent(JSON.stringify(body)))) }
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(aad) }, key, enc.encode(JSON.stringify(body)))
  return { iv: b64(iv), enc: b64(ct) }
}

export async function open<T>(key: CryptoKey | null, iv: string, data: string, aad: string): Promise<T | null> {
  try {
    if (iv === 'plain') return JSON.parse(decodeURIComponent(escape(atob(data)))) as T
    if (!key) return null
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv), additionalData: enc.encode(aad) }, key, unb64(data))
    return JSON.parse(dec.decode(pt)) as T
  } catch {
    return null
  }
}
