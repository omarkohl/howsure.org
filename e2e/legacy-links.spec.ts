import { test, expect } from '@playwright/test'
import lzString from 'lz-string'

const { compressToEncodedURIComponent } = lzString

test.describe('Links from before the site had routes', () => {
  test('a v2 link at the root opens the same wager at /wager', async ({ page }) => {
    await page.goto('/#v=2&c=Will+it+rain+tomorrow%3F')

    await expect(page).toHaveURL(/\/wager#v=2/)
    await expect(page.getByRole('textbox', { name: 'Claim' })).toHaveValue('Will it rain tomorrow?')
  })

  test('numbers in a link that do not add up can still be seen and corrected', async ({ page }) => {
    await page.goto('/wager#v=2&c=Rain&s=eur&pn=Ann%2CBo&pb=10%2C10&ol=%2C&pp=60%2C60%2C50%2C50')
    const ann = page.getByRole('group', { name: 'Ann' })
    await expect(ann.getByRole('slider')).toHaveCount(2)
    await expect(ann.getByText(/must sum to 100%/i)).toBeVisible()
    await ann.getByRole('button', { name: /normalize/i }).click()
    await expect(ann.getByText(/must sum to 100%/i)).toHaveCount(0)
  })

  test('a v1 link at the root opens the same wager at /wager', async ({ page }) => {
    const v1 = {
      v: 1,
      claim: 'Old style claim',
      details: '',
      stakes: 'eur',
      participants: [
        { id: 'p1', name: 'Alice', maxBet: '100', touched: true },
        { id: 'p2', name: 'Bob', maxBet: '100', touched: true },
      ],
      outcomes: [
        { id: 'o1', label: 'Yes', touched: true },
        { id: 'o2', label: 'No', touched: true },
      ],
      predictions: [
        { participantId: 'p1', outcomeId: 'o1', probability: '60', touched: true },
        { participantId: 'p1', outcomeId: 'o2', probability: '40', touched: true },
        { participantId: 'p2', outcomeId: 'o1', probability: '30', touched: true },
        { participantId: 'p2', outcomeId: 'o2', probability: '70', touched: true },
      ],
      resolvedOutcomeId: null,
    }
    await page.goto(`/#${compressToEncodedURIComponent(JSON.stringify(v1))}`)

    await expect(page).toHaveURL(/\/wager#/)
    await expect(page.getByRole('textbox', { name: 'Claim' })).toHaveValue('Old style claim')
    await expect(page.getByRole('group', { name: 'Alice' })).toBeVisible()
    await expect(page.getByRole('slider', { name: 'Alice probability for Yes' })).toHaveValue('60')
  })

  test('the server falls back to the app for deep links: landing, calculator, unknown path', async ({
    page,
  }) => {
    await page.goto('/')
    await page.getByRole('main').getByRole('link', { name: 'Wager Calculator' }).click()
    // The calculator adds its state as a hash shortly after it opens
    await expect(page).toHaveURL(/\/wager(#|$)/)

    await page.goto('/no-such-page')
    await expect(page.getByRole('heading', { name: /not found/i })).toBeVisible()
    await page.getByRole('main').getByRole('link', { name: /home/i }).click()
    await expect(page).toHaveURL(/\/$/)
  })
})
