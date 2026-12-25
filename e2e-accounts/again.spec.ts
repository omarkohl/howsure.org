import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { readMail } from './helpers/mail'
import { expect, predict, signUp, test } from './helpers/test'
import { commonWager } from './helpers/wager'

/** The same bet or prediction once more, after its result. */

const PHONE = { width: 390, height: 844 }
test.use({ viewport: PHONE })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const field = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true })
const confirm = (page: Page, name: string) =>
  page.getByRole('dialog').getByRole('button', { name, exact: true }).click()

/** All agree that it has happened. */
async function finish(page: Page, other: Page): Promise<void> {
  await button(page, 'Propose the result').click()
  await button(page, 'Yes').click()
  await button(page, 'Propose').click()
  await expect(button(page, 'Withdraw the proposal')).toBeVisible()
  await other.reload()
  await button(other, 'Agree').click()
  await confirm(other, 'Agree')
  await expect(other.getByText(/^Finished wager/)).toBeVisible()
  await page.reload()
  await expect(page.getByText(/^Finished wager/)).toBeVisible()
}

test('a finished wager starts once more with the same people', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { omar, bob, bobsAddress } = await commonWager(page, other, address, 'Snow in May', 'Baani')
  await finish(page, other)

  await button(page, 'Bet again').click()
  await expect(field(page, 'Claim')).toHaveValue('Snow in May')
  await expect(field(page, 'Claim')).toBeFocused()
  await expect(page.getByText(`with Baani, ${bob} filled in`)).toBeVisible()
  await field(page, 'Claim').fill('Snow in June')
  await page.reload()
  await expect(field(page, 'Claim')).toHaveValue('Snow in June')
  await page.getByRole('spinbutton', { name: 'Your probability for Yes' }).fill('12')
  await button(page, 'Save and bet').click()

  await expect(title(page)).toHaveText('What do the others think?')
  await expect(field(page, 'Name of the other person')).toHaveValue('Baani')
  await expect(field(page, 'Username')).toHaveValue(bob)
  await button(page, 'Remove Baani').click()
  await page.getByRole('spinbutton', { name: 'You bet at most' }).fill('5')
  // Until now, nobody has heard of it
  await other.goto('/')
  await expect(title(other)).toHaveText(`Hello, ${bob}`)
  await expect(other.getByRole('link', { name: 'Look at the invitation' })).toBeHidden()
  await button(page, 'Send invitations').click()
  await expect(page.getByRole('region', { name: /^Waiting for/ })).toContainText(bob)

  await other.goto((await readMail(bobsAddress, 4)).link)
  await expect(other.getByText('Snow in June')).toBeVisible()
  await other.getByRole('spinbutton', { name: 'You bet at most' }).fill('5')
  await button(other, 'Take part').click()
  await expect(other.getByText(/the wager has started/)).toBeVisible()

  // The first one is as it was. Whoever took part in it can start one too, but does not speak for the guest
  await other.goto('/claims?kind=wagers#finished')
  await other.getByRole('link', { name: 'Snow in May' }).click()
  await expect(other.getByText(/^Finished wager/)).toBeVisible()
  await expect(other.getByRole('region', { name: 'Result', exact: true })).toContainText('Yes')
  await button(other, 'Bet again').click()
  await expect(other.getByText(`with ${omar} filled in`)).toBeVisible()
  await expect(other.getByText('Not filled in: Baani.')).toBeVisible()
})

test('a finished prediction starts once more', async ({ page, address }) => {
  await signUp(page, address)
  await predict(page, 'Rain on Monday', '71', 'Clouds')
  await button(page, 'Set result').click()
  await button(page, 'No valid result').click()
  await button(page, 'Predict again').click()
  await expect(field(page, 'Claim')).toHaveValue('Rain on Monday')
  await expect(field(page, 'Why? (optional)')).toHaveValue('')
  await field(page, 'Claim').fill('Rain on Tuesday')
  await page.keyboard.press('Enter')
  await page.keyboard.type('33')
  await page.keyboard.press('Enter')
  await expect(title(page)).toHaveText('Rain on Tuesday')
  await expect(page.getByText('Open prediction', { exact: true })).toBeVisible()
  await page.goto('/claims#finished')
  await expect(page.getByRole('link', { name: 'Rain on Monday' })).toBeVisible()
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('the filled-in forms work for everybody on a phone', async ({
    page,
    address,
    openDevice,
  }) => {
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width).toBeLessThanOrEqual(PHONE.width)
    }
    const other = await openDevice()
    await commonWager(page, other, address, 'Donaudampfschiff'.repeat(9), 'Schiffahrt'.repeat(5))
    await finish(page, other)
    await check()
    await button(page, 'Bet again').click()
    await expect(field(page, 'Claim')).toBeVisible()
    await check()
    await button(page, 'Save and bet').click()
    await expect(title(page)).toHaveText('What do the others think?')
    await expect(title(page)).toBeFocused()
    await check()
  })
})
