import { shoot } from './shot.mjs'

await shoot({
  path: '/?slide',
  width: 1920,
  height: 1080,
  ready: () => !!document.querySelector('.circuit-foot'),
  settle: 500,
  out: 'public/pitch/circuit.png',
})
