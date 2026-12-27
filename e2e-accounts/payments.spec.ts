import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, goByMenu, test } from './helpers/test'
import { commonWager } from './helpers/wager'

/** Who has paid whom, with two people */

const PHONE = { width: 390, height: 844 }
test.use({ viewport: PHONE })

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const region = (page: Page, name: string) => page.getByRole('region', { name, exact: true })

/** One proposes a result, the other agrees. */
async function agree(page: Page, other: Page, start: string, outcome: string): Promise<void> {
  if (start === 'Correct the result') await button(page, 'More').click()
  await button(page, start).click()
  await expect(title(page)).toHaveText(start)
  await page.getByRole('button', { name: outcome, exact: true }).click()
  await page.getByRole('button', { name: 'Propose', exact: true }).click()
  await expect(title(page)).toBeFocused()
  await other.reload()
  await other.getByRole('button', { name: 'Agree', exact: true }).click()
  await other.getByRole('dialog').getByRole('button', { name: 'Agree', exact: true }).click()
  await expect(region(other, 'Result')).toBeVisible()
  await page.reload()
}

test('a payment is marked, and a correction afterwards counts it', async ({
  page,
  address,
  openDevice,
}) => {
  test.slow()
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { omar, bob } = await commonWager(page, other, address, 'It snows')
  const wager = page.url()
  await agree(page, other, 'Resolve', 'Yes')
  await expect(region(other, 'Result')).toContainText(`${omar} says when it has arrived`)
  await expect(button(other, /^(Received|Paid)/)).toHaveCount(0)

  await goByMenu(other, 'Home')
  await expect(region(other, 'Open payments')).toContainText('You owe 1 payment.')
  await region(other, 'Open payments').getByRole('link').click()
  await expect(title(other)).toHaveText('Open payments')
  await expect(region(other, 'You owe')).toContainText(omar)
  await expect(region(other, 'You owe')).toContainText('5.09 $')

  await goByMenu(page, 'Open payments')
  await button(page, `Received: 5.09 $ from ${bob}, It snows`).click()
  await expect(page.getByText(`Marked: ${bob} has paid you 5.09 $.`)).toBeVisible()
  await expect(page.getByText(/No payment is open/)).toBeVisible()
  await button(page, 'Undo').click()
  await expect(region(page, 'You get')).toContainText('5.09 $')
  await region(page, 'You get').getByRole('link', { name: 'It snows' }).click()
  await button(page, `Received: 5.09 $ from ${bob}`).click()
  await expect(region(page, 'Result')).toContainText(`${bob} has paid you 5.09 $`)
  await expect(title(page)).toBeFocused()

  await other.goto(wager)
  await expect(region(other, 'Result')).toContainText(`You have paid ${omar} 5.09 $`)

  // It was the other way round: Omar gives back what he got, and pays what he has lost
  await button(other, 'More').click()
  await button(other, 'Correct the result').click()
  await other.getByRole('button', { name: 'No', exact: true }).click()
  const follows = region(other, 'What follows')
  await expect(follows).toContainText(`${omar} pays you 9.60 $`)
  await expect(follows).toContainText(`You have paid ${omar} 5.09 $`)
  await other.getByRole('button', { name: 'Cancel', exact: true }).click()
  await agree(other, page, 'Correct the result', 'No')
  await expect(region(page, 'Result')).toContainText(`You pay ${bob} 9.60 $`)
  await expect(region(page, 'Result')).toContainText('What is received counts already')
  await button(other, `Received: 9.60 $ from ${omar}`).click()
  await expect(region(other, 'Result')).toContainText('Nothing is left to pay.')
})

test('whoever has made the wager marks what others pay to a guest', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  const { omar, bob } = await commonWager(page, other, address, 'It snows', 'Nora')
  await agree(page, other, 'Resolve', 'Yes')

  await goByMenu(page, 'Home')
  const waits = region(page, 'Open payments')
  await expect(waits).toContainText('You get 1 payment.')
  await expect(waits).toContainText('1 payment between others waits until you mark it as received.')
  await waits.getByRole('link').click()
  await expect(region(page, 'You get')).toContainText('2.12 $')
  const between = region(page, 'Between others')
  await expect(between).toContainText(`${bob} pays Nora`)
  await expect(between).toContainText('3.38 $')

  await goByMenu(other, 'Open payments')
  await expect(region(other, 'You owe')).toContainText(omar)
  await expect(region(other, 'You owe')).toContainText('Nora (without an account)')
  await expect(region(other, 'Between others')).toHaveCount(0)
  await expect(button(other, /^(Received|Paid)/)).toHaveCount(0)

  const mark = button(page, `Received: 3.38 $ from ${bob} to Nora, It snows`)
  await mark.click()
  await expect(page.getByText(`Marked: ${bob} has paid Nora 3.38 $.`)).toBeVisible()
  await expect(between).toHaveCount(0)
  await expect(region(page, 'You get')).toContainText('2.12 $')
  await button(page, 'Undo').click()
  await expect(mark).toBeVisible()
  await mark.click()
  await expect(between).toHaveCount(0)
  await other.reload()
  await expect(region(other, 'You owe')).toContainText('2.12 $')
  await expect(region(other, 'You owe')).not.toContainText('Nora')
})

test('without a connection one can read the payments, but not mark them', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await commonWager(page, other, address, 'It snows')
  await agree(page, other, 'Resolve', 'Yes')
  await goByMenu(page, 'Open payments')
  await expect(region(page, 'You get')).toContainText('5.09 $')
  await page.context().setOffline(true)
  await goByMenu(page, 'Home')
  await goByMenu(page, 'Open payments')
  await expect(page.getByText(/You need a connection to mark a payment/)).toBeVisible()
  await expect(region(page, 'You get')).toContainText('5.09 $')
  await expect(button(page, /^Received/)).toHaveCount(0)
})

test.describe('accessibility', () => {
  test.use({ bypassCSP: true })

  test('the payments have no violations', async ({ page, address, openDevice }) => {
    const other = await openDevice()
    const { bob } = await commonWager(
      page,
      other,
      address,
      'It snows',
      'Donaudampfschiff'.repeat(3)
    )
    await agree(page, other, 'Resolve', 'Yes')
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    }
    await check()
    await goByMenu(page, 'Home')
    await expect(region(page, 'Open payments')).toBeVisible()
    await check()
    await region(page, 'Open payments').getByRole('link').click()
    await expect(region(page, 'You get')).toBeVisible()
    await expect(region(page, 'Between others')).toBeVisible()
    await check()
    const overflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(await overflow()).toBeLessThanOrEqual(0)
    await button(page, `Received: 2.12 $ from ${bob}, It snows`).click()
    await expect(page.getByText(`Marked: ${bob} has paid you 2.12 $.`)).toBeVisible()
    await check()
    expect(await overflow()).toBeLessThanOrEqual(0)
  })
})
