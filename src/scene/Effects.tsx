import { useMemo } from 'react'
import { Bloom, EffectComposer, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'

export type Quality = 'high' | 'mid' | 'low'

export function detectQuality(): Quality {
  if (typeof window === 'undefined') return 'high'
  const params = new URLSearchParams(window.location.search)
  if (params.has('lite')) return 'low'
  if (params.has('hq')) return 'high'
  const dpr = window.devicePixelRatio || 1
  const cores = navigator.hardwareConcurrency || 4
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches
  const phone = coarse || /Android|iPhone|iPod|Mobile/i.test(navigator.userAgent)
  if (!phone) return 'high'
  return dpr >= 2 && cores <= 4 ? 'low' : 'mid'
}

export function useQuality(): Quality {
  return useMemo(detectQuality, [])
}

export interface EffectsProps {
  quality?: Quality
  bloom?: number
  threshold?: number
}

export function Effects({ quality = 'high', bloom = 1.15, threshold = 0.6 }: EffectsProps) {
  if (quality === 'low') return null
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom mipmapBlur luminanceThreshold={threshold} luminanceSmoothing={0.25} intensity={bloom} radius={0.72} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.28} darkness={0.55} eskil={false} />
      {quality === 'high' ? <SMAA /> : <></>}
    </EffectComposer>
  )
}
