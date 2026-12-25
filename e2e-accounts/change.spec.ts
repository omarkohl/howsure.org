import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, goByMenu, test } from './helpers/test'
import { commonWager } from './helpers/wager'

/** Once somebody else has bet on a text, all have to agree to another one. */

const PHONE = { width: 390, height: 844 }
test.use({ viewport: PHONE })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const card = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
const dialog = (page: Page) => page.getByRole('dialog')
const confirm = (page: Page, name: string) =>
  dialog(page).getByRole('button', { name, exact: true }).click()
const tab = (page: Page, name: string) => page.getByRole('tab', { name })
const field = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true })

async function proposeText(page: Page, text: string): Promise<void> {
  await tab(page, 'Details').click()
  await button(page, 'Propose a change').click()
  await field(page, 'Claim').fill(text)
  await button(page, 'Propose').click()
  await expect(page.getByText(/^You propose to change the text\./)).toBeVisible()
  await expect(title(page)).toBeFocused()
}

test('both agree to another text, and the old one is still there', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { omar, bob } = await commonWager(page, other, address, 'It snows')

  // The owner cannot do it alone any more
  await tab(page, 'Details').click()
  await button(page, 'Edit').click()
  await expect(page.getByText(/only the day can change here/)).toBeVisible()
  await button(page, 'Cancel').click()

  await tab(page, 'Details').click()
  await button(page, 'Propose a change').click()
  await expect(page.getByText(`So ${bob} has to say yes within 7 days.`)).toBeVisible()
  await field(page, 'Claim').fill('It snows in Berlin')
  await field(page, 'Details (optional)').fill('At least 1 cm')
  await expect(card(page, 'What changes')).toContainText(
    'Now: It snowsProposed: It snows in Berlin'
  )
  await button(page, 'Propose').click()
  await expect(page.getByText(/^You propose to change the text\./)).toBeVisible()
  await expect(title(page)).toHaveText('It snows')
  await goByMenu(page, 'Home')
  await expect(card(page, 'Waiting for others to agree')).toContainText('Change proposed')

  await other.goto('/')
  await expect(card(other, 'Do you agree?')).toContainText('Your answer is missing')
  await card(other, 'Do you agree?').getByRole('link').click()
  const proposal = card(other, `${omar} proposes to change the text`)
  await expect(proposal).toContainText('Now: NoneProposed: At least 1 cm')
  await expect(proposal).toContainText('You: no answer yet')
  await button(other, 'Agree').click()
  await expect(dialog(other)).toContainText('so the text changes at once')
  await expect(dialog(other)).toContainText('Proposed: It snows in Berlin')
  await confirm(other, 'Agree')
  await expect(other.getByText('The text is changed.')).toBeVisible()
  await expect(title(other)).toHaveText('It snows in Berlin')

  await card(page, 'Waiting for others to agree').getByRole('link').click()
  await expect(title(page)).toHaveText('It snows in Berlin')
  await tab(page, 'Details').click()
  await expect(page.getByRole('list', { name: 'Earlier texts' })).toContainText('It snows')
  // The numbers are those of before
  await tab(page, 'Now').click()
  await expect(page.getByText('71%').first()).toBeVisible()
})

test('one no keeps the text, and a payment stays as it is after a yes', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { bob } = await commonWager(page, other, address, 'The bridge opens in May')
  // Also somebody who does not own it
  await other.reload()
  await proposeText(other, 'The bridge opens in June')
  await page.reload()
  await tab(page, 'Now').click()
  await button(page, 'I do not agree').click()
  await confirm(page, 'I do not agree')
  await expect(page.getByText(/The text stays as it is/)).toBeVisible()
  await expect(title(page)).toHaveText('The bridge opens in May')

  await button(page, 'Propose the result').click()
  await button(page, 'Yes').click()
  await button(page, 'Propose').click()
  await other.reload()
  await tab(other, 'Details').click()
  await expect(
    other.getByText(/While a result is proposed, nobody can change the text/)
  ).toBeVisible()
  await tab(other, 'Now').click()
  await button(other, 'Agree').click()
  await confirm(other, 'Agree')
  await expect(card(other, 'Result')).toContainText('5.09 $')

  await proposeText(other, 'The bridge opens in spring')
  await page.reload()
  await tab(page, 'Now').click()
  await expect(card(page, `${bob} proposes to change the text`)).toContainText(
    'and so does who pays whom'
  )
  await button(page, 'Agree').click()
  await confirm(page, 'Agree')
  await expect(title(page)).toHaveText('The bridge opens in spring')
  await expect(card(page, 'Result')).toContainText(`${bob} pays you 5.09 $`)
})

test('a day that was changed without a connection does not undo a new text', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  await commonWager(page, other, address, 'It snows')
  await proposeText(page, 'It rains')
  await page.context().setOffline(true)
  await tab(page, 'Details').click()
  await button(page, 'Edit').click()
  await page.getByLabel(/^When do you expect the result/).fill('2099-12-31')
  await button(page, 'Save').click()
  await expect(page.getByText(/^Saved on this device\. It is sent when/)).toBeVisible()

  await other.reload()
  await button(other, 'Agree').click()
  await confirm(other, 'Agree')
  await expect(title(other)).toHaveText('It rains')
  await page.context().setOffline(false)
  await expect(title(page)).toHaveText('It rains')
  await expect(page.getByText('31 Dec 2099')).toBeVisible()
  await other.reload()
  await tab(other, 'Details').click()
  await expect(title(other)).toHaveText('It rains')
  await expect(other.getByText('31 Dec 2099')).toBeVisible()
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('changing the text works for everybody on a phone', async ({
    page,
    address,
    openDevice,
  }) => {
    test.slow() // axe needs its time in Firefox
    const check = async (page: Page) => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width).toBeLessThanOrEqual(PHONE.width)
    }
    const other = await openDevice()
    await other.setViewportSize(PHONE)
    await commonWager(page, other, address, 'Donaudampfschiff'.repeat(9))
    await tab(page, 'Details').click()
    await button(page, 'Propose a change').click()
    await field(page, 'Claim').fill('Dampfschifffahrt'.repeat(9))
    await expect(card(page, 'What changes')).toBeVisible()
    await check(page)
    await button(page, 'Propose').click()
    await expect(page.getByText(/^You propose to change the text\./)).toBeVisible()
    await tab(page, 'Now').click()
    await check(page)
    await other.reload()
    await expect(button(other, 'Agree')).toBeVisible()
    await check(other)
    await button(other, 'Agree').click()
    await expect(dialog(other).getByRole('button', { name: 'Agree' })).toBeVisible()
    await check(other)
    await confirm(other, 'Agree')
    await expect(other.getByText('The text is changed.')).toBeVisible()
    await tab(other, 'Details').click()
    await expect(other.getByRole('list', { name: 'Earlier texts' })).toBeVisible()
    await check(other)
  })
})
