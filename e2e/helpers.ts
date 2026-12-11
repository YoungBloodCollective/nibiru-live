import { expect, type FrameLocator, type Page } from '@playwright/test'

type Root = Page | FrameLocator

export const nav = (page: Root, name: string) => page.locator('.bottomnav, .topnav').getByRole('button', { name: new RegExp(name) }).click()

export async function openPlace(page: Root, query: string, name = query) {
  await nav(page, 'Hartă')
  const card = page.locator('.sheet').first()
  if (await card.isVisible()) await card.locator('.sheet-close').click()
  const search = page.getByPlaceholder('Caută o scenă, un stand, toalete…')
  if (!(await search.isVisible())) await page.getByRole('button', { name: 'Explorează' }).click()
  await search.fill(query)
  await page.locator('.explore-list button').filter({ hasText: name }).first().click()
  await expect(page.locator('.sheet .sheet-title').first()).toHaveText(name)
}
