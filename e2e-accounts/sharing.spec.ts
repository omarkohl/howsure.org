import AxeBuilder from '@axe-core/playwright'
import type { BrowserContext, Page } from '@playwright/test'
import { expect, goByMenu, predict, signUp, test } from './helpers/test'

const PHONE = { width: 390, height: 844 }
// axe adds styles of its own, which the policy blocks. Other tests check that one.
test.use({ viewport: PHONE, bypassCSP: true })

const CLAIM = 'The ferry runs again before the summer'
const GROUP = 'Tuesday choir'

const title = (page: Page) => page.getByRole('heading', { level: 1 })
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const tab = (page: Page, name: string) => page.getByRole('tab', { name, exact: true })
const main = (page: Page) => page.getByRole('main')
const confirm = (page: Page, name: string) =>
  page.getByRole('dialog').getByRole('button', { name, exact: true }).click()

async function check(page: Page): Promise<void> {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  const width = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(width).toBeLessThanOrEqual(PHONE.width)
}

/** As in offline.spec.ts */
async function setOffline(context: BrowserContext, offline: boolean): Promise<void> {
  if (context.browser()!.browserType().name() !== 'firefox') return context.setOffline(offline)
  if (offline) await context.route('**/api/**', route => route.abort())
  else await context.unroute('**/api/**')
}

/** Makes a group. The clipboard cannot always be read, so it refuses, and the page shows the link. */
async function linkOfNewGroup(page: Page): Promise<string> {
  await goByMenu(page, 'My groups')
  await page.getByRole('textbox', { name: 'Name of the group' }).fill(GROUP)
  await button(page, 'Create group').click()
  await button(page, 'Make a link').click()
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('not allowed'))
  })
  await button(page, `Copy link for ${GROUP}`).click()
  return page.getByRole('textbox', { name: `Link for ${GROUP}` }).inputValue()
}

test('a prediction that a group sees, until it is withdrawn', async ({
  page,
  address,
  openDevice,
}) => {
  test.slow() // axe needs its time in Firefox
  const omar = await signUp(page, address)
  const link = await linkOfNewGroup(page)
  await predict(page, CLAIM, '70', 'The new engine is there')
  await expect(main(page)).toContainText('Only you see it')

  // Omar reads what the group will see, and shares it
  await tab(page, 'Details').click()
  await expect(main(page)).toContainText('No group sees this.')
  await button(page, 'Share with a group').click()
  await expect(title(page)).toHaveText('Share with a group')
  await expect(title(page)).toBeFocused()
  await expect(page.getByRole('radio', { name: `${GROUP}, 1 member` })).toBeChecked()
  await expect(main(page)).toContainText('All your numbers and notes')
  await check(page)
  await button(page, 'Share').click()
  await expect(page.getByText(`${GROUP} sees this now.`)).toBeVisible()
  await expect(title(page)).toBeFocused()
  await expect(main(page)).toContainText(`Only you and ${GROUP} see it`)

  // Another number, and one by mistake
  await tab(page, 'Now').click()
  for (const number of ['55', '5']) {
    await button(page, 'Update my numbers').click()
    await expect(main(page)).toContainText(`${GROUP} sees your numbers and your note too.`)
    const field = page.getByRole('spinbutton', { name: 'Your probability for Yes' })
    await field.fill(number)
    await field.press('Tab')
    await button(page, 'Save').click()
    await expect(main(page)).toContainText(`${number}% Yes`)
  }

  // Baani joins later, and sees all of it
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  await signUp(other, `baani-${address}`)
  await other.goto(link)
  await button(other, 'Join the group').click()
  await expect(title(other)).toHaveText(GROUP)
  await expect(tab(other, 'Shared')).toHaveAttribute('aria-selected', 'true')
  await other.getByRole('link', { name: new RegExp(CLAIM) }).click()
  await expect(title(other)).toHaveText(CLAIM)
  await expect(title(other)).toBeFocused()
  await expect(main(other)).toContainText(
    `${omar} shares this with ${GROUP}. You can only read it.`
  )
  await expect(main(other)).toContainText('5% Yes')
  await check(other)

  // Omar deletes the wrong one, of which a line stays
  await tab(page, 'Log').click()
  await page
    .getByRole('button', { name: /^Delete the entry/ })
    .first()
    .click()
  await expect(page.getByRole('dialog')).toContainText(
    `${GROUP} still sees that there was an entry`
  )
  await confirm(page, 'Delete')
  await expect(page.getByText(/^Entry of .* deleted$/)).toBeVisible()
  await check(page)
  await other.reload()
  await expect(main(other)).toContainText('55% Yes')
  await tab(other, 'Log').click()
  await expect(other.getByRole('tabpanel')).toContainText('The new engine is there')
  await expect(other.getByRole('tabpanel')).toContainText(/Entry of .* deleted/)
  await expect(other.getByRole('tabpanel')).not.toContainText(/\b5%/)
  await expect(main(other).getByRole('button')).toHaveText(['Predict this too'])
  const claimUrl = other.url()

  // It is there without a connection too
  await other.evaluate(() => navigator.serviceWorker.ready.then(() => null))
  await setOffline(other.context(), true)
  await other.goto(claimUrl.replace(/#.*/, ''))
  await expect(other.getByText(/This is from .* can be out of date/)).toBeVisible()
  await expect(main(other)).toContainText('55% Yes')
  await setOffline(other.context(), false)

  // A prediction of her own starts with nothing but the text
  await button(other, 'Predict this too').click()
  await expect(other.getByRole('textbox', { name: 'Claim' })).toHaveValue(CLAIM)
  await expect(main(other)).toContainText('Filled in with a prediction from a group.')
  await expect(other.getByRole('textbox', { name: 'Why? (optional)' })).toHaveValue('')
  await other.goto(claimUrl)
  await expect(title(other)).toHaveText(CLAIM)

  // Omar takes it back: only a line stays
  await tab(page, 'Details').click()
  await button(page, `Stop sharing with ${GROUP}`).click()
  await expect(page.getByRole('dialog')).toContainText('The group sees that you have withdrawn')
  // It comes in, and so its colours are paler at first
  await page.getByRole('dialog').evaluate(async dialog => {
    await Promise.all(dialog.getAnimations({ subtree: true }).map(a => a.finished))
  })
  await check(page)
  await confirm(page, 'Stop sharing')
  await expect(page.getByText(`${GROUP} does not see this any more.`)).toBeVisible()
  await other.reload()
  await expect(title(other)).toHaveText('Page not found')
  await goByMenu(other, 'My groups')
  await other.getByRole('link', { name: GROUP }).click()
  await expect(other.getByRole('list', { name: 'Withdrawn predictions' })).toContainText(
    `${omar} withdrew a prediction`
  )
  await expect(main(other)).not.toContainText(CLAIM)
  await check(other)
  await setOffline(other.context(), true)
  await other.goto(claimUrl.replace(/#.*/, ''))
  await expect(title(other)).toHaveText('This page could not be loaded')
  await setOffline(other.context(), false)
})
