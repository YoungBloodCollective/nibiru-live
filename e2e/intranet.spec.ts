import { expect, test } from '@playwright/test'

test.use({ geolocation: { latitude: 43.96532157590013, longitude: 28.6434502336859, accuracy: 5 }, permissions: ['geolocation'] })

test('telefon la teren: oferta de la admin, vizita verificată, punctele în profil și vizita în Rezultate', async ({ context }, info) => {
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
  await admin.getByRole('button', { name: 'Creează activare nouă' }).click()
  await expect(admin.getByTestId('reach')).toHaveText('1', { timeout: 30_000 })
  await admin.getByLabel('Numele activării').fill('Meci de padel')
  await admin.getByLabel('Minute minime').fill('1')
  await admin.getByRole('button', { name: 'Lansează activarea' }).click()
  await admin.getByRole('button', { name: 'Lansează acum' }).click()
  await expect(admin.getByRole('heading', { name: 'Activare live' })).toBeVisible()

  await phone.bringToFront()
  await phone.getByRole('button', { name: 'Acasă' }).click()
  const card = phone.locator('article').filter({ hasText: 'Meci de padel' })
  await expect(card.getByText('+50 puncte')).toBeVisible()
  await card.getByRole('button', { name: /Vezi oferta/ }).click()
  await expect(phone.getByText('Stai cel puțin 1 minut.')).toBeVisible()
  await phone.getByRole('button', { name: 'Înapoi' }).click()
  await expect(card.getByText('Folosită')).toBeVisible({ timeout: 20_000 })

  await phone.getByRole('button', { name: 'Profil' }).last().click()
  await expect(phone.getByText('Punctele tale').locator('..').getByText('50', { exact: true })).toBeVisible()
  await expect(phone.locator('#vizite').getByText('Meci de padel · BT')).toBeVisible()
  await admin.bringToFront()
  await expect(admin.getByText('Nicio activare live')).toBeVisible()
  await admin.locator('aside').getByRole('link', { name: 'Rezultate' }).click()
  await expect(admin.getByRole('heading', { name: 'Rezultate' })).toBeVisible()
  const row = admin.getByRole('row', { name: /Meci de padel/ })
  await expect(row.getByRole('cell').nth(3)).toHaveText('1')
  await expect(row).toContainText('Oprită la buget')
  expect(errors).toEqual([])
})
