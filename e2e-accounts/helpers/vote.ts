import type { Page } from '@playwright/test'

type Answer = 'Agree' | 'I do not agree'

/** Answers a proposal. Whoever arrives sees only the question, and answers at once. Elsewhere, a dialog asks again. */
export async function answer(page: Page, name: Answer) {
  const button = page.getByRole('button', { name, exact: true })
  await button.waitFor()
  const isQuick = await page.getByRole('button', { name: 'See the whole wager' }).isVisible()
  await button.click()
  if (!isQuick) await page.getByRole('dialog').getByRole('button', { name, exact: true }).click()
}
