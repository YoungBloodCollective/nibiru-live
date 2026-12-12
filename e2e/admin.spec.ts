import { expect, test } from '@playwright/test'

test.use({ geolocation: { latitude: 43.96532157590013, longitude: 28.6434502336859, accuracy: 5 }, permissions: ['geolocation'] })

test('admin: vede telefonul real în zonă, trimite oferta, telefonul o primește', async ({ context }, info) => {
  test.skip(info.project.name !== 'desktop', 'adminul e pe laptop')
  const errors: string[] = []
  const admin = await context.newPage()
  const phone = await context.newPage()
  for (const p of [admin, phone]) {
    p.on('pageerror', e => errors.push(e.message))
    p.on('console', m => { if (m.type() === 'error' && !m.text().includes('7790')) errors.push(m.text()) })
  }
  await admin.goto('/?admin&prag=1&releu=nibiru-test.invalid#a1')
  await expect(admin.getByRole('heading', { name: 'Terenul de padel BT' })).toBeVisible()
  await expect(admin.getByTestId('zone-now')).toHaveText('—')

  await phone.goto('/?profil=ana')
  await phone.getByRole('button', { name: 'Gașcă' }).click()
  await phone.getByRole('button', { name: 'Pornește locația' }).click()
  await expect(admin.getByTestId('zone-now')).toHaveText('1', { timeout: 30_000 })
  await expect(admin.locator('header [data-slot=badge]', { hasText: 'Live' })).toBeVisible()

  await admin.locator('aside').getByRole('link', { name: 'Ofertă nouă' }).click()
  await admin.getByLabel('Text scurt').fill('Meci de padel cu BT')
  await expect(admin.getByTestId('reach')).toHaveText('1')
  await admin.getByRole('button', { name: 'Trimite oferta' }).click()
  await admin.getByRole('button', { name: 'Trimite acum' }).click()
  await expect(admin.getByText('Oferta a plecat')).toBeVisible()
  const id = await admin.evaluate(() => JSON.parse(localStorage.getItem('nibiru-live:admin:v2')!).state.offers[0].offer.id as string)
  expect(id).toMatch(/^OF-\d{4}$/)
  await expect(admin.getByText('Notificări rămase azi').locator('..').getByText('4', { exact: true })).toBeVisible()

  await expect.poll(() => phone.evaluate(() => localStorage.getItem('nibiru-live:intranet:ana') ?? '')).toContain(id)

  await admin.getByRole('button', { name: 'Vezi rezultatul' }).click()
  await expect(admin.getByRole('heading', { name: 'Meci de padel cu BT' })).toBeVisible()
  const received = admin.getByText('au primit notificarea').locator('../..').locator('.admin-heading')
  await expect(received).toHaveText('1')
  expect(errors).toEqual([])
})
