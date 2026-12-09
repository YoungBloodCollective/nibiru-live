import { expect, test, type Page } from '@playwright/test'

function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  return errors
}

const nav = (page: Page, name: string) => page.locator('.bottomnav, .topnav').getByRole('button', { name: new RegExp(name) }).click()

async function openPlace(page: Page, query: string, name = query) {
  await nav(page, 'Hartă')
  const card = page.locator('.sheet').first()
  if (await card.isVisible()) await card.locator('.sheet-close').click()
  const search = page.getByPlaceholder('Caută o scenă, un stand, toalete…')
  if (!(await search.isVisible())) await page.getByRole('button', { name: 'Explorează' }).click()
  await search.fill(query)
  await page.locator('.explore-list button').filter({ hasText: name }).first().click()
  await expect(page.locator('.sheet .sheet-title').first()).toHaveText(name)
}

test('fluxul de demo: scenă, sponsor, food, activitate, plan', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  await expect(page.locator('.stage canvas')).toBeVisible()

  await openPlace(page, 'main stage', 'Main Stage')
  const card = page.locator('.sheet').first()
  await expect(card).toContainText('Nova Kid')
  await expect(card).toContainText('Supernova Club')
  await card.getByRole('button', { name: /Pune reminder/ }).click()
  await expect(page.locator('.snack')).toHaveText('Reminder setat pentru 22:15.')

  await nav(page, 'Plan')
  await expect(page.locator('.panel')).toContainText('Supernova Club')

  await openPlace(page, 'takis', 'Takis')
  await page.getByRole('button', { name: 'Începe provocarea' }).click()
  await page.getByRole('button', { name: 'Învârte' }).click()
  await expect(page.locator('.sheet.challenge')).toContainText('NIBIRU-10', { timeout: 15_000 })
  await page.locator('.sheet.challenge').getByRole('button', { name: 'Am înțeles' }).click()

  await openPlace(page, 'august rumenit', 'August Rumenit')
  await page.getByRole('button', { name: 'Precomandă' }).click()
  const order = page.locator('.sheet.challenge')
  await order.getByRole('button', { name: /^Adaugă / }).first().click()
  await expect(order).toContainText('Plătești la stand')
  await order.getByRole('button', { name: 'Confirmă comanda' }).click()
  await expect(page.locator('.snack')).toHaveText(/^Comandă confirmată\. Ridici la \d\d:\d\d\.$/)

  await openPlace(page, 'art area', 'Art Area')
  await page.locator('.sheet').first().getByRole('button', { name: 'Joacă' }).click()
  await page.locator('.sheet.challenge').getByRole('button', { name: 'Joacă' }).click()
  for (let i = 0; i < 3; i++) {
    await expect(page.locator('.quiz')).toContainText(`Întrebarea ${i + 1} din 3`)
    await page.locator('.quiz-options button').first().click()
  }
  await expect(page.locator('.reward')).toContainText('Scorul tău')
  await page.locator('.sheet.challenge').getByRole('button', { name: 'Am înțeles' }).click()

  await nav(page, 'Plan')
  const plan = page.locator('.panel')
  await expect(plan).toContainText('Supernova Club')
  await expect(plan).toContainText('NIBIRU-10')
  await expect(plan).toContainText('August Rumenit')
  await expect(plan).toContainText('Quiz Galaxia')

  await page.reload()
  await expect(page.locator('.panel')).toContainText('NIBIRU-10')
  await expect(page.locator('.panel')).toContainText('Supernova Club')

  expect(errors).toEqual([])
})

test('deep link deschide cardul scenei', async ({ page }) => {
  await page.goto('/#/poi/nib-155')
  await expect(page.locator('.sheet .sheet-title').first()).toHaveText('Main Stage')
  await page.goto('/#/poi/nu-exista')
  await expect(page.locator('.snack')).toHaveText('Locul nu există pe hartă.')
})

test('fallback fără WebGL: poster și listă', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/?nogl')
  await expect(page.locator('.fallback-poster figcaption')).toHaveText('Hartă 2D')
  await expect(page.locator('.fallback-poster img')).toHaveJSProperty('complete', true)
  expect(await page.locator('.fallback-poster img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1200)
  await expect(page.getByText('Harta 3D nu este disponibilă pe acest dispozitiv.')).toBeVisible()
  await page.locator('.fallback-list button').first().click()
  await expect(page.locator('.sheet .sheet-title').first()).toBeVisible()
  expect(errors).toEqual([])
})

test('layoutul se potrivește ecranului', async ({ page }, info) => {
  await page.goto('/')
  await expect(page.locator('.stage canvas')).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  expect(overflow).toBe(false)
  if (info.project.name === 'desktop') {
    await expect(page.locator('.explore-embedded')).toBeVisible()
    await expect(page.locator('.topnav')).toBeVisible()
    await expect(page.locator('.bottomnav')).toHaveCount(0)
    const map = await page.locator('.stage').boundingBox()
    expect(map?.width).toBeGreaterThanOrEqual(500)
  } else {
    await expect(page.locator('.bottomnav')).toBeVisible()
    await expect(page.locator('.ticker .tick')).toHaveCount(3)
  }
})
