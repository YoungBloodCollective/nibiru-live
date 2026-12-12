import { expect, test } from '@playwright/test'
import { nav } from './helpers'

test.use({
  permissions: ['microphone'],
  launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] },
})

test('gașca: doi prieteni se văd, își scriu și primesc anunțul organizatorului', async ({ context }, info) => {
  test.skip(info.project.name !== 'mobil', 'gașca se testează pe telefon')
  const errors: string[] = []
  const ana = await context.newPage()
  const bogdan = await context.newPage()
  for (const p of [ana, bogdan]) {
    p.on('pageerror', e => errors.push(e.message))
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  }
  await ana.goto('/?clasic&profil=ana')
  await nav(ana, 'Gașca')
  await ana.getByPlaceholder('ex. Andrei').fill('Ana')
  await ana.getByRole('button', { name: 'Fă o gașcă nouă' }).click()
  const code = (await ana.locator('.code').getAttribute('aria-label'))!.split(': ')[1]
  expect(code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/)

  await bogdan.goto('/?clasic&profil=bogdan')
  await nav(bogdan, 'Gașca')
  await bogdan.getByPlaceholder('ex. Andrei').fill('Bogdan')
  await bogdan.getByRole('button', { name: 'Am un cod' }).click()
  await bogdan.getByLabel('Codul gășcii').fill(code)
  await bogdan.getByRole('button', { name: 'Intră în gașcă' }).click()

  await expect(ana.locator('.members')).toContainText('Bogdan')
  await expect(bogdan.locator('.members')).toContainText('Ana')
  await expect(ana.locator('.status-line')).toContainText('1 legătură')

  await bogdan.getByRole('button', { name: 'Sunt la Main Stage' }).click()
  await bogdan.getByLabel('Mesaj către gașcă').fill('Salut Ana')
  await bogdan.getByLabel('Mesaj către gașcă').press('Enter')
  await expect(ana.locator('.msg').filter({ hasText: 'Salut Ana' })).toContainText('Bogdan')
  await expect(bogdan.locator('.msg-mine').filter({ hasText: 'Salut Ana' })).toContainText('trimis')
  await expect(ana.locator('.members')).toContainText(/[1-9]\d+ m/)

  await bogdan.getByRole('button', { name: 'Trimite unde sunt' }).click()
  await expect(ana.locator('.msg-map').last()).toHaveText('Lângă Main Stage')

  const talk = bogdan.getByRole('button', { name: 'Ține apăsat ca să trimiți un mesaj vocal' })
  await talk.hover()
  await bogdan.mouse.down()
  await expect(talk).toHaveText(/\d\/10 s/)
  await bogdan.waitForTimeout(1600)
  await bogdan.mouse.up()
  await expect(bogdan.locator('.msg-mine .voice-play')).toHaveCount(1)
  const heard = ana.locator('.msg', { hasText: 'Bogdan' }).locator('.voice-play')
  await expect(heard).toHaveCount(1)
  await expect(heard).toContainText(/[12] s/)
  await expect(ana.locator('.voice-ico.on')).toHaveCount(1)

  await bogdan.getByRole('button', { name: 'Mai mult' }).click()
  await bogdan.getByRole('button', { name: 'Cozi mici acum la standurile food.' }).click()
  await expect(ana.locator('.announce')).toContainText('Cozi mici acum la standurile food.')
  await expect(bogdan.locator('.announce')).toHaveCount(0)

  await ana.getByRole('button', { name: 'Închide anunțul' }).click()
  await expect(ana.locator('.status-line')).toContainText('1 din gașca ta e în rază')
  await bogdan.getByRole('button', { name: 'Ieși din gașcă' }).click()
  await bogdan.getByRole('button', { name: 'Ies', exact: true }).click()
  await expect(ana.locator('.members')).toHaveCount(0)
  await expect(ana.locator('.invite-card')).toBeVisible()
  await ana.reload()
  await nav(ana, 'Gașca')
  await expect(ana.locator('.members')).toHaveCount(0)
  await ana.getByRole('button', { name: 'Ieși din gașcă' }).click()
  await ana.getByRole('button', { name: 'Rămân' }).click()
  await expect(ana.locator('.code')).toHaveCount(1)
  await ana.getByRole('button', { name: 'Ieși din gașcă' }).click()
  await ana.getByRole('button', { name: 'Ies', exact: true }).click()
  await expect(ana.getByRole('button', { name: 'Fă o gașcă nouă' })).toBeVisible()
  await expect(ana.locator('.code')).toHaveCount(0)

  expect(errors).toEqual([])
})

test('locația merge live: pasul lui Ana se vede la Bogdan', async ({ browser }, info) => {
  test.skip(info.project.name !== 'mobil', 'gașca se testează pe telefon')
  const start = { latitude: 44.4268, longitude: 26.1025, accuracy: 5 }
  const context = await browser.newContext({ ...info.project.use, permissions: ['geolocation'], geolocation: start })
  const ana = await context.newPage()
  const bogdan = await context.newPage()
  await ana.goto('/?clasic&profil=ana2')
  await nav(ana, 'Gașca')
  await ana.getByPlaceholder('ex. Andrei').fill('Ana')
  await ana.getByRole('button', { name: 'Fă o gașcă nouă' }).click()
  const code = (await ana.locator('.code').getAttribute('aria-label'))!.split(': ')[1]
  await bogdan.goto('/?clasic&profil=bogdan2')
  await nav(bogdan, 'Gașca')
  await bogdan.getByPlaceholder('ex. Andrei').fill('Bogdan')
  await bogdan.getByRole('button', { name: 'Am un cod' }).click()
  await bogdan.getByLabel('Codul gășcii').fill(code)
  await bogdan.getByRole('button', { name: 'Intră în gașcă' }).click()
  await expect(bogdan.locator('.members')).toContainText('Ana')
  const anaPos = () => bogdan.evaluate(() => {
    const key = Object.keys(localStorage).find(k => k.includes('gasca') && k.includes('bogdan2'))!
    const friends = JSON.parse(localStorage.getItem(key)!).state.friends as Record<string, { nick: string; pos: [number, number] }>
    return Object.values(friends).find(f => f.nick === 'Ana')?.pos ?? null
  })
  await expect.poll(anaPos).not.toBeNull()
  const before = (await anaPos())!
  await context.setGeolocation({ ...start, longitude: start.longitude + 0.0005 })
  await expect.poll(async () => ((await anaPos()) ?? before)[0] - before[0], { timeout: 15000 }).toBeGreaterThan(30)
  await context.close()
})
