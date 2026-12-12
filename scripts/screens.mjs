import { spawn, execSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright'

const PORT = 4181
const BASE = `http://localhost:${PORT}`
const OUT = resolve(process.argv.find(a => a.startsWith('--out='))?.slice(6) ?? `exports/ecrane-${new Date().toISOString().slice(0, 10)}`)
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars', '--allow-file-access-from-files']
const sleep = ms => new Promise(r => setTimeout(r, ms))
const shots = []
const failed = []

if (!process.argv.includes('--no-build')) execSync('npm run build', { stdio: 'inherit' })
rmSync(OUT, { recursive: true, force: true })
const preview = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' })
for (let i = 0; i < 40; i++) { await sleep(500); if (await fetch(BASE).then(r => r.ok).catch(() => false)) break }
const browser = await chromium.launch({ channel: 'chrome', args: ARGS })

const counters = {}
function camera(device, page) {
  mkdirSync(join(OUT, device), { recursive: true })
  return async (slug, title, note, settle = 600) => {
    counters[device] = (counters[device] ?? 0) + 1
    const file = `${String(counters[device]).padStart(2, '0')}-${slug}.png`
    await sleep(settle)
    await page.screenshot({ path: join(OUT, device, file) })
    shots.push({ device, file: `${device}/${file}`, title, note })
    console.log(`${device}/${file}`)
  }
}

async function step(label, fn) {
  try { await fn() } catch (e) { failed.push(`${label}: ${e.message.split('\n')[0]}`); console.error(`EȘUAT ${label}: ${e.message.split('\n')[0]}`) }
}

const nav = (page, name) => page.locator('.bottomnav, .topnav').getByRole('button', { name: new RegExp(name) }).click()
const closeSheets = async page => { for (const b of await page.locator('.sheet-close:visible').all()) await b.click().catch(() => {}) }
async function poi(page, id) {
  await closeSheets(page)
  await page.evaluate(h => { location.hash = h }, `#/poi/${id}`)
  await page.locator('.sheet .sheet-title').first().waitFor()
}
async function search(page, query, name) {
  await nav(page, 'Hartă')
  await closeSheets(page)
  const box = page.getByPlaceholder('Caută o scenă, un stand, toalete…')
  if (!(await box.isVisible())) await page.getByRole('button', { name: 'Explorează' }).click()
  await box.fill(query)
  if (name) await page.locator('.explore-list button').filter({ hasText: name }).first().click()
}
async function ready(page, path) {
  await page.goto(path)
  await page.locator('.stage canvas, .fallback-poster').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  await sleep(3000)
}

async function mobile() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, permissions: ['microphone'], serviceWorkers: 'block', baseURL: BASE })
  const page = await ctx.newPage()
  const shot = camera('mobil', page)
  await ready(page, '/?profil=ana')

  await step('harta', async () => {
    await shot('harta-3d', 'Harta 3D', 'Ecranul de pornire: harta 3D, bara de filtre, ticker-ul „acum”, navigația de jos.')
    await page.getByRole('button', { name: '2D', exact: true }).click()
    await shot('harta-2d', 'Harta 2D', 'Aceeași hartă, văzută de sus.', 2000)
    await page.getByRole('button', { name: '3D', exact: true }).click()
    await sleep(1500)
  })
  await step('plan gol', async () => {
    await nav(page, 'Plan')
    await shot('plan-gol', 'Plan, gol', 'Planul înainte de orice acțiune: starea goală.')
  })
  await step('explorează', async () => {
    await nav(page, 'Hartă')
    await page.getByRole('button', { name: 'Explorează' }).click()
    await shot('exploreaza', 'Explorează', 'Lista tuturor locurilor, cu filtre pe categorii.')
    await page.getByPlaceholder('Caută o scenă, un stand, toalete…').fill('toalete')
    await shot('exploreaza-cautare', 'Explorează, căutare', 'Rezultatele pentru „toalete”.')
    await page.locator('.explore-list button').first().click()
    await page.locator('.sheet .sheet-title').first().waitFor()
    await shot('card-toalete', 'Card loc simplu (toalete)', 'Card pentru un loc fără conținut extra. Fără locație: „Nu știu încă unde ești”.', 1500)
  })
  await step('scenă', async () => {
    await poi(page, 'nib-155')
    await shot('card-scena', 'Card scenă', 'Main Stage: cine cântă acum, cine urmează, reminder, program.', 1500)
    await page.locator('.sheet').first().getByRole('button', { name: /Pune reminder/ }).click()
    await shot('card-scena-reminder', 'Reminder setat', 'Confirmarea (snack) după „Pune reminder”.', 300)
    await page.getByRole('button', { name: 'Vezi programul' }).click()
    await shot('program-scena', 'Programul scenei', 'Lista artiștilor de pe scenă, cu stele pentru reminder.')
  })
  await step('sponsor', async () => {
    await poi(page, 'nib-314')
    await shot('card-sponsor', 'Card sponsor cu provocare', 'Takis: provocarea cu roata și butonul Distribuie.', 1500)
    await page.getByRole('button', { name: 'Începe provocarea' }).click()
    await page.getByRole('button', { name: 'Învârte' }).waitFor()
    await shot('roata', 'Roata', 'Provocarea înainte de învârtire.')
    await page.getByRole('button', { name: 'Învârte' }).click()
    await page.locator('.sheet.challenge').getByText('NIBIRU-10').waitFor({ timeout: 15000 })
    await shot('roata-premiu', 'Premiu câștigat', 'Codul de reducere după roată.', 800)
    await page.locator('.sheet.challenge').getByRole('button', { name: 'Am înțeles' }).click()
  })
  await step('stampile', async () => {
    await poi(page, 'nib-003')
    await shot('card-stampile', 'Card sponsor cu ștampile', 'Turul Lidl: check-in la 3 standuri.', 1500)
    await page.getByRole('button', { name: 'Check-in la stand' }).click()
    await shot('stampila', 'Ștampilă primită', 'Progresul după primul check-in.', 1000)
    await page.keyboard.press('Escape')
  })
  await step('food', async () => {
    await search(page, 'august rumenit', 'August Rumenit')
    await shot('card-food', 'Card food', 'Stand de mâncare: coadă, meniu, precomandă.', 1500)
    await page.getByRole('button', { name: 'Precomandă' }).click()
    await shot('precomanda', 'Precomandă, meniul', 'Meniul standului, coș gol.')
    await page.locator('.sheet.challenge').getByRole('button', { name: /^Adaugă / }).first().click()
    await shot('precomanda-cos', 'Precomandă, coș', 'Coșul cu un produs și ora de ridicare.')
    await page.locator('.sheet.challenge').getByRole('button', { name: 'Confirmă comanda' }).click()
    await shot('comanda-confirmata', 'Comandă confirmată', 'Confirmarea după comandă.', 300)
  })
  await step('quiz', async () => {
    await poi(page, 'nib-091')
    await shot('card-activitate', 'Card activitate', 'Art Area: quiz, încercări, clasament.', 1500)
    await page.locator('.sheet').first().getByRole('button', { name: 'Joacă' }).click()
    await shot('quiz-start', 'Quiz, start', 'Regulile înainte de joc.')
    await page.locator('.sheet.challenge').getByRole('button', { name: 'Joacă' }).click()
    await shot('quiz-intrebare', 'Quiz, întrebare', 'Prima întrebare.')
    await page.locator('.quiz-options button').first().click()
    await shot('quiz-raspuns', 'Quiz, răspuns', 'Feedback corect / greșit.', 300)
    for (let i = 0; i < 2; i++) { await page.waitForTimeout(1600); await page.locator('.quiz-options button').first().click().catch(() => {}) }
    await page.locator('.reward').waitFor({ timeout: 10000 })
    await shot('quiz-scor', 'Quiz, scor', 'Scorul final.')
    await page.locator('.sheet.challenge').getByRole('button', { name: 'Clasament' }).click()
    await shot('clasament', 'Clasament', 'Clasamentul activității.')
    await page.locator('.sheet.challenge .sheet-close').click()
  })
  await step('basket', async () => {
    await poi(page, 'nib-145')
    await page.locator('.sheet').first().getByRole('button', { name: 'Joacă' }).click()
    await page.locator('.sheet.challenge').getByRole('button', { name: 'Joacă' }).click()
    await shot('joc-aruncari', 'Joc: aruncări la coș', 'Mini-jocul cu butonul „Aruncă”.', 1200)
    await page.locator('.sheet.challenge .sheet-close').click()
  })
  await step('rățuște', async () => {
    await poi(page, 'nib-205')
    await page.locator('.sheet').first().getByRole('button', { name: 'Joacă' }).click()
    await page.locator('.sheet.challenge').getByRole('button', { name: 'Joacă' }).click()
    await shot('joc-ratuste', 'Joc: Hook a Duck', 'Mini-jocul cu rățuște.', 800)
    await page.locator('.sheet.challenge .sheet-close').click()
  })
  await step('acum', async () => {
    await closeSheets(page)
    await nav(page, 'Acum')
    await shot('acum', 'Acum', 'Ce se întâmplă acum: scene, cozi, anunțuri.')
  })
  await step('plan', async () => {
    await nav(page, 'Plan')
    await shot('plan', 'Plan, plin', 'Reminder, cod câștigat, comandă, scor.')
  })
  await step('despre', async () => {
    await page.getByRole('button', { name: 'Despre Nibiru Live' }).click()
    await shot('despre', 'Despre', 'Ce e aplicația, ce e demo.')
    await page.getByRole('button', { name: 'Insights pentru organizatori' }).click()
    await shot('insights', 'Insights', 'Panoul pentru organizatori: cifre și ora demo.')
    await page.locator('.panel-close').click()
  })

  let code = ''
  await step('gașca', async () => {
    await nav(page, 'Gașca')
    await shot('gasca-start', 'Gașca, start', 'Prima intrare: nume, culoare, gașcă nouă sau cod.')
    await page.getByPlaceholder('ex. Andrei').fill('Ana')
    await page.getByRole('button', { name: 'Am un cod' }).click()
    await shot('gasca-cod', 'Gașca, am un cod', 'Intrarea cu codul primit de la un prieten.')
    await page.getByRole('button', { name: 'Înapoi' }).click()
    await page.getByRole('button', { name: 'Fă o gașcă nouă' }).click()
    code = (await page.locator('.code').getAttribute('aria-label')).split(': ')[1]
    await shot('gasca-noua', 'Gașca nouă', 'Gașca abia creată: codul de dat prietenilor, nimeni conectat.')
  })
  const bogdan = await ctx.newPage()
  await step('gașca plină', async () => {
    await ready(bogdan, '/?profil=bogdan')
    await nav(bogdan, 'Gașca')
    await bogdan.getByPlaceholder('ex. Andrei').fill('Bogdan')
    await bogdan.getByRole('button', { name: 'Am un cod' }).click()
    await bogdan.getByLabel('Codul gășcii').fill(code)
    await bogdan.getByRole('button', { name: 'Intră în gașcă' }).click()
    await page.locator('.members').getByText('Bogdan').waitFor()
    await page.getByRole('button', { name: 'Mai mult' }).click()
    await shot('gasca-mai-mult', 'Gașca, mai mult', 'Setări: prieteni simulați, redare voce, mod organizator, ieșire.')
    await page.locator('.gasca-more input[type=checkbox]').first().check()
    await page.getByRole('button', { name: 'Mai puțin' }).click()
    await bogdan.getByRole('button', { name: 'Sunt la Main Stage' }).click()
    await bogdan.getByLabel('Mesaj către gașcă').fill('Salut, am ajuns la Main Stage')
    await bogdan.getByLabel('Mesaj către gașcă').press('Enter')
    await page.getByRole('button', { name: 'Unde sunteți?' }).click()
    await sleep(6000)
    await bogdan.getByRole('button', { name: 'Trimite unde sunt' }).click()
    await sleep(1500)
    await page.locator('.msg').last().scrollIntoViewIfNeeded()
    await shot('gasca-chat', 'Gașca, chat', 'Membri cu distanță, mesaje, locație trimisă, răspunsuri.')
    const talk = bogdan.getByRole('button', { name: 'Ține apăsat ca să trimiți un mesaj vocal' })
    await talk.hover()
    await bogdan.mouse.down()
    await sleep(1500)
    const shotB = camera('mobil', bogdan)
    await shotB('gasca-inregistrare', 'Gașca, înregistrare voce', 'Butonul „Vorbește” ținut apăsat: secundele curg până la 10.', 0)
    await sleep(800)
    await bogdan.mouse.up()
    await page.locator('.msg .voice-play').last().waitFor()
    await page.locator('.msg').last().scrollIntoViewIfNeeded()
    await shot('gasca-vocal', 'Gașca, mesaj vocal', 'Mesajul vocal primit, redat automat.', 500)
    await bogdan.getByRole('button', { name: 'Mai mult' }).click()
    await bogdan.getByRole('button', { name: 'Cozi mici acum la standurile food.' }).click()
    await page.locator('.announce').waitFor()
    await shot('anunt-organizator', 'Anunț organizator', 'Bannerul primit de la organizator, fără internet.', 400)
    await page.getByRole('button', { name: 'Închide anunțul' }).click()
  })
  await step('harta cu prieteni', async () => {
    await nav(page, 'Hartă')
    await page.getByRole('button', { name: 'Recentrează harta' }).click()
    await page.locator('.snack').waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {})
    await shot('harta-prieteni', 'Harta cu gașca', 'Pinii prietenilor pe hartă.', 2500)
    await poi(page, 'nib-155')
    await shot('card-cu-distanta', 'Card cu distanță', 'Cardul când știm unde ești: distanță și minute pe jos.', 1200)
    await page.locator('.sheet').first().getByRole('button', { name: 'Mergi la' }).click()
    await shot('ruta', 'Rută pe hartă', 'Drumul până la scenă.', 3000)
  })
  await step('fallback', async () => {
    const p = await ctx.newPage()
    await p.goto('/?nogl')
    await p.locator('.fallback-poster img').waitFor()
    await camera('mobil', p)('fara-3d', 'Fără 3D', 'Telefoane fără WebGL: poster 2D și listă de locuri.', 1500)
    await p.close()
  })
  await ctx.close()
}

async function desktop() {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, serviceWorkers: 'block', baseURL: BASE })
  const page = await ctx.newPage()
  const shot = camera('desktop', page)
  await ready(page, '/')
  await step('desktop', async () => {
    await shot('acasa', 'Desktop, acasă', 'Explorează în stânga, harta în centru, Acum în dreapta.')
    await poi(page, 'nib-155')
    await shot('card-scena', 'Desktop, card scenă', 'Cardul unei scene pe desktop.', 1500)
    await page.getByRole('button', { name: 'Vezi programul' }).click()
    await shot('program', 'Desktop, program', 'Programul scenei.')
    await closeSheets(page)
    await nav(page, 'Plan')
    await shot('plan', 'Desktop, plan', 'Planul pe desktop.')
    await nav(page, 'Gașca')
    await shot('gasca', 'Desktop, gașca', 'Gașca pe desktop.')
    await page.getByRole('button', { name: 'Despre Nibiru Live' }).click()
    await shot('despre', 'Desktop, despre', 'Panoul Despre.')
  })
  await step('prezentare', async () => {
    await page.goto('/?prezentare')
    await page.frameLocator('.pres-phone iframe').locator('.bottomnav').waitFor()
    await shot('prezentare', 'Mod prezentare', 'Pentru pitch: telefonul în centru, standul, sponsorul și organizatorul în jur.', 4000)
    await page.getByRole('button', { name: 'Circuitul datelor' }).click()
    await shot('prezentare-circuit', 'Circuitul datelor', 'Slide-ul cu fluxul datelor, deschis din prezentare.', 2500)
  })
  await step('slide', async () => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.goto('/?slide')
    await page.locator('.circuit-foot').waitFor()
    await shot('slide-circuit', 'Slide circuit (1920×1080)', 'Slide-ul pentru pitch.', 800)
  })
  await ctx.close()
}

const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
function sheet() {
  const day = new Date().toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' })
  const group = (device, label) => `<h2>${label}</h2><div class="grid ${device}">${shots.filter(s => s.device === device).map(s => `<figure><img src="${s.file}" alt=""><figcaption><b>${esc(s.file.split('/')[1].replace('.png', ''))}</b> ${esc(s.title)}<span>${esc(s.note)}</span></figcaption></figure>`).join('')}</div>`
  return `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>Nibiru Live, ecrane</title><style>
body{font:14px/1.45 -apple-system,Inter,sans-serif;margin:32px;color:#14102a}h1{margin:0 0 4px}p.sub{margin:0 0 24px;color:#666}h2{margin:32px 0 12px;break-before:page}
.grid{display:grid;gap:24px 18px}.mobil{grid-template-columns:repeat(4,1fr)}.desktop{grid-template-columns:repeat(2,1fr)}
figure{margin:0;break-inside:avoid}img{width:100%;border:1px solid #ddd;border-radius:10px;display:block}figcaption{margin-top:6px;font-size:12px}figcaption span{display:block;color:#666}
</style></head><body><h1>Nibiru Live, toate ecranele</h1><p class="sub">${day} · ${shots.length} capturi · mobil 390×844 @3x, desktop 1440×900 @2x. Textele sunt cele din aplicație; datele (artiști, meniuri, coduri) sunt de demo.</p>
${group('mobil', 'Mobil')}${group('desktop', 'Desktop și prezentare')}</body></html>`
}

try {
  await mobile()
  await desktop()
  writeFileSync(join(OUT, 'index.html'), sheet())
  const ctx = await browser.newContext()
  const p = await ctx.newPage()
  await p.goto(`file://${join(OUT, 'index.html')}`)
  await p.evaluate(async () => {
    for (const img of document.images) {
      await img.decode()
      const c = document.createElement('canvas')
      const k = Math.min(1, 900 / img.naturalWidth)
      c.width = Math.round(img.naturalWidth * k)
      c.height = Math.round(img.naturalHeight * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      img.src = c.toDataURL('image/jpeg', 0.85)
      await img.decode()
    }
  })
  await p.pdf({ path: join(OUT, 'ecrane.pdf'), format: 'A4', landscape: true, printBackground: true, margin: { top: '10mm', bottom: '10mm', left: '10mm', right: '10mm' } })
  await ctx.close()
} finally {
  await browser.close()
  preview.kill()
}
writeFileSync(join(OUT, 'ecrane.json'), JSON.stringify(shots, null, 2))
console.log(`\n${shots.length} capturi în ${OUT}`)
if (failed.length) { console.log(`\nEșuate (${failed.length}):\n${failed.join('\n')}`); process.exitCode = 1 }
