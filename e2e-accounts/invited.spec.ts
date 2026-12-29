import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { readMail } from './helpers/mail'
import { inviteByLink, inviteUser } from './helpers/people'
import { expect, goByMenu, predict, signUp, test } from './helpers/test'

/** What is around the page of a wager with others: the start page, the lists, mails and blocks. */

const PHONE = { width: 390, height: 844 }
test.use({ viewport: PHONE })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const invitations = (page: Page) => page.getByRole('region', { name: 'Invitations' })
const rounds = (page: Page) => page.getByRole('region', { name: 'Open', exact: true })
const amount = (page: Page) => page.getByRole('spinbutton', { name: 'You bet at most' })
const confirm = (page: Page, name: string) =>
  page.getByRole('dialog').getByRole('button', { name, exact: true }).click()

/** Writes a claim down and invites somebody with an account, and others with a link. */
async function invite(page: Page, claim: string, username: string, ...links: string[]) {
  await predict(page, claim, '71')
  await button(page, 'Make it a wager').click()
  await inviteUser(page, username)
  for (const name of links) await inviteByLink(page, name)
  await amount(page).fill('20')
  await page.getByRole('button', { name: 'Create wager' }).click()
  await expect(page.getByRole('region', { name: /^Waiting for/ })).toContainText(username)
}

test('an invitation goes from the mail over the start page to the common wager', async ({
  page,
  address,
  openDevice,
}) => {
  const omar = await signUp(page, address)
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const bobsAddress = `bob-${address}`
  const bob = await signUp(other, bobsAddress)
  await invite(page, 'The bridge opens in May', bob, 'Chau')
  expect((await readMail(bobsAddress, 2)).subject).toBe(`${omar} invites you to a wager`)

  // Bob does not use the link in the mail, but opens the app
  await other.goto('/')
  await expect(invitations(other)).toContainText(`${omar} invites you to a wager`)
  await expect(other.getByRole('main')).not.toContainText('bridge')
  await invitations(other)
    .getByRole('link', { name: `Look at the invitation of ${omar}` })
    .click()
  await expect(title(other)).toHaveText(`${omar} invites you to a wager`)
  await other.getByRole('spinbutton', { name: 'Your probability for Yes' }).fill('23')
  await amount(other).fill('7')
  await button(other, 'Take part').click()
  await expect(title(other)).toHaveText('The bridge opens in May')

  // It waits for Chau, and shows nothing of Omar
  await goByMenu(other, 'Home')
  await expect(rounds(other).getByRole('link')).toContainText('The bridge opens in May')
  await expect(rounds(other)).toContainText('23%')
  await expect(other.getByRole('main')).not.toContainText('71%')
  await expect(invitations(other)).toHaveCount(0)
  await goByMenu(page, 'Wagers and predictions')
  await expect(page.getByText('Waiting for Chau')).toBeVisible()
  await expect(page.getByRole('main')).not.toContainText('23%')

  await page.getByRole('link', { name: /The bridge opens in May/ }).click()
  await button(page, 'Start without Chau').click()
  await confirm(page, 'Start')
  await expect(page.getByRole('main')).toContainText('23%')
  await rounds(other).getByRole('link').click()
  await expect(other.getByRole('main')).toContainText('71%')
})

test('whoever has not answered is at the table, and a no is told until one closes it', async ({
  page,
  address,
  openDevice,
}) => {
  await signUp(page, address)
  const other = await openDevice()
  const bob = await signUp(other, `bob-${address}`)
  await invite(page, 'The bridge opens in May', bob)

  await goByMenu(page, 'Home')
  await page.getByRole('group', { name: 'The table' }).getByRole('button', { name: bob }).click()
  await expect(rounds(page)).toContainText(`Waiting for ${bob}`)
  await button(page, 'Back to overview').click()

  await other.goto('/')
  await invitations(other).getByRole('link', { name: 'Look at the invitation' }).click()
  await button(other, 'Do not take part').click()
  await confirm(other, 'Do not take part')
  await expect(title(other)).toHaveText('You do not take part')

  await page.reload()
  const news = page.getByRole('list', { name: 'News of your invitations' })
  await expect(news).toContainText(`${bob} does not take part in “The bridge opens in May”.`)
  await news.getByRole('link', { name: `Invite ${bob} again` }).click()
  await expect(button(page, 'Create wager')).toBeVisible()
  await expect(page.getByRole('main')).toContainText(bob)
  await page.goBack()
  await news.getByRole('button', { name: 'Close' }).click()
  await expect(news).toHaveCount(0)
  await page.reload()
  await expect(page.getByText('Nothing waits for you now.')).toBeVisible()
  await expect(news).toHaveCount(0)
})

test('the link in a mail turns the mails about invitations off', async ({
  page,
  address,
  openDevice,
}) => {
  await signUp(page, address)
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const bobsAddress = `bob-${address}`
  const bob = await signUp(other, bobsAddress)
  await invite(page, 'It snows', bob)
  const { text } = await readMail(bobsAddress, 2)

  // Read on a device where nobody is logged in
  const third = await openDevice()
  await third.goto(/\S+\/invitations#\S+/.exec(text)![0])
  await expect(title(third)).toHaveText('Turn off mails about invitations?')
  await button(third, 'Turn off').click()
  await expect(title(third)).toHaveText('Mails about invitations are off')

  await goByMenu(other, 'Account')
  const setting = other.getByRole('checkbox', { name: /when somebody invites me/ })
  await expect(setting).not.toBeChecked()
  await expect(other.getByRole('checkbox', { name: /expect a result/ })).toBeChecked()
  await setting.check()
  await expect(other.getByText('You get a mail when somebody invites you.')).toBeVisible()
  await other.reload()
  await expect(setting).toBeChecked()
})

test('whoever is blocked disappears from the start page and notices nothing', async ({
  page,
  address,
  openDevice,
}) => {
  const omar = await signUp(page, address)
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const bob = await signUp(other, `bob-${address}`)
  await invite(page, 'It snows', bob)
  await other.goto('/')
  await button(other, `Block ${omar}`).click()
  await confirm(other, 'Block')
  await expect(other.getByText(`${omar} is blocked.`)).toBeFocused()
  await expect(invitations(other)).toHaveCount(0)
  await other.reload()
  await expect(other.getByRole('button', { name: 'New prediction' })).toBeVisible()
  await expect(other.getByText(/A prediction or wager|you see how good/)).toBeVisible()
  await expect(invitations(other)).toHaveCount(0)

  await page.reload()
  await expect(page.getByRole('region', { name: `Waiting for ${bob}` })).toContainText(
    'No numbers yet'
  )

  await goByMenu(other, 'Account')
  await button(other, `Unblock ${omar}`).click()
  await expect(other.getByText('You have blocked nobody.')).toBeVisible()
  await goByMenu(other, 'Home')
  await expect(invitations(other)).toContainText(omar)

  // The other way: by name
  await goByMenu(other, 'Account')
  await other.getByRole('textbox', { name: 'Username to block' }).fill(omar)
  await other.keyboard.press('Enter')
  await expect(other.getByRole('list', { name: 'Blocked' })).toContainText(omar)
})

test.describe('The address', () => {
  // In WebKit, the requests of a page with a service worker cannot be seen
  test.use({ serviceWorkers: 'block' })

  test('analytics never get the link that turns the mails off', async ({ page, analytics }) => {
    await page.goto('/invitations#NOT-A-TOKEN')
    await button(page, 'Turn off').click()
    await expect(page.getByRole('alert')).toHaveText('This link does not work any more.')
    await expect.poll(() => analytics).toEqual([{ path: '/invitations', title: '/invitations' }])
  })
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('invitations, wagers and blocked people fit on a phone', async ({
    page,
    address,
    openDevice,
  }) => {
    test.slow() // axe needs its time in Firefox
    const check = async (page: Page) => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width).toBeLessThanOrEqual(PHONE.width)
    }
    const omar = await signUp(page, address)
    const other = await openDevice()
    await other.setViewportSize(PHONE)
    const bob = await signUp(other, `bob-${address}`)
    await invite(page, 'Donaudampfschifffahrtsgesellschaftskapitänsmütze'.repeat(3), bob)
    await goByMenu(page, 'Home')
    await expect(rounds(page)).toBeVisible()
    await check(page)
    await goByMenu(page, 'Wagers and predictions')
    await expect(page.getByText(`Waiting for ${bob}`)).toBeVisible()
    await check(page)

    await other.goto('/')
    await expect(invitations(other)).toBeVisible()
    await check(other)
    await invitations(other).getByRole('link').click()
    await expect(button(other, `Block ${omar}`)).toBeVisible()
    await check(other)
    await button(other, `Block ${omar}`).click()
    await expect(other.getByRole('dialog').getByRole('button', { name: 'Cancel' })).toBeVisible()
    await check(other)
    await confirm(other, 'Block')
    await expect(title(other)).toHaveText(`${omar} is blocked`)
    await check(other)
    await goByMenu(other, 'Account')
    await expect(other.getByRole('list', { name: 'Blocked' })).toBeVisible()
    await check(other)
    await other.goto('/invitations#NOT-A-TOKEN')
    await expect(button(other, 'Turn off')).toBeVisible()
    await check(other)
  })
})
