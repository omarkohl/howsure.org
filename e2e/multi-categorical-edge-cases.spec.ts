import { test, expect, type Page } from '@playwright/test'

/**
 * Helper to get a participant's prediction card by their name.
 */
function getParticipantCard(page: Page, name: string) {
  return page.getByRole('group', { name, exact: true })
}

/**
 * Helper to set a prediction slider within a participant's card.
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

test.describe('Multi-categorical with Edge Cases', () => {
  test('should handle 4 participants with 3 outcomes and custom stakes', async ({ page }) => {
    await page.goto('/wager')

    // Set custom stakes (Cookies)
    const stakesButton = page.getByRole('button', { name: /stakes/i })
    await stakesButton.click()
    // Wait for listbox to open and search for Cookies
    const searchInput = page.locator('input[placeholder="Search..."]')
    await searchInput.fill('Cookies')
    await page.getByRole('option', { name: /cookies/i }).click()

    // Add third and fourth participants
    await page.getByRole('button', { name: /add participant/i }).click()
    await page.getByRole('button', { name: /add participant/i }).click()

    // Set participant names
    const participantInputs = page.locator('input[placeholder="Participant name"]')
    await participantInputs.nth(0).fill('Alice')
    await participantInputs.nth(1).fill('Bob')
    await participantInputs.nth(2).fill('Charlie')
    await participantInputs.nth(3).fill('Diana')

    // Set max bets
    const maxBetInputs = page.getByRole('spinbutton', { name: /^Max bet for/ })
    await maxBetInputs.nth(0).fill('50')
    await maxBetInputs.nth(1).fill('50')
    await maxBetInputs.nth(2).fill('50')
    await maxBetInputs.nth(3).fill('50')

    await page.getByText('Other outcomes, details').click()
    // Add third outcome (defaults: Yes, No, Sunny)
    await page.getByRole('button', { name: /add outcome/i }).click()

    // Rename outcomes
    const outcomeInputs = page.locator('input[placeholder="Outcome label"]')
    await outcomeInputs.nth(0).fill('Early')
    await outcomeInputs.nth(1).fill('On Time')
    await outcomeInputs.nth(2).fill('Late')

    // Enter predictions for each participant
    await setPrediction(page, 'Alice', 'Early', 50)
    await setPrediction(page, 'Alice', 'On Time', 30)
    await setPrediction(page, 'Alice', 'Late', 20)

    await setPrediction(page, 'Bob', 'Early', 20)
    await setPrediction(page, 'Bob', 'On Time', 60)
    await setPrediction(page, 'Bob', 'Late', 20)

    await setPrediction(page, 'Charlie', 'Early', 33)
    await setPrediction(page, 'Charlie', 'On Time', 33)
    await setPrediction(page, 'Charlie', 'Late', 34)

    await setPrediction(page, 'Diana', 'Early', 10)
    await setPrediction(page, 'Diana', 'On Time', 70)
    await setPrediction(page, 'Diana', 'Late', 20)

    // Resolve to "On Time"
    await page.getByRole('button', { name: 'Unresolved' }).click()
    await page.getByRole('option', { name: 'On Time' }).click()

    // Verify payouts are displayed
    await expect(page.getByText(/payout/i).first()).toBeVisible()

    // Verify stakes are shown in cookies
    await expect(page.getByText(/cookies/i).first()).toBeVisible()
  })

  test('should handle identical predictions edge case', async ({ page }) => {
    await page.goto('/wager')

    // Set up two participants with identical predictions
    const participantInputs = page.locator('input[placeholder="Participant name"]')
    await participantInputs.nth(0).fill('Alice')
    await participantInputs.nth(1).fill('Bob')

    // Both predict 70% Yes, 30% No
    await setPrediction(page, 'Alice', 'Yes', 70)
    await setPrediction(page, 'Bob', 'Yes', 70)

    // Resolve to Yes
    await page.getByRole('button', { name: 'Unresolved' }).click()
    await page.getByRole('option', { name: 'Yes' }).click()

    // Should explain that payouts are zero due to identical predictions
    await expect(page.getByText(/all payouts are zero/i)).toBeVisible()
  })

  test('should handle settlement minimization with multiple transactions', async ({ page }) => {
    await page.goto('/wager')

    // Add third participant
    await page.getByRole('button', { name: /add participant/i }).click()

    // Set names
    const participantInputs = page.locator('input[placeholder="Participant name"]')
    await participantInputs.nth(0).fill('Alice')
    await participantInputs.nth(1).fill('Bob')
    await participantInputs.nth(2).fill('Charlie')

    // Set max bets
    const maxBetInputs = page.getByRole('spinbutton', { name: /^Max bet for/ })
    await maxBetInputs.nth(0).fill('100')
    await maxBetInputs.nth(1).fill('100')
    await maxBetInputs.nth(2).fill('100')

    // Create predictions that will result in different payouts
    // Alice: very confident Yes
    await setPrediction(page, 'Alice', 'Yes', 90)

    // Bob: uncertain
    await setPrediction(page, 'Bob', 'Yes', 50)

    // Charlie: very confident No
    await setPrediction(page, 'Charlie', 'Yes', 10)

    // Resolve to Yes
    await page.getByRole('button', { name: 'Unresolved' }).click()
    await page.getByRole('option', { name: 'Yes' }).click()

    // Verify payouts section is visible
    await expect(page.getByText(/payout/i).first()).toBeVisible()

    // Verify settlements are shown (someone owes someone)
    await expect(page.getByText(/owes/).first()).toBeVisible()
  })

  test('a probability with two decimals can be read on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/wager')
    const field = page.getByRole('spinbutton', { name: /probability for Yes/ }).first()
    await field.fill('33.33')
    await field.hover() // some browsers show the arrows of the field only now
    expect(await field.evaluate(input => input.scrollWidth - input.clientWidth)).toBe(0)
  })

  test('the question before a long word is deleted fits on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/wager')
    await page.getByText('Other outcomes, details').click()
    await page.getByRole('button', { name: 'Add Outcome' }).click()
    const long = 'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz'
    await page.getByPlaceholder('Outcome label').last().fill(long)
    await page.getByRole('button', { name: `Remove ${long}` }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByText(long)).toBeInViewport({ ratio: 1 })
    await expect(dialog.getByRole('button', { name: 'Delete' })).toBeInViewport({ ratio: 1 })
  })

  for (const width of [390, 1280]) {
    test(`a dialog does not jump when its content changes, ${width} pixels wide`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/wager')
      await page.getByText('Other outcomes, details').click()
      await page.getByRole('button', { name: 'Make ranges…' }).click()
      const sheet = page.getByRole('dialog', { name: 'Make ranges' })
      const heading = sheet.getByRole('heading', { name: 'Make ranges' })
      const before = await heading.boundingBox()
      await sheet.getByRole('textbox', { name: 'Boundaries' }).fill('0 5 10')
      await expect(sheet.getByRole('listitem')).toHaveCount(4)
      expect(await heading.boundingBox()).toEqual(before)
      await sheet.getByRole('button', { name: 'Days', exact: true }).click()
      await expect(sheet.getByLabel('Boundary 1')).toBeVisible()
      expect(await heading.boundingBox()).toEqual(before)
    })
  }

  test('writes ranges as outcomes', async ({ page }) => {
    await page.goto('/wager')
    await page.getByText('Other outcomes, details').click()
    await page.getByRole('button', { name: 'Make ranges…' }).click()
    const sheet = page.getByRole('dialog', { name: 'Make ranges' })
    await sheet.getByRole('textbox', { name: 'Boundaries' }).fill('0 5')
    await sheet.getByRole('textbox', { name: /^Unit/ }).fill('°C')
    await expect(sheet.getByRole('listitem')).toHaveText([
      'below 0 °C',
      '0 to below 5 °C',
      '5 °C or more',
    ])
    await sheet.getByRole('button', { name: 'Use these outcomes' }).click()
    await expect(page.getByRole('textbox', { name: 'Outcome 2' })).toHaveValue('0 to below 5 °C')
    await setPrediction(page, 'Artem', '5 °C or more', 40)
  })
})
