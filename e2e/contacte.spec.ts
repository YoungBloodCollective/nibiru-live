import { expect, test } from '@playwright/test'

test.use({ geolocation: { latitude: 43.96532157590013, longitude: 28.6434502336859, accuracy: 5 }, permissions: ['geolocation'] })

test('contact nou prin link: conversația 1:1 apare la amândoi, separat de gașcă', async ({ context }, info) => {
  test.skip(info.project.name !== 'mobil', 'telefonul e pe mobil')
  const errors: string[] = []
  const ana = await context.newPage()
  const radu = await context.newPage()
  for (const p of [ana, radu]) {
    p.on('pageerror', e => errors.push(e.message))
    p.on('console', m => { if (m.type() === 'error' && !m.text().includes('7790')) errors.push(m.text()) })
  }
  await ana.goto('/?profil=ana-c')
  await ana.getByRole('button', { name: 'Gașcă' }).click()
  await ana.getByRole('button', { name: 'Pornește locația' }).click()
  await ana.getByRole('button', { name: 'Închide' }).click()
  await expect(ana.getByText('Aici apar conversațiile 1:1')).toBeVisible()
  await ana.getByRole('button', { name: 'Contact nou', exact: true }).click()
  await ana.getByLabel('Cum te cheamă?').fill('Ana')
  await ana.getByRole('button', { name: 'Arată codul meu' }).click()
  await expect(ana.getByRole('img', { name: /Codul tău de contact/ })).toBeVisible()
  const payload = await ana.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('nibiru-live:gasca:ana-c')!).state
    return `NIBIRU-CONTACT|${s.invites.at(-1).replace('-', '')}|${s.profile.id}|${s.profile.nick}`
  })

  await radu.goto(`/?profil=radu-c&contact=${encodeURIComponent(payload)}`)
  await radu.getByLabel('Cum te cheamă?').fill('Radu')
  await radu.getByRole('button', { name: 'Adaugă pe Ana' }).click()
  await radu.getByLabel('Mesaj', { exact: true }).fill('Salut, ne vedem la scenă?')
  await radu.getByRole('button', { name: 'Trimite' }).click()

  await ana.bringToFront()
  const ping = ana.getByTestId('chat-ping')
  await expect(ping).toContainText('Radu', { timeout: 15_000 })
  await expect(ping).toContainText('Salut, ne vedem la scenă?')
  await expect(ping).toContainText('Mesaj direct')
  const box = await ping.boundingBox()
  expect(box!.y).toBeLessThan(120)
  await ping.click()
  await expect(ping).toBeHidden()
  await expect(ana.getByText('Salut, ne vedem la scenă?')).toBeVisible()
  await ana.getByLabel('Mesaj', { exact: true }).fill('Da, vin')
  await ana.getByRole('button', { name: 'Trimite' }).click()
  await ana.getByRole('button', { name: 'Înapoi' }).click()
  await expect(ana.getByRole('button', { name: /Radu/ })).toContainText('Da, vin')

  await radu.bringToFront()
  await expect(radu.getByText('Da, vin')).toBeVisible({ timeout: 15_000 })
  expect(errors).toEqual([])
})
