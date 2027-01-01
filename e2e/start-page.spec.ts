import { expect, test } from '@playwright/test'

test('a visitor picks a question about 2027 and finds it in the calculator', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('region', { name: 'Predictions for 2027' })
    .getByRole('link', { name: 'All of us meet at least once in 2027' })
    .click()

  await expect(page.getByRole('heading', { level: 1, name: 'Wager Calculator' })).toBeFocused()
  await expect(page.getByText('All of us meet at least once in 2027')).toBeVisible()
})

test('a visitor looks at a finished example', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'See a finished example' }).click()

  await expect(page.getByText('It rains on Saturday')).toBeVisible()
  await expect(page.getByText(/Nora/).first()).toBeVisible()
})
