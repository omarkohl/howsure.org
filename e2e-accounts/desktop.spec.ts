import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, predict, signUp, test } from './helpers/test'

test.use({ viewport: { width: 1280, height: 800 } })

const title = (page: Page) => page.getByRole('heading', { level: 1 })
const claims = (page: Page) => page.getByRole('main').getByRole('table').getByRole('link')
const region = (page: Page, name: string) => page.getByRole('region', { name, exact: true })

/** Claims as they come from other days, with a result for the finished ones. */
async function save(page: Page, claim: { text: string; expectedOn?: string }) {
  const response = await page.request.post('/api/claims', {
    data: { ...claim, outcomes: ['Yes', 'No'], probabilities: [7000, 3000] },
  })
  expect(response.ok()).toBe(true)
}

test('a day at the desk without a mouse', async ({ page, address }) => {
  await signUp(page, address)
  await page.keyboard.press('n')
  const claim = page.getByRole('textbox', { name: 'Claim' })
  await expect(claim).toBeFocused()
  await expect(claim).toHaveValue('')
  await page.keyboard.type('It will rain on Sunday, right?')
  await page.keyboard.press('Enter')
  await page.keyboard.type('70')
  await page.getByLabel('When do you expect the result? (optional)').fill('2020-01-01')
  await expect(page.getByText(/you can still make it a wager later/)).toBeVisible()
  await page.keyboard.press('Control+Enter')
  await expect(title(page)).toHaveText('Does somebody disagree?')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Not now' })).toBeFocused()
  await page.keyboard.press('Enter')

  // Everything about the claim is there at once
  await expect(title(page)).toHaveText('It will rain on Sunday, right?')
  await expect(region(page, 'Now')).toContainText('70% Yes')
  await expect(region(page, 'Details')).toContainText('1 Jan 2020')
  await expect(region(page, 'Log').getByRole('listitem')).toHaveCount(1)
  await expect(region(page, 'Chart').getByRole('img')).toBeVisible()

  await page.keyboard.press('u')
  await expect(title(page)).toHaveText('Update my numbers')
  const number = page.getByRole('spinbutton', { name: 'Your probability for Yes' })
  await number.focus()
  await page.keyboard.type('80')
  await page.keyboard.press('Control+Enter')
  await expect(region(page, 'Now')).toContainText('80% Yes')

  await page.keyboard.press('g')
  await page.keyboard.press('p')
  await expect(title(page)).toHaveText('My predictions')
  await expect(page.getByRole('row', { name: /It will rain/ })).toContainText('Due')
  await page.keyboard.press('j')
  await expect(claims(page)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(title(page)).toHaveText('It will rain on Sunday, right?')
  await page.keyboard.press('r')
  await expect(page.getByRole('region', { name: 'What happened?' })).toBeVisible()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Finished prediction: Yes')).toBeVisible()
  await page.keyboard.press('g')
  await page.keyboard.press('s')
  await expect(title(page)).toHaveText('My statistics')
})

test('the lists can be searched, and remember it', async ({ page, address }) => {
  await signUp(page, address)
  await save(page, { text: 'The café opens', expectedOn: '2020-01-01' })
  await save(page, { text: 'It snows' })
  await save(page, { text: 'We win the quiz', expectedOn: '2199-01-01' })
  await page.goto('/claims')
  await expect(claims(page)).toHaveCount(3)
  await page.getByRole('combobox', { name: 'Sort by' }).selectOption('Result expected soonest')
  await expect(claims(page)).toHaveText(['The café opens', 'We win the quiz', 'It snows'])

  await page.keyboard.press('Escape')
  await title(page).click()
  await page.keyboard.press('/')
  await page.keyboard.type('CAFE')
  await expect(claims(page)).toHaveText(['The café opens'])
  await page.getByRole('row', { name: /café/ }).getByText('Yes 70%').click()
  await expect(title(page)).toHaveText('The café opens')
  await page.goBack()
  await expect(page.getByRole('searchbox', { name: 'Search' })).toHaveValue('CAFE')
  await expect(claims(page)).toHaveText(['The café opens'])
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('the wide pages and the help work for everybody', async ({ page, address }) => {
    test.slow() // axe needs its time in Firefox
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const [content, window] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.clientWidth,
      ])
      expect(content).toBeLessThanOrEqual(window)
    }
    await signUp(page, address)
    await save(page, { text: 'The café opens', expectedOn: '2020-01-01' })
    await predict(page, 'Donaudampfschifffahrtsgesellschaft'.repeat(9), '20')
    await check()
    await page.goto('/claims')
    await expect(claims(page)).toHaveCount(2)
    await check()
    await page.keyboard.press('?')
    const help = page.getByRole('dialog', { name: 'Keyboard shortcuts' })
    await expect(help).toContainText('Next in the list')
    await check()
    await page.keyboard.press('Escape')
    await expect(help).toBeHidden()
    await page.keyboard.press('g')
    await page.keyboard.press('h')
    await expect(page.getByRole('region', { name: 'Do you know the result?' })).toBeVisible()
    await check()
    await page.keyboard.press('n')
    await expect(page.getByLabel(/^When do you expect/)).toBeVisible()
    await check()
  })
})
