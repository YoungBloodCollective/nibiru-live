import { shoot } from './shot.mjs'

await shoot({
  path: `/?poster=${process.env.ZOOM ?? ''}`,
  width: 1200,
  height: 1600,
  ready: () => !!document.querySelector('.stage canvas') && !document.querySelector('.loading'),
  settle: 8000,
  format: 'webp',
  quality: 82,
  out: 'public/posters/map-fallback.webp',
})
