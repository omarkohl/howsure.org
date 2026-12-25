import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, goByMenu, test } from './helpers/test'
import { commonWager } from './helpers/wager'

/** To cancel a round that has started, all in it have to agree. */

const PHONE = { width: 390, height: 844 }
test.use({ viewport: PHONE })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const card = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
const dialog = (page: Page) => page.getByRole('dialog')
const confirm = (page: Page, name: string) =>
  dialog(page).getByRole('button', { name, exact: true }).click()
const tab = (page: Page, name: string) => page.getByRole('tab', { name })

async function proposeToCancel(page: Page): Promise<void> {
  await tab(page, 'Rounds').click()
  await button(page, 'Cancel round 1').click()
  await confirm(page, 'Propose it')
  await expect(page.getByText(/^You propose to cancel the bet\./)).toBeVisible()
  await expect(title(page)).toBeFocused()
}

test('both agree to cancel a bet, and it is still there afterwards', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { omar, bob } = await commonWager(page, other, address, 'It snows')
  await tab(page, 'Rounds').click()
  await button(page, 'Cancel round 1').click()
  await expect(dialog(page)).toContainText(`needs a yes of ${bob} within 7 days`)
  await expect(dialog(page)).toContainText('You risk nothing in this wager then.')
  await confirm(page, 'Back')
  await proposeToCancel(page)
  await goByMenu(page, 'Home')
  await expect(card(page, 'Waiting for others to agree')).toContainText('Cancelling proposed')

  await other.goto('/')
  await expect(card(other, 'Do you agree?')).toContainText('Your answer is missing')
  await card(other, 'Do you agree?').getByRole('link').click()
  await expect(card(other, `${omar} proposes to cancel the bet`)).toContainText(
    'You: no answer yet'
  )
  await button(other, 'Agree').click()
  await expect(dialog(other)).toContainText('so it is cancelled at once')
  await confirm(other, 'Agree')
  await expect(other.getByText('The bet is cancelled.')).toBeVisible()
  await expect(title(other)).toBeFocused()

  await card(page, 'Waiting for others to agree').getByRole('link').click()
  await expect(page.getByText(/Nobody pays anything for it/)).toBeVisible()
  await tab(page, 'Rounds').click()
  await expect(page.getByRole('heading', { name: /^Round 1.*cancelled$/ })).toBeVisible()
  await expect(page.getByRole('tabpanel').getByText('Yes 23%').first()).toBeVisible()

  // Its result pays nothing
  await tab(page, 'Now').click()
  await button(page, 'Propose the result').click()
  await button(page, 'Yes').click()
  await expect(card(page, 'What follows')).toContainText('Nobody has to pay.')
})

test('one no keeps the bet, also after the result', async ({ page, address, openDevice }) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { omar, bob } = await commonWager(page, other, address, 'The bridge opens in May')
  await proposeToCancel(page)
  await other.reload()
  await button(other, 'I do not agree').click()
  await confirm(other, 'I do not agree')
  await expect(other.getByText('The bet is not cancelled: the proposal is over.')).toBeVisible()

  await button(other, 'Propose the result').click()
  await button(other, 'Yes').click()
  await button(other, 'Propose').click()
  await page.reload()
  await tab(page, 'Now').click()
  await button(page, 'Agree').click()
  await confirm(page, 'Agree')
  await expect(card(page, 'Result')).toContainText(`${bob} pays you 5.09 $`)

  await proposeToCancel(page)
  await other.reload()
  const proposal = card(other, `${omar} proposes to cancel the bet`)
  await expect(proposal.getByRole('list', { name: 'What goes' })).toContainText('You lose 5.09 $')
  await expect(proposal).toContainText('Nobody has to pay.')
  await expect(card(other, 'Result')).toContainText(`You pay ${omar} 5.09 $`)
  await button(other, 'Agree').click()
  await confirm(other, 'Agree')
  await expect(card(other, 'Result')).toContainText('Nobody has to pay.')
})

test('nobody can agree to what is withdrawn, or without a connection', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  await commonWager(page, other, address, 'It snows')
  await proposeToCancel(page)
  await other.reload()
  await button(other, 'Agree').click()
  await other.context().setOffline(true)
  await confirm(other, 'Agree')
  await expect(other.getByRole('alert')).toContainText('cannot be reached')
  await other.context().setOffline(false)

  await button(other, 'Agree').click()
  await tab(page, 'Now').click()
  await button(page, 'Withdraw the proposal').click()
  await confirm(page, 'Withdraw')
  await expect(page.getByText(/The bet is not cancelled/)).toBeVisible()
  await confirm(other, 'Agree')
  await expect(other.getByRole('alert')).toContainText('This is how it is now: decide again.')
  await tab(other, 'Rounds').click()
  await expect(button(other, 'Cancel round 1')).toBeVisible()
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('cancelling works for everybody on a phone', async ({ page, address, openDevice }) => {
    test.slow() // axe needs its time in Firefox
    const check = async (page: Page) => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width).toBeLessThanOrEqual(PHONE.width)
    }
    const other = await openDevice()
    await other.setViewportSize(PHONE)
    await commonWager(page, other, address, 'Donaudampfschiff'.repeat(9))
    await tab(page, 'Rounds').click()
    await check(page)
    await button(page, 'Cancel round 1').click()
    await expect(button(page, 'Propose it')).toBeVisible()
    await check(page)
    await confirm(page, 'Back')
    await proposeToCancel(page)
    await check(page)
    await other.goto('/')
    await expect(card(other, 'Do you agree?')).toBeVisible()
    await check(other)
    await card(other, 'Do you agree?').getByRole('link').click()
    await expect(button(other, 'Agree')).toBeVisible()
    await check(other)
    await button(other, 'Agree').click()
    await expect(dialog(other).getByRole('button', { name: 'Back', exact: true })).toBeVisible()
    await check(other)
    await confirm(other, 'Agree')
    await expect(other.getByText('The bet is cancelled.')).toBeVisible()
    await check(other)
    await tab(other, 'Rounds').click()
    await check(other)
  })
})
