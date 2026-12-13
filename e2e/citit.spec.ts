import { expect, test } from '@playwright/test'
// @ts-expect-error server JS module
import { startRelay } from '../server/relay/index.mjs'

test('mesajul citit nu mai apare ca banner când redeschizi aplicația, deși releul îl retrimite', async ({ browser }, info) => {
  test.skip(info.project.name !== 'mobil', 'telefonul e pe mobil')
  const relay = await startRelay({ port: 0, send: null })
  const cloud = encodeURIComponent(`ws://127.0.0.1:${relay.port}`)
  const opts = { ...info.project.use, geolocation: { latitude: 43.96532157590013, longitude: 28.6434502336859, accuracy: 5 }, permissions: ['geolocation'] }
  const ana = await (await browser.newContext(opts)).newPage()
  const radu = await (await browser.newContext(opts)).newPage()
  await ana.goto(`/?profil=ana-r&cloud=${cloud}`)
  await ana.getByRole('button', { name: 'Gașcă' }).click()
  await ana.getByRole('button', { name: 'Pornește locația' }).click()
  await ana.getByRole('button', { name: 'Închide' }).click()
  await ana.getByRole('button', { name: 'Contact nou', exact: true }).click()
  await ana.getByLabel('Cum te cheamă?').fill('Ana')
  await ana.getByRole('button', { name: 'Arată codul meu' }).click()
  const payload = await ana.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('nibiru-live:gasca:ana-r')!).state
    return `NIBIRU-CONTACT|${s.invites.at(-1).replace('-', '')}|${s.profile.id}|${s.profile.nick}`
  })
  await ana.getByRole('button', { name: 'Înapoi' }).click()
  await ana.getByRole('button', { name: 'Acasă' }).click()

  await radu.goto(`/?profil=radu-r&cloud=${cloud}&contact=${encodeURIComponent(payload)}`)
  await radu.getByLabel('Cum te cheamă?').fill('Radu')
  await radu.getByRole('button', { name: 'Adaugă pe Ana' }).click()
  await radu.getByLabel('Mesaj', { exact: true }).fill('Ne vedem la The Fool')
  await radu.getByRole('button', { name: 'Trimite' }).click()

  const ping = ana.getByTestId('chat-ping')
  await expect(ping).toContainText('Ne vedem la The Fool', { timeout: 20_000 })
  await ping.click()
  await expect(ana.getByText('Ne vedem la The Fool')).toBeVisible()
  await ana.getByRole('button', { name: 'Înapoi' }).click()
  await ana.getByRole('button', { name: 'Acasă' }).click()

  await ana.addInitScript(() => {
    const w = window as unknown as { pinged: string[] }
    w.pinged = []
    new MutationObserver(() => { const el = document.querySelector('[data-testid=chat-ping]'); if (el) w.pinged.push(el.textContent ?? '') }).observe(document, { childList: true, subtree: true })
  })
  await ana.reload()
  await expect(ana.getByRole('heading', { name: /Activări\s*lângă tine/ })).toBeVisible()
  await ana.waitForTimeout(6000)
  expect(await ana.evaluate(() => (window as unknown as { pinged: string[] }).pinged)).toEqual([])
  await relay.close()
})
