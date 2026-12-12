import { expect, test } from '@playwright/test'

test.use({ geolocation: { latitude: 43.96532157590013, longitude: 28.6434502336859, accuracy: 5 }, permissions: ['geolocation'] })

test('telefon la teren: oferta de la admin, vizita verificată, stelele în profil și vizita în admin', async ({ context }, info) => {
  test.skip(info.project.name !== 'mobil', 'telefonul e pe mobil')
  const errors: string[] = []
  const phone = await context.newPage()
  const admin = await context.newPage()
  for (const p of [admin, phone]) {
    p.on('pageerror', e => errors.push(e.message))
    p.on('console', m => { if (m.type() === 'error' && !m.text().includes('7790')) errors.push(m.text()) })
  }
  await phone.goto('/?profil=ioana')
  await expect(phone.getByRole('heading', { name: /Oferte pentru tine/ })).toBeVisible()
  await phone.getByRole('button', { name: 'Gașcă' }).click()
  await phone.getByRole('button', { name: 'Pornește locația' }).click()
  await expect(phone.getByRole('heading', { name: /Ești\s*în joc/ })).toBeVisible()
  await phone.getByRole('button', { name: 'Închide' }).click()

  await admin.goto('/?admin&prag=1&releu=nibiru-test.invalid#a2')
  await expect(admin.getByTestId('reach')).toHaveText('1', { timeout: 30_000 })
  await admin.getByLabel('Text scurt').fill('Meci de padel')
  await admin.getByLabel('Minute de vizită').fill('1')
  await admin.getByRole('button', { name: 'Trimite oferta' }).click()
  await admin.getByRole('button', { name: 'Trimite acum' }).click()
  await expect(admin.getByText('Oferta a plecat')).toBeVisible()

  await phone.bringToFront()
  await phone.getByRole('button', { name: 'Acasă' }).click()
  const card = phone.locator('article').filter({ hasText: 'Meci de padel' })
  await expect(card.getByText('+50 stele')).toBeVisible()
  await card.getByRole('button', { name: /Vezi oferta/ }).click()
  await expect(phone.getByText('Stai cel puțin 1 minut.')).toBeVisible()
  await phone.getByRole('button', { name: 'Înapoi' }).click()
  await expect(card.getByText('Folosită')).toBeVisible({ timeout: 20_000 })

  await phone.getByRole('button', { name: 'Profil' }).last().click()
  await expect(phone.getByText('Stelele tale').locator('..').getByText('50', { exact: true })).toBeVisible()
  await expect(phone.locator('#vizite').getByText('Meci de padel · BT')).toBeVisible()
  await admin.bringToFront()
  await admin.locator('aside').getByRole('link', { name: 'Rezultate' }).click()
  const came = admin.getByText(/vizite verificate, minimum/).locator('../..').locator('.admin-heading')
  await expect(came).toHaveText('1')
  expect(errors).toEqual([])
})
