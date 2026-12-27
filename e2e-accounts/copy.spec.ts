import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, goByMenu, test } from './helpers/test'
import { commonWager } from './helpers/wager'

/** The own log of a wager goes on in a private copy. */

const PHONE = { width: 390, height: 844 }
test.use({ viewport: PHONE })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const dialog = (page: Page) => page.getByRole('dialog')
const tab = (page: Page, name: string) => page.getByRole('tab', { name })

async function makeCopy(page: Page): Promise<void> {
  await tab(page, 'Details').click()
  await button(page, 'Make my own copy').click()
  await dialog(page).getByRole('button', { name: 'Make a copy' }).click()
  await expect(page.getByText('This is your own copy. Only you see it.')).toBeVisible()
}

test('the log goes on in the copy, and back when that is deleted', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  await commonWager(page, other, address, 'It snows')
  await makeCopy(page)
  await expect(title(page)).toHaveText('It snows')
  await expect(page.getByText('Open prediction', { exact: true })).toBeVisible()
  await tab(page, 'Log').click()
  await expect(page.getByRole('listitem').filter({ hasText: 'Yes 71%' })).toHaveCount(2)

  await page.getByRole('link', { name: 'Open the wager' }).click()
  await expect(page.getByText(/only the copy counts for your score/)).toBeVisible()
  await expect(button(page, 'Resolve')).toBeVisible()
  await button(page, 'More').click()
  await expect(button(page, 'Add a private entry')).toBeHidden()
  await button(page, 'More').click()
  await page.reload()
  await page.getByRole('link', { name: 'Open my copy' }).click()

  // The user decides alone about the copy
  await button(page, 'Resolve').click()
  await button(page, 'Yes').click()
  await expect(page.getByRole('region', { name: 'Result' })).toContainText('Your score')
  await goByMenu(page, 'My statistics')
  await expect(page.getByText(/^1 result/)).toBeVisible()

  // Nobody else notices it
  await other.reload()
  await button(other, 'More').click()
  await expect(button(other, 'Add a private entry')).toBeVisible()
  await button(other, 'More').click()
  await expect(other.getByRole('region', { name: 'Result' })).toBeHidden()

  await page.goBack()
  await tab(page, 'Details').click()
  await button(page, 'Delete prediction').click()
  await expect(dialog(page)).toContainText('What you did not enter here goes back to the wager')
  await dialog(page).getByRole('button', { name: 'Delete' }).click()
  await goByMenu(page, 'Wagers and predictions')
  await page.getByRole('link', { name: 'It snows' }).click()
  await button(page, 'More').click()
  await expect(button(page, 'Add a private entry')).toBeVisible()
  await button(page, 'More').click()
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('the copy works for everybody on a phone', async ({ page, address, openDevice }) => {
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width).toBeLessThanOrEqual(PHONE.width)
    }
    const other = await openDevice()
    await commonWager(page, other, address, 'Donaudampfschiff'.repeat(9))
    await tab(page, 'Details').click()
    await button(page, 'Make my own copy').click()
    await expect(dialog(page).getByRole('button', { name: 'Make a copy' })).toBeVisible()
    await check()
    await dialog(page).getByRole('button', { name: 'Make a copy' }).click()
    await expect(page.getByText('This is your own copy. Only you see it.')).toBeVisible()
    await check()
    await page.getByRole('link', { name: 'Open the wager' }).click()
    await expect(page.getByRole('link', { name: 'Open my copy' })).toBeVisible()
    await check()
  })
})
