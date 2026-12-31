import type { Page } from '@playwright/test'
import { goByMenu } from './test'

/** Makes a group. The clipboard cannot always be read, so it refuses, and the page shows the link. */
export async function linkOfNewGroup(page: Page, name: string): Promise<string> {
  const click = (button: string) => page.getByRole('button', { name: button, exact: true }).click()
  await goByMenu(page, 'My groups')
  await page.getByRole('textbox', { name: 'Name of the group' }).fill(name)
  await click('Create group')
  await click('Make a link')
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('not allowed'))
  })
  await click(`Copy invitation link for ${name}`)
  return page.getByRole('textbox', { name: `Invitation link for ${name}` }).inputValue()
}
