import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Lang = 'ro' | 'en'

const fromUrl = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('lang')

export const useLang = create<{ lang: Lang; setLang(l: Lang): void }>()(
  persist(
    set => ({ lang: fromUrl === 'en' ? 'en' : 'ro', setLang: lang => set({ lang }) }),
    { name: 'nibiru-live:lang' },
  ),
)

export function useT() {
  const lang = useLang(s => s.lang)
  return (ro: string, en: string) => (lang === 'en' ? en : ro)
}

export function tNow(ro: string, en: string) {
  return useLang.getState().lang === 'en' ? en : ro
}

export function num(x: number, lang: Lang) {
  return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : '.')
}

export function ro(n: number, one: string, many: string) {
  if (n === 1) return `1 ${one}`
  const r = Math.abs(n) % 100
  return n !== 0 && (r === 0 || r >= 20) ? `${n} de ${many}` : `${n} ${many}`
}
