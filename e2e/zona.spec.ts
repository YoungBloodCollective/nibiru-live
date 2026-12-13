import { expect, test } from '@playwright/test'

test.use({ geolocation: { latitude: 43.9626369180597, longitude: 28.645370921834832, accuracy: 5 }, permissions: ['geolocation'] })

test('activare pe zona The Fool: telefonul din The Fool o vede la „lângă tine”, deși e la 334 m de stand', async ({ context }, info) => {
  test.skip(info.project.name !== 'mobil', 'telefonul e pe mobil')
  const phone = await context.newPage()
  const admin = await context.newPage()
  await phone.goto('/?profil=fool-z')
  await phone.getByRole('button', { name: 'Gașcă' }).click()
  await phone.getByRole('button', { name: 'Pornește locația' }).click()
  await phone.getByRole('button', { name: 'Închide' }).click()

  await admin.goto('/?admin&prag=1&releu=nibiru-test.invalid#a2')
  await admin.getByRole('button', { name: 'Creează activare nouă' }).click()
  await admin.getByRole('radio', { name: 'The Fool' }).click()
  await expect(admin.getByTestId('reach')).toHaveText('1', { timeout: 30_000 })
  await admin.getByLabel('Numele activării').fill('Concurs la The Fool')
  await admin.getByRole('button', { name: 'Lansează activarea' }).click()
  await admin.getByRole('button', { name: 'Lansează acum' }).click()
  await expect(admin.getByRole('heading', { name: 'Activare live' })).toBeVisible()

  await phone.bringToFront()
  await phone.getByRole('button', { name: 'Acasă' }).click()
  const poster = phone.getByRole('button', { name: /Concurs la The Fool/ }).and(phone.locator(':not([data-testid=chat-ping])'))
  await expect(poster).toContainText('în zona ta', { timeout: 20_000 })
  await expect(phone.getByRole('heading', { name: /Activări\s*pentru tine/ })).toHaveCount(0)
})
