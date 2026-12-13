import { expect, test } from '@playwright/test'
import { nav } from './helpers'
// @ts-expect-error server JS module
import { startRelay } from '../server/relay/index.mjs'

test('al patrulea din gașcă: prietenul fără internet ajunge la cel de departe prin telefonul care are internet', async ({ browser }, info) => {
  test.skip(info.project.name !== 'mobil', 'gașca se testează pe telefon')
  const relay = await startRelay({ port: 0, send: null })
  const cloud = `ws://127.0.0.1:${relay.port}`
  const festival = await browser.newContext({ ...info.project.use })
  const departe = await browser.newContext({ ...info.project.use })
  const ana = await festival.newPage()
  const bogdan = await festival.newPage()
  const radu = await departe.newPage()

  await ana.goto(`/?clasic&profil=ana-i&cloud=${encodeURIComponent(cloud)}`)
  await nav(ana, 'Gașca')
  await ana.getByPlaceholder('ex. Andrei').fill('Ana')
  await ana.getByRole('button', { name: 'Fă o gașcă nouă' }).click()
  const code = (await ana.locator('.code').getAttribute('aria-label'))!.split(': ')[1]

  for (const [p, nick, extra] of [[bogdan, 'Bogdan', ''], [radu, 'Radu', `&cloud=${encodeURIComponent(cloud)}`]] as const) {
    await p.goto(`/?clasic&profil=${nick.toLowerCase()}-i${extra}`)
    await nav(p, 'Gașca')
    await p.getByPlaceholder('ex. Andrei').fill(nick)
    await p.getByRole('button', { name: 'Am un cod' }).click()
    await p.getByLabel('Codul gășcii').fill(code)
    await p.getByRole('button', { name: 'Intră în gașcă' }).click()
  }

  await bogdan.getByLabel('Mesaj către gașcă').fill('Sunt la scenă, fără internet')
  await bogdan.getByLabel('Mesaj către gașcă').press('Enter')
  await expect(radu.locator('.msg').filter({ hasText: 'Sunt la scenă, fără internet' })).toContainText('Bogdan', { timeout: 20_000 })

  await radu.getByLabel('Mesaj către gașcă').fill('Vin și eu în 20 de minute')
  await radu.getByLabel('Mesaj către gașcă').press('Enter')
  await expect(bogdan.locator('.msg').filter({ hasText: 'Vin și eu în 20 de minute' })).toContainText('Radu', { timeout: 20_000 })

  await festival.close()
  await departe.close()
  await relay.close()
})
