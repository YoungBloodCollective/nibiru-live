import { spawn, execSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const sleep = ms => new Promise(r => setTimeout(r, ms))

export async function shoot({ path, width, height, ready, settle = 0, format = 'png', quality, out, port = 4179, cdp = 9339 }) {
  if (!process.argv.includes('--no-build')) execSync('npm run build', { stdio: 'inherit' })
  const preview = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], { stdio: 'ignore' })
  const profile = mkdtempSync(join(tmpdir(), 'nibiru-shot-'))
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${cdp}`, `--user-data-dir=${profile}`, '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })
  const stop = async () => {
    preview.kill()
    const gone = new Promise(r => chrome.once('exit', r))
    chrome.kill()
    await Promise.race([gone, sleep(3000)])
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
  try {
    let target
    for (let i = 0; i < 40 && !target; i++) {
      await sleep(500)
      target = await fetch(`http://127.0.0.1:${cdp}/json/list`).then(r => r.json()).then(l => l.find(t => t.type === 'page')).catch(() => null)
    }
    if (!target) throw new Error('Chrome nu a pornit')
    const ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
    let id = 0
    const pending = new Map()
    ws.onmessage = e => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) } }
    const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
    await send('Page.enable')
    await sleep(1500)
    await send('Page.navigate', { url: `http://localhost:${port}${path}` })
    let ok = false
    for (let i = 0; i < 60 && !ok; i++) {
      await sleep(500)
      const r = await send('Runtime.evaluate', { expression: `(${ready})()`, returnByValue: true })
      ok = !!r.result?.result?.value
    }
    if (!ok) throw new Error('Pagina nu s-a încărcat')
    await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => true)', awaitPromise: true })
    await sleep(settle)
    const shot = await send('Page.captureScreenshot', { format, quality })
    if (!shot.result?.data) throw new Error('Screenshot eșuat')
    const buf = Buffer.from(shot.result.data, 'base64')
    writeFileSync(out, buf)
    console.log(`${out} (${Math.round(buf.length / 1024)} KB)`)
    ws.close()
  } catch (e) {
    console.error(e)
    process.exitCode = 1
  } finally {
    await stop()
  }
}
