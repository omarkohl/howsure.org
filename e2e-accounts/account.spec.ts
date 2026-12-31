import { readFileSync } from 'fs'
import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { readMail } from './helpers/mail'
import { askForMail, expect, predict, signUp, test, goByMenu } from './helpers/test'
import { commonWager } from './helpers/wager'
import { answer } from './helpers/vote'
import { dropdown, pick } from '../e2e/helpers/pick'

const PHONE = { width: 390, height: 844 }

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const code = (page: Page) => page.getByRole('textbox', { name: 'Code' })

async function openAccount(page: Page): Promise<void> {
  await goByMenu(page, 'Account')
  await expect(title(page)).toHaveText('Account')
}

async function logIn(page: Page, address: string, nth: number): Promise<void> {
  await page.goto('/login')
  await askForMail(page, address)
  await code(page).fill((await readMail(address, nth)).code)
  await page.getByRole('main').getByRole('button', { name: 'Log in' }).click()
}

/** The first of the two codes for another address. The mail before was for the login. */
async function codeFromPresent(page: Page, address: string): Promise<void> {
  await expect(page.getByText(`We sent a mail to ${address}`)).toBeVisible()
  await code(page).fill((await readMail(address, 2)).code)
  await button(page, 'Next').click()
  await expect(code(page)).toHaveValue('')
}

/** Everything that the app has stored in this browser: the keys and the names of the caches */
const stored = (page: Page) =>
  page.evaluate(async () => [
    ...Object.keys(localStorage),
    ...Object.keys(sessionStorage),
    ...(await caches.keys()).filter(name => name.startsWith('howsure')),
  ])

test('a picture takes the place of the initials, also for those in a wager', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await commonWager(page, other, address, 'It snows')
  const picture = (of: Page) => of.locator('img[src^="/api/pictures/"]')
  await expect(picture(page)).toHaveCount(0)

  await openAccount(page)
  const part = page.getByRole('region', { name: 'Your picture' })
  await page.getByLabel('Your picture').last().setInputFiles('public/og-image.png')
  await expect(part.getByRole('status')).toHaveText('Your picture is saved.')
  await expect(picture(page).first()).toBeVisible()
  await other.reload()
  await expect(picture(other).first()).toBeVisible()

  await page
    .getByLabel('Your picture')
    .last()
    .setInputFiles({ name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('no picture') })
  await expect(part.getByRole('alert')).toContainText('Choose another one')
  await part.getByRole('button', { name: 'Remove the picture' }).click()
  await expect(part.getByRole('status')).toHaveText('Your picture is removed.')
  await expect(picture(page)).toHaveCount(0)
})

test('another address leads to the same account', async ({ page, address, openDevice }) => {
  const name = await signUp(page, address)
  await predict(page, 'The bridge opens', '70')
  await openAccount(page)
  await button(page, 'Change email address').click()
  const next = `new.${address}`
  await page.getByRole('textbox', { name: 'New email address' }).fill(next)
  await page.keyboard.press('Enter')
  await codeFromPresent(page, address)
  await expect(code(page)).toBeFocused()

  // The user reads the mail, and the phone has dropped the app in the meantime
  await page.reload()
  await code(page).fill((await readMail(next)).code)
  await button(page, 'Change address').click()
  await expect(title(page)).toHaveText('Account')
  await expect(title(page)).toBeFocused()
  await expect(page.getByText(`the mails to log in go to ${next}`)).toBeVisible()
  await expect(page.getByRole('definition').filter({ hasText: next })).toBeVisible()
  const notice = await readMail(address, 3)
  expect(notice.subject).toBe('The address of your HowSure account was changed')
  expect(notice.text).not.toContain(next)

  const other = await openDevice()
  await logIn(other, next, 2)
  await expect(title(other)).toHaveText(`Hello, ${name}`)
})

test('the user takes other names and logs out from the menu', async ({ page, address }) => {
  const name = await signUp(page, address)
  await goByMenu(page, 'Account')
  await expect(title(page)).toHaveText('Account')
  await button(page, 'Change username').click()
  const next = `${name}-2`
  await page.getByRole('textbox', { name: 'Username' }).fill(next)
  await page.keyboard.press('Enter')
  await expect(page.getByText(`Your username is ${next} now.`)).toBeVisible()
  // The way back is closed, as the page has said
  await button(page, 'Change username').click()
  await expect(page.getByText(`Nobody can take “${next}” again after a change`)).toBeVisible()
  await page.getByRole('textbox', { name: 'Username' }).fill(name)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('alert')).toContainText('This name is taken.')
  await button(page, 'Cancel').click()
  await button(page, 'Add name').click()
  await page.getByRole('textbox', { name: 'Your name' }).fill('Bob Müller')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Your name is Bob Müller now.')).toBeVisible()
  await expect(page.getByRole('definition').filter({ hasText: next })).toBeVisible()
  await goByMenu(page, 'Home')
  await expect(title(page)).toHaveText('Hello, Bob Müller')

  await button(page, 'Menu of Bob Müller').click()
  await button(page, 'Log out').click()
  await expect(title(page)).toHaveText('Betting is a tax on bullshit')
  await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible()
})

test('an address with an account learns it from the mail, the user does not', async ({
  page,
  address,
  openDevice,
}) => {
  await signUp(await openDevice(), address)
  await signUp(page, `new.${address}`)
  await openAccount(page)
  await button(page, 'Change email address').click()
  await page.getByRole('textbox', { name: 'New email address' }).fill(address)
  await button(page, 'Send code').click()
  await codeFromPresent(page, `new.${address}`)
  await expect(page.getByText(`We sent a mail to ${address}`)).toBeVisible()
  const mail = await readMail(address, 2)
  expect(mail.subject).toBe('This address has a HowSure account already')
  expect(mail.code).toBe('')
  await code(page).fill('123456')
  await button(page, 'Change address').click()
  await expect(page.getByRole('alert')).toContainText('The code is not right')
  await button(page, 'Cancel').click()
  await expect(page.getByRole('definition').filter({ hasText: 'new.' })).toBeVisible()
})

test('a deleted account leaves nothing behind', async ({ page, address, openDevice }) => {
  const name = await signUp(page, address)
  await predict(page, 'The bridge opens', '70')
  const claim = page.url()
  const phone = await openDevice()
  await logIn(phone, address, 2)
  await expect(title(phone)).toHaveText(`Hello, ${name}`)

  await openAccount(page)
  await button(page, 'Delete account').click()
  await expect(title(page)).toHaveText('Delete account')
  const download = page.waitForEvent('download')
  await button(page, 'Download everything').click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(new RegExp(`^howsure-${name}-[0-9-]{10}\\.json$`))
  const { account, claims } = JSON.parse(readFileSync(await file.path(), 'utf8'))
  expect(account).toMatchObject({ username: name, email: address })
  expect(claims).toMatchObject([
    { text: 'The bridge opens', entries: [{ probabilities: { Yes: 70, No: 30 } }] },
  ])

  await button(page, 'Send me a code').click()
  await expect(code(page)).toBeFocused()
  const mail = await readMail(address, 3)
  expect(mail.subject).toContain('to delete your HowSure account')
  await code(page).fill(mail.code)
  await button(page, 'Delete my account').click()
  await expect(page.getByRole('alert')).toContainText('Your account is deleted')
  await expect(title(page)).toHaveText('Betting is a tax on bullshit')
  expect(await stored(page)).toEqual([])

  // The other device notices, and nothing opens the claim any more
  await phone.goto(claim)
  await expect(phone.getByText('Your session has ended.')).toBeVisible()
  await expect(phone.getByText('The bridge opens')).toHaveCount(0)
})

test('a common wager goes on without the account of the other person', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  const { bob, bobsAddress } = await commonWager(page, other, address, 'It snows')
  await button(other, 'Resolve').click()
  await button(other, 'No').click()
  await button(other, 'Propose').click()
  await expect(button(other, 'Withdraw the proposal')).toBeVisible()

  await openAccount(other)
  await button(other, 'Delete account').click()
  await button(other, 'Send me a code').click()
  await code(other).fill((await readMail(bobsAddress, 3)).code)
  await button(other, 'Delete my account').click()
  await expect(other.getByRole('alert')).toContainText('Your account is deleted')

  await page.reload()
  await expect(page.getByText('Deleted account').first()).toBeVisible()
  await expect(page.getByRole('main')).not.toContainText(bob)
  await expect(page.getByText('Somebody with a deleted account proposes')).toBeVisible()
  await answer(page, 'Agree')
  const result = page.getByRole('region', { name: 'Result', exact: true })
  await expect(result).toContainText('You pay Deleted account')
  // Nobody else could say it
  await result.getByRole('button', { name: /^Paid/ }).click()
  await expect(result).toContainText('You have paid Deleted account')

  await openAccount(page)
  await button(page, 'Change username').click()
  await page.getByRole('textbox', { name: 'Username' }).fill(bob)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('alert')).toContainText('This name is taken.')
})

test('the reminder can be turned off', async ({ page, address }) => {
  await signUp(page, address)
  await openAccount(page)
  const reminder = page.getByRole('checkbox', { name: /^Send me a mail when the day/ })
  await expect(reminder).toBeChecked()
  await reminder.uncheck()
  await expect(page.getByText('You get no mails about expected results any more.')).toBeVisible()
  await page.reload()
  await expect(reminder).not.toBeChecked()
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('the account page works for everybody on a phone', async ({ page, address }) => {
    await page.setViewportSize(PHONE)
    await signUp(page, address)
    await openAccount(page)
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width).toBeLessThanOrEqual(PHONE.width)
    }
    await check()
    await button(page, 'Add name').click()
    await check()
    await button(page, 'Cancel').click()
    await button(page, 'Change username').click()
    await check()
    await button(page, 'Cancel').click()
    await button(page, 'Change email address').click()
    await check()
    await page.getByRole('textbox', { name: 'New email address' }).fill(`new.${address}`)
    await page.keyboard.press('Enter')
    await expect(code(page)).toBeFocused()
    await check()
    await codeFromPresent(page, address)
    await expect(page.getByText('Now the code from your new address.')).toBeVisible()
    await check()
    await page.goBack()
    await expect(title(page)).toHaveText('Account')
    await button(page, 'Delete account').click()
    await expect(title(page)).toBeFocused()
    await check()
    await button(page, 'Send me a code').click()
    await expect(code(page)).toBeFocused()
    await check()
    await button(page, 'Delete my account').click()
    await expect(page.getByRole('alert')).toContainText('Enter the 6 digits')
    await check()
  })
})

test('days are written as the user likes, also in the fields', async ({ page, address }) => {
  await signUp(page, address)
  await goByMenu(page, 'Account')
  await pick(dropdown(page, 'How days are written'), '31.12.2026')
  await page.setViewportSize({ width: 390, height: 844 })
  await goByMenu(page, 'New wager')
  await page.getByRole('textbox', { name: 'Claim' }).fill('It rains')
  const day = page.getByLabel('When do you expect the result? (optional)')
  await day.fill('31.12.2098')
  await page.getByRole('button', { name: '1 day later' }).click()
  await expect(day).toHaveValue('01.01.2099')
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations).toEqual([])
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByText(/01\.01\.2099/).first()).toBeVisible()
})
