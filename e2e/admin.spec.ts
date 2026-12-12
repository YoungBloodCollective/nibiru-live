import { expect, test } from '@playwright/test'

test.use({ geolocation: { latitude: 43.96532157590013, longitude: 28.6434502336859, accuracy: 5 }, permissions: ['geolocation'] })

test('admin: vede telefonul real în zonă, lansează activarea, telefonul o primește, ștergerea o scoate de pe telefon', async ({ context }, info) => {
  test.skip(info.project.name !== 'desktop', 'adminul e pe laptop')
  const errors: string[] = []
  const admin = await context.newPage()
  const phone = await context.newPage()
  for (const p of [admin, phone]) {
    p.on('pageerror', e => errors.push(e.message))
    p.on('console', m => { if (m.type() === 'error' && !m.text().includes('7790')) errors.push(m.text()) })
  }
  await admin.goto('/?admin&prag=1&releu=nibiru-test.invalid#a1')
  await expect(admin.getByRole('heading', { name: 'Live Dashboard' })).toBeVisible()
  await expect(admin.locator('aside')).toContainText('Orbita Nibiru')
  await expect(admin.getByTestId('zone-now')).toHaveText('—')

  await phone.goto('/?profil=ana')
  await phone.getByRole('button', { name: 'Gașcă' }).click()
  await phone.getByRole('button', { name: 'Pornește locația' }).click()
  await expect(admin.getByTestId('zone-now')).toHaveText('1', { timeout: 30_000 })
  await expect(admin.locator('header [data-slot=badge]', { hasText: 'Live' })).toBeVisible()
  await expect(admin.getByText('Nicio activare live')).toBeVisible()

  await admin.getByRole('button', { name: 'Creează activare nouă' }).click()
  await expect(admin.getByRole('heading', { name: 'Activare nouă' })).toBeVisible()
  await admin.getByLabel('Numele activării').fill('Meci de padel cu BT')
  await expect(admin.getByTestId('reach')).toHaveText('1')
  await admin.getByRole('button', { name: 'Lansează activarea' }).click()
  await admin.getByRole('button', { name: 'Lansează acum' }).click()
  await expect(admin.getByRole('heading', { name: 'Activare live' })).toBeVisible()
  const id = await admin.evaluate(() => JSON.parse(localStorage.getItem('nibiru-live:admin:v3')!).state.offers[0].offer.id as string)
  expect(id).toMatch(/^AC-\d{4}$/)
  const phoneHas = () => phone.evaluate(i => i in (JSON.parse(localStorage.getItem('nibiru-live:intranet:ana') ?? '{"state":{"offers":{}}}').state.offers ?? {}), id)
  await expect.poll(phoneHas).toBe(true)
  const received = admin.locator('[data-slot=card]', { has: admin.getByText('Au primit notificarea', { exact: true }) }).locator('.admin-kpi')
  await expect(received).toHaveText('1')

  await admin.getByRole('button', { name: 'Șterge activarea' }).click()
  await admin.getByRole('button', { name: 'Da, șterg' }).click()
  await expect(admin.getByText('Nicio activare live')).toBeVisible()
  await expect.poll(phoneHas).toBe(false)
  await admin.locator('aside').getByRole('link', { name: 'Rezultate' }).click()
  await expect(admin.getByText('Nicio activare încheiată azi')).toBeVisible()
  expect(errors).toEqual([])
})
