import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, signUp, skipTheOthers, test } from './helpers/test'

const PHONE = { width: 390, height: 844 }

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' })
const due = (page: Page) => page.getByRole('region', { name: 'Do you know the result?' })
const next = (page: Page) => page.getByRole('region', { name: 'Expected next' })
const day = (page: Page) => page.getByLabel('When do you expect the result? (optional)')

/** The day of the user, so many days from now. */
const inDays = (page: Page, days: number) =>
  page.evaluate(days => {
    const date = new Date()
    date.setDate(date.getDate() + days)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  }, days)

async function expectResult(page: Page, text: string, days: number): Promise<void> {
  await nav(page).getByRole('link', { name: 'New' }).click()
  await page.getByRole('textbox', { name: 'Claim' }).fill(text)
  await page.getByText('Other outcomes, details, expected date').click()
  await day(page).fill(await inDays(page, days))
  await button(page, 'Save').click()
  await skipTheOthers(page)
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
  await expect(next(page).getByRole('link')).toHaveText([/^We win the pub quiz/])

  // One is known, the other one takes longer
  await due(page).getByRole('link', { name: 'My passport' }).click()
  await button(page, 'Set result').click()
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
  await expect(next(page).getByRole('link')).toHaveText([/^The café opens/, /^We win the pub quiz/])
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
    await expectResult(page, 'Donaudampfschifffahrtsgesellschaftskapitaensmuetzen'.repeat(3), 0)
    await expectResult(page, 'We win the pub quiz', 40)
    await nav(page).getByRole('link', { name: 'Home' }).click()
    await expect(due(page)).toBeVisible()
    await check()
    await page.goto('/reminders#NOT-A-TOKEN')
    await button(page, 'Turn off').click()
    await expect(page.getByRole('alert')).toBeVisible()
    await check()
  })
})
