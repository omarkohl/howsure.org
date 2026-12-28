import type { Page } from '@playwright/test'

type Answer = 'Agree' | 'I do not agree'

/** Answers a question. Whoever arrives sees it at once. From the whole wager, a button leads to it. */
export async function answer(page: Page, name: Answer) {
  const button = page.getByRole('button', { name, exact: true })
  const toQuestion = page.getByRole('button', { name: /^(Answer the question|Change my answer)$/ })
  await button.or(toQuestion).first().waitFor()
  if (!(await button.isVisible())) await toQuestion.click()
  await button.click()
}
