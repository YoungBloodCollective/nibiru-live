import { spawn, execSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PORT = 4179
const CDP = 9339
const OUT = 'public/posters/map-fallback.webp'
const sleep = ms => new Promise(r => setTimeout(r, ms))

if (!process.argv.includes('--no-build')) execSync('npm run build', { stdio: 'inherit' })
const preview = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' })
const profile = mkdtempSync(join(tmpdir(), 'nibiru-poster-'))
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${CDP}`, `--user-data-dir=${profile}`, '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })

const stop = () => { preview.kill(); chrome.kill(); rmSync(profile, { recursive: true, force: true }) }
try {
  let target
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(500)
    target = await fetch(`http://127.0.0.1:${CDP}/json/list`).then(r => r.json()).then(l => l.find(t => t.type === 'page')).catch(() => null)
  }
  if (!target) throw new Error('Chrome nu a pornit')
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  let id = 0
  const pending = new Map()
  ws.onmessage = e => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) } }
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 1600, deviceScaleFactor: 1, mobile: false })
  await send('Page.enable')
  await send('Page.navigate', { url: `http://localhost:${PORT}/?poster=${process.env.ZOOM ?? ''}` })
  for (let i = 0; i < 60; i++) {
    await sleep(500)
    const r = await send('Runtime.evaluate', { expression: "!!document.querySelector('.stage canvas') && !document.querySelector('.loading')", returnByValue: true })
    if (r.result?.result?.value) break
  }
  await sleep(8000)
  const shot = await send('Page.captureScreenshot', { format: 'webp', quality: 82 })
  if (!shot.result?.data) throw new Error('Screenshot eșuat')
  writeFileSync(OUT, Buffer.from(shot.result.data, 'base64'))
  console.log(`${OUT} (${Math.round(Buffer.from(shot.result.data, 'base64').length / 1024)} KB)`)
  ws.close()
} catch (e) {
  console.error(e)
  process.exitCode = 1
} finally {
  stop()
}
