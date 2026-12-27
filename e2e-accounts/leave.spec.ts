import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, goByMenu, test } from './helpers/test'
import { commonWager } from './helpers/wager'

/** Somebody leaves a wager that has started, and comes back. */

const PHONE = { width: 390, height: 844 }
test.use({ viewport: PHONE })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const dialog = (page: Page) => page.getByRole('dialog')
const tab = (page: Page, name: string) => page.getByRole('tab', { name })

async function leave(page: Page): Promise<void> {
  await tab(page, 'Details').click()
  await button(page, 'Leave the wager').click()
  await dialog(page).getByRole('button', { name: 'Leave' }).click()
  await expect(page.getByText(/^You have left this wager/)).toBeVisible()
}

test('a round goes on without whoever leaves, who can come back', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { bob } = await commonWager(page, other, address, 'It snows')

  // The round has nobody else, so it ends
  await button(page, 'More').click()
  await button(page, 'New round').click()
  await page.getByRole('spinbutton', { name: 'You bet at most' }).fill('10')
  await button(page, 'Propose the round').click()
  await expect(page.getByRole('region', { name: /^Waiting for/ })).toBeVisible()
  await other.reload()
  await tab(other, 'Details').click()
  await button(other, 'Leave the wager').click()
  await expect(dialog(other)).toContainText('so the round ends')
  await dialog(other).getByRole('button', { name: 'Leave' }).click()
  await expect(other.getByText(/^You have left this wager/)).toBeVisible()

  await goByMenu(other, 'My wagers')
  await expect(other.getByText('You have no open wagers.')).toBeVisible()
  await button(other, 'Left').click()
  await expect(other.getByRole('link', { name: 'It snows' })).toBeVisible()

  await page.reload()
  await tab(page, 'Details').click()
  await expect(page.getByText('Has left the wager')).toBeVisible()
  await button(page, 'More').click()
  await button(page, 'New round').click()
  await expect(page.getByText(`${bob} left the wager, and will not be asked.`)).toBeVisible()
  await button(page, 'Cancel').click()
  await tab(page, 'Now').click()

  // Still asked about the result
  await button(page, 'Resolve').click()
  await button(page, 'Yes').click()
  await button(page, 'Propose').click()
  await expect(button(page, 'Withdraw the proposal')).toBeVisible()
  await other.goto('/')
  await expect(other.getByRole('region', { name: 'Do you agree?' })).toBeVisible()
  await other.getByRole('link', { name: 'It snows' }).click()
  await expect(button(other, 'Agree')).toBeVisible()

  await button(other, 'Come back').click()
  await expect(other.getByText('You are back in the wager.')).toBeVisible()
  await other.getByRole('link', { name: 'My wagers' }).click()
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
    await page.getByRole('link', { name: 'My wagers' }).click()
    await expect(button(page, 'Left')).toHaveAttribute('aria-pressed', 'true')
    await check()
  })
})
