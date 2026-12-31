import type { Locator, Page } from '@playwright/test'

/** The button of a dropdown. Its name is the label and what is chosen. */
export const dropdown = (page: Page, label: string) =>
  page.getByRole('button', { name: new RegExp(`^${label.replace('?', '\\?')}( |$)`) })

/** As a user does: opens a dropdown and takes an option. */
export async function pick(select: Locator, option: string) {
  await select.click()
  await select.page().getByRole('option', { name: option, exact: true }).click()
}
