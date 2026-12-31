import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { choose, expect, goByMenu, test, openPart } from './helpers/test'
import { commonWager } from './helpers/wager'
import { dropdown, pick } from '../e2e/helpers/pick'

/** Somebody leaves a wager that has started, and comes back. */

const PHONE = { width: 390, height: 844 }
test.use({ viewport: PHONE })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const dialog = (page: Page) => page.getByRole('dialog')

async function leave(page: Page): Promise<void> {
  await openPart(page, 'Details')
  await choose(page, 'Leave the wager')
  await dialog(page).getByRole('button', { name: 'Leave' }).click()
  await expect(page.getByText(/^You have left this wager/)).toBeVisible()
}

test('somebody leaves a wager, and can come back', async ({ page, address, openDevice }) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  await commonWager(page, other, address, 'It snows')

  await leave(other)

  await goByMenu(other, 'Wagers and predictions')
  await expect(other.getByText('Nothing matches this search.')).toBeVisible()
  await button(other, 'More filters').click()
  await pick(dropdown(other, 'Whose'), 'those that I have left')
  await expect(other.getByRole('link', { name: 'It snows' })).toBeVisible()

  await page.reload()
  await openPart(page, 'Details')
  await expect(page.getByText('Has left the wager')).toBeVisible()

  // Still asked about the result
  await button(page, 'Resolve').click()
  await button(page, 'Yes').click()
  await button(page, 'Propose').click()
  await expect(button(page, 'Withdraw the proposal')).toBeVisible()
  await other.goto('/')
  await expect(other.getByRole('region', { name: 'Do you agree?' })).toBeVisible()
  await other.getByRole('link', { name: 'It snows' }).click()
  await button(other, 'Answer the question').click()
  await expect(button(other, 'Agree')).toBeVisible()
  await button(other, 'See the whole wager').click()

  await button(other, 'Come back').click()
  await expect(other.getByText('You are back in the wager.')).toBeVisible()
  await goByMenu(other, 'Wagers and predictions')
  await expect(other.getByRole('link', { name: 'It snows' })).toBeVisible()
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('leaving works for everybody on a phone', async ({ page, address, openDevice }) => {
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width).toBeLessThanOrEqual(PHONE.width)
    }
    const other = await openDevice()
    await commonWager(page, other, address, 'It snows')
    await leave(page)
    await expect(dialog(page)).toBeHidden()
    await check()
    await page.goto('/wagers#is:left')
    await expect(page.getByRole('link', { name: /It snows/ })).toBeVisible()
    await check()
  })
})
