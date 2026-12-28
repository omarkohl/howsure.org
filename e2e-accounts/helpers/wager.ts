import type { Page } from '@playwright/test'
import { readMail } from './mail'
import { addGuest, inviteUser, passDevice } from './people'
import { expect, predict, signUp } from './test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const amount = (page: Page) =>
  page.getByRole('spinbutton', { name: /^You (and your guests )?bet at most$/ })

/**
 * A wager of two people, with the page open for both. The first one says 71%, the second one 23%, and a guest of the
 * first one, if there is one, 99%.
 */
export async function commonWager(
  page: Page,
  other: Page,
  address: string,
  claim: string,
  guest?: string
) {
  const omar = await signUp(page, address)
  const bobsAddress = `bob-${address}`
  const bob = await signUp(other, bobsAddress)
  await predict(page, claim, '71')
  await button(page, 'Make it a wager').click()
  if (guest) await addGuest(page, guest)
  await inviteUser(page, bob)
  await amount(page).fill('10')
  if (guest) await passDevice(page, '10', { [guest]: { Yes: '99' } })
  else await page.getByRole('button', { name: 'Create wager' }).click()
  await expect(page.getByRole('region', { name: /^Waiting for/ })).toBeVisible()
  await other.goto((await readMail(bobsAddress, 2)).link)
  await other.getByRole('spinbutton', { name: 'Your probability for Yes' }).fill('23')
  await amount(other).fill('10')
  await button(other, 'Take part').click()
  await expect(other.getByText(/the wager has started/)).toBeVisible()
  await page.reload()
  return { omar, bob, bobsAddress }
}
