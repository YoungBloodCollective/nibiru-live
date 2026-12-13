import { expect, test } from '@playwright/test'

test.use({ geolocation: { latitude: 43.96532157590013, longitude: 28.6434502336859, accuracy: 5 }, permissions: ['geolocation'] })

test('telefon la teren: oferta de la admin, premiile pe card, vizita verificată în profil și în Rezultate', async ({ context }, info) => {
  test.skip(info.project.name !== 'mobil', 'telefonul e pe mobil')
  const errors: string[] = []
  const phone = await context.newPage()
  const admin = await context.newPage()
  for (const p of [admin, phone]) {
    p.on('pageerror', e => errors.push(e.message))
    p.on('console', m => { if (m.type() === 'error' && !m.text().includes('7790')) errors.push(m.text()) })
  }
  await phone.goto('/?profil=ioana')
  await expect(phone.getByRole('heading', { name: /Activări\s*lângă tine/ })).toBeVisible()
  await phone.getByRole('button', { name: 'Gașcă' }).click()
  await phone.getByRole('button', { name: 'Pornește locația' }).click()
  await expect(phone.getByRole('heading', { name: /Ești\s*în joc/ })).toBeVisible()
  await phone.getByRole('button', { name: 'Închide' }).click()

  await admin.goto('/?admin&prag=1&releu=nibiru-test.invalid#a2')
  await admin.getByRole('button', { name: 'Creează activare nouă' }).click()
  await expect(admin.getByTestId('reach')).toHaveText('1', { timeout: 30_000 })
  await admin.getByLabel('Numele activării').fill('Meci de padel')
  await admin.getByLabel('Premii', { exact: true }).fill('Tricou BT și o cafea')
  await phone.evaluate(() => {
    const w = window as unknown as { pings: { text: string; y: number }[] }
    w.pings = []
    new MutationObserver(() => {
      const el = document.querySelector('[data-testid=chat-ping]')
      if (el) w.pings.push({ text: el.textContent ?? '', y: el.getBoundingClientRect().y })
    }).observe(document.body, { childList: true, subtree: true, characterData: true })
  })
  await admin.getByRole('button', { name: 'Lansează activarea' }).click()
  await admin.getByRole('button', { name: 'Lansează acum' }).click()
  await expect(admin.getByRole('heading', { name: 'Activare live' })).toBeVisible()

  await phone.bringToFront()
  await phone.getByRole('button', { name: 'Acasă' }).click()
  await expect.poll(() => phone.evaluate(() => (window as unknown as { pings: { text: string; y: number }[] }).pings.some(p => p.text.includes('Activare nouă') && p.text.includes('Meci de padel') && p.y < 120))).toBe(true)
  const card = phone.getByRole('button', { name: /Meci de padel/ }).and(phone.locator(':not([data-testid=chat-ping])'))
  await expect(card).toContainText('Tricou BT și o cafea')
  await card.click()
  await expect(phone.getByText('Premiile le primești de la echipa BT, la stand.')).toBeVisible()
  await phone.getByRole('button', { name: 'Înapoi' }).click()
  await expect(card.getByText('Ai fost')).toBeVisible({ timeout: 20_000 })

  await phone.getByRole('button', { name: 'Profil' }).last().click()
  await expect(phone.locator('#vizite').getByText('Meci de padel · BT')).toBeVisible()
  await admin.bringToFront()
  const came = admin.locator('[data-slot=card]', { has: admin.getByText('Au venit', { exact: true }) }).locator('.admin-kpi')
  await expect(came).toHaveText('1')
  await admin.getByLabel('Notă nouă').fill('Coadă mare la teren')
  await admin.getByRole('button', { name: 'Adaugă' }).click()
  await admin.getByRole('button', { name: 'Închei acum' }).click()
  await admin.getByRole('button', { name: 'Da, închei' }).click()
  await admin.locator('aside').getByRole('link', { name: 'Rezultate' }).click()
  await expect(admin.getByRole('heading', { name: 'Rezultate' })).toBeVisible()
  const row = admin.getByRole('row', { name: /Meci de padel/ })
  await expect(row.getByRole('cell').nth(3)).toHaveText('1')
  await expect(admin.getByText('Coadă mare la teren')).toBeVisible()
  await expect(admin.getByText('Tricou BT și o cafea')).toBeVisible()
  expect(errors).toEqual([])
})
