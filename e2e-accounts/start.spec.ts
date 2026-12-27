import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, goByMenu, signUp, test } from './helpers/test'

const PHONE = { width: 390, height: 844 }

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' })
/** A table, or cards on a phone */
const group = (page: Page, name: string) => page.getByRole('region', { name })
const due = (page: Page) => group(page, 'Do you know the result?')
const next = (page: Page) => group(page, 'Expected next')
const day = (page: Page) => page.getByLabel('When do you expect the result? (optional)')

/** The day of the user, so many days from now. */
const inDays = (page: Page, days: number) =>
  page.evaluate(days => {
    const date = new Date()
    date.setDate(date.getDate() + days)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  }, days)

/** Predictions without a bet */
const sitAlone = (page: Page) => button(page, 'You').click()

async function expectResult(page: Page, text: string, days: number): Promise<void> {
  await nav(page).getByRole('link', { name: 'New' }).click()
  await page.getByRole('textbox', { name: 'Claim' }).fill(text)
  await day(page).fill(await inDays(page, days))
  await button(page, 'Save').click()
  await expect(title(page)).toHaveText(text)
}

test('the start page shows what waits for the user', async ({ page, address }) => {
  await signUp(page, address)
  await expect(page.getByText(/you see how good your prediction was/)).toBeVisible()

  await expectResult(page, 'The café opens', 0)
  await expectResult(page, 'My passport is here', -3)
  await expectResult(page, 'We win the pub quiz', 40)
  await nav(page).getByRole('link', { name: 'Home' }).click()
  await expect(due(page).getByRole('link')).toHaveText([/^My passport is here/, /^The café opens/])

  // One is known, the other one takes longer
  await due(page).getByRole('link', { name: 'My passport' }).click()
  await button(page, 'Resolve').click()
  await button(page, 'Yes').click()
  await expect(page.getByText('Finished prediction: Yes')).toBeVisible()
  await page.goBack()
  await due(page).getByRole('link').click()
  await expect(title(page)).toHaveText('The café opens')
  await page.getByRole('tab', { name: 'Details' }).click()
  await button(page, 'Edit').click()
  await day(page).fill(await inDays(page, 7))
  await button(page, 'Save').click()
  await expect(title(page)).toHaveText('The café opens')
  await nav(page).getByRole('link', { name: 'Home' }).click()
  await expect(page.getByText('Nothing waits for you now.')).toBeVisible()
  await sitAlone(page)
  await expect(next(page).getByRole('link')).toHaveText([/^The café opens/, /^We win the pub quiz/])
})

test('predictions are written down quickly, one after the other', async ({ page, address }) => {
  await page.setViewportSize(PHONE)
  await signUp(page, address)
  await sitAlone(page)
  const claim = page.getByRole('textbox', { name: 'What do you think will happen?' })
  await claim.click()
  await page.keyboard.type('It will snow')
  await page.keyboard.press('Enter')
  await page.keyboard.type('80')
  await page.keyboard.press('Enter')
  await expect(page.getByText('“It will snow” is saved.')).toBeVisible()
  await expect(claim).toBeFocused()
  await page.keyboard.type('Tom runs')
  await page.keyboard.press('Enter')
  await page.keyboard.type('30')
  await page.keyboard.press('Enter')
  const latest = group(page, 'Latest').getByRole('link')
  await expect(latest).toHaveCount(2)
  await expect(latest.filter({ hasText: 'Tom runs' })).toContainText('Yes 30%')

  // This one needs more than fits here, and somebody disagrees with the last one
  await page.keyboard.type('Who wins?')
  await page.getByRole('link', { name: 'More fields' }).click()
  await expect(page.getByRole('textbox', { name: 'Claim' })).toHaveValue('Who wins?')
  await page.goBack()
  await expect(claim).toHaveValue('Who wins?')
  await button(page, 'Save').click()
  await page.getByRole('link', { name: 'bet on it' }).click()
  await expect(title(page)).toHaveText('What do the others think?')
})

test.describe('The link in a reminder', () => {
  // In WebKit, the requests of a page with a service worker cannot be seen
  test.use({ serviceWorkers: 'block' })

  test('works without an account at hand', async ({ page, analytics }) => {
    await page.goto('/reminders#NOT-A-TOKEN')
    await expect(title(page)).toHaveText('Turn off reminders?')
    await button(page, 'Turn off').click()
    await expect(page.getByRole('alert')).toHaveText('This link does not work any more.')
    await page.getByRole('main').getByRole('link', { name: 'account page' }).click()
    await expect(page.getByText('You are not logged in.')).toBeVisible()
    expect(analytics.map(({ path }) => path)).toEqual(['/reminders', '/account'])
  })
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true, viewport: PHONE })

  test('the start page and the reminders work for everybody on a phone', async ({
    page,
    address,
  }) => {
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width).toBeLessThanOrEqual(PHONE.width)
    }
    await signUp(page, address)
    await expect(page.getByText(/you see how good your prediction was/)).toBeVisible()
    await check()
    await sitAlone(page)
    await page.getByRole('textbox', { name: 'What do you think will happen?' }).click()
    await expect(button(page, 'Save')).toBeVisible()
    await check()
    await expectResult(page, 'Donaudampfschifffahrtsgesellschaftskapitaensmuetzen'.repeat(3), 0)
    await expectResult(page, 'We win the pub quiz', 40)
    await goByMenu(page, 'Home')
    await expect(due(page)).toBeVisible()
    await check()
    await page.goto('/reminders#NOT-A-TOKEN')
    await button(page, 'Turn off').click()
    await expect(page.getByRole('alert')).toBeVisible()
    await check()
  })
})
