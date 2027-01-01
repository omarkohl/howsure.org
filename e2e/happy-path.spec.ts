import { test, expect, type Page } from '@playwright/test'

/**
 * Helper to get a participant's prediction card by their name.
 * Each participant has a card with their name as an h3 heading.
 */
function getParticipantCard(page: Page, name: string) {
  return page.getByRole('group', { name, exact: true })
}

/**
 * Helper to set a prediction slider within a participant's card.
 * Finds the row by the outcome label, then gets the slider in that row.
 */
async function setPrediction(
  page: Page,
  participantName: string,
  outcomeLabel: string,
  value: number
) {
  const card = getParticipantCard(page, participantName)
  await card
    .getByRole('slider', { name: new RegExp(` probability for ${outcomeLabel}$`) })
    .fill(String(value))
}

test.describe('Complete Happy Path', () => {
  test('should create, predict, resolve, and share a wager', async ({ page }) => {
    await page.goto('/wager')

    // Verify the app loads
    await expect(page.locator('h1')).toContainText('Wager')

    await page
      .getByRole('textbox', { name: 'Claim' })
      .fill('Will it snow in Vancouver this December?')

    // Add a third participant
    await page.getByRole('button', { name: /add participant/i }).click()

    // Edit participant names - find by current placeholder values
    const participantInputs = page.locator('input[placeholder="Participant name"]')
    await participantInputs.nth(0).fill('Alice')
    await participantInputs.nth(1).fill('Bob')
    await participantInputs.nth(2).fill('Charlie')

    // Set max bets
    const maxBetInputs = page.getByRole('spinbutton', { name: /^Max bet for/ })
    await maxBetInputs.nth(0).fill('100')
    await maxBetInputs.nth(1).fill('100')
    await maxBetInputs.nth(2).fill('100')

    // The other outcome follows by itself
    await setPrediction(page, 'Alice', 'Yes', 70)

    await setPrediction(page, 'Bob', 'Yes', 40)

    await setPrediction(page, 'Charlie', 'Yes', 50)

    // Verify no probability sum warnings
    await expect(page.getByText(/must sum to 100%/i)).not.toBeVisible()

    // Resolve the wager - click "Unresolved" and select "Yes"
    await page.getByRole('button', { name: 'Unresolved' }).click()
    await page.getByRole('option', { name: 'Yes' }).click()

    // Verify payouts are displayed
    await expect(page.getByText(/payout/i).first()).toBeVisible()

    // The table shows who wins what
    await expect(page.getByRole('list', { name: 'Who takes part' })).toContainText('cookies')

    // Share the wager
    await page.getByRole('button', { name: /share/i }).first().click()

    // Wait for URL to update with hash
    await expect(page).toHaveURL(/#.+/)

    // Save URL and reload to test persistence
    const sharedUrl = page.url()

    // Navigate away and back to test URL state restoration
    await page.goto('about:blank')
    await page.goto(sharedUrl)

    // Verify the wager data persists - check visible text
    await expect(page.getByRole('textbox', { name: 'Claim' })).toHaveValue(
      'Will it snow in Vancouver this December?'
    )
    // Check participant names appear in their cards
    await expect(page.getByRole('group', { name: 'Alice' })).toBeVisible()
    await expect(page.getByRole('group', { name: 'Bob' })).toBeVisible()
    await expect(page.getByRole('group', { name: 'Charlie' })).toBeVisible()

    // Verify Alice's Yes prediction shows 70% in her card
    const aliceCard = getParticipantCard(page, 'Alice')
    await expect(aliceCard.getByRole('slider')).toHaveValue('70')

    // Verify resolution persists
    await expect(page.getByText(/payout/i).first()).toBeVisible()
  })
})
