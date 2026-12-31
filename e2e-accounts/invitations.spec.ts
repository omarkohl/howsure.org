import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { readMail } from './helpers/mail'
import { addGuest, inviteByLink, inviteByMail, inviteUser, passDevice } from './helpers/people'
import { askForMail, expect, newUsername, predict, signUp, test } from './helpers/test'

const PHONE = { width: 390, height: 844 }

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })
const number = (page: Page, whose: string, outcome = 'Yes') =>
  page.getByRole('spinbutton', { name: `${whose} probability for ${outcome}` })
const amount = (page: Page) => page.getByRole('spinbutton', { name: 'You bet at most' })
const waiting = (page: Page) => page.getByRole('region', { name: /^Waiting for/ })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const confirm = (page: Page, name: string) =>
  page.getByRole('dialog').getByRole('button', { name, exact: true }).click()

/** Invites somebody with only a link, and returns it as the inviter copies it. */
async function sendLink(page: Page, name: string): Promise<string> {
  await button(page, 'Make it a wager').click()
  await inviteByLink(page, name)
  await amount(page).fill('10')
  await button(page, 'Create wager').click()
  return linkFor(page, name)
}

/** The clipboard of a test browser cannot always be read. So it refuses, and the page shows the link. */
async function linkFor(page: Page, name: string): Promise<string> {
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('not allowed'))
  })
  await button(page, `Copy invitation link for ${name}`).click()
  return page.getByRole('textbox', { name: `Invitation link for ${name}` }).inputValue()
}

async function takePart(page: Page, yes: string, most: string, why = ''): Promise<void> {
  await number(page, 'Your').fill(yes)
  await page.getByRole('textbox', { name: 'Why do you think so? (optional)' }).fill(why)
  await amount(page).fill(most)
  await button(page, 'Take part').click()
}

test('a guest who is added later gets the link by mail, and has an account already', async ({
  page,
  address,
  openDevice,
}) => {
  const victorsAddress = `victor-${address}`
  const other = await openDevice()
  const victor = await signUp(other, victorsAddress)
  await signUp(page, address)
  await predict(page, 'The bakery opens on Monday', '71')
  await sendLink(page, 'Bo') // so the wager waits
  await button(page, 'Invite someone else').click()
  await page.getByRole('combobox', { name: 'Who else bets with you?' }).fill('Vic')
  await page.getByRole('option', { name: /^Add Vic as a guest/ }).click()
  await button(page, 'Next').click()
  await expect(title(page)).toHaveText('What does Vic say?')
  await number(page, 'Vic’s').fill('20')
  await amount(page).fill('10')
  await page.getByRole('textbox', { name: /^Email address of Vic/ }).fill(victorsAddress)
  await button(page, 'Add Vic').click()
  await expect(page.getByText(`on its way to ${victorsAddress}`)).toBeVisible()
  await expect(button(page, 'Copy guest link for Vic')).toBeVisible()

  const mail = await readMail(victorsAddress, 2) // the first one was for the login
  expect(mail.subject).toContain('has a wager with you')
  expect(mail.text).not.toContain('bakery')
  await other.goto(mail.link)
  await expect(title(other)).toHaveText('Are you Vic?')
  await button(other, 'Yes, these are mine').click()
  await expect(title(other)).toHaveText('These wagers are yours now')

  // For the others, the guest is the person with the account now
  await page.reload()
  await expect(page.getByText(victor).first()).toBeVisible()
  await expect(page.getByText('Vic', { exact: true })).toHaveCount(0)
})

test('two people see the numbers of each other only when both have answered', async ({
  page,
  address,
  openDevice,
}) => {
  const omar = await signUp(page, address)
  const other = await openDevice()
  const bobsAddress = `bob-${address}`
  const bob = await signUp(other, bobsAddress)

  await predict(page, 'It will snow on New Year’s Eve', '71')
  await button(page, 'Make it a wager').click()
  await inviteUser(page, bob)
  await button(page, '20').click()
  await button(page, 'Create wager').click()
  await expect(waiting(page)).toHaveAccessibleName(`Waiting for ${bob}`)
  await expect(page.getByText(/Participants see it/)).toBeVisible()

  // Bob gets a mail, which does not say what it is about
  const mail = await readMail(bobsAddress, 2)
  expect(mail.text).toContain(omar)
  expect(mail.text).not.toContain('snow')
  await other.goto(mail.link)
  await expect(title(other)).toHaveText(`${omar} invites you to a wager`)
  await expect(
    other.getByRole('heading', { level: 2, name: 'It will snow on New Year’s Eve' })
  ).toBeVisible()
  await expect(other.getByRole('main')).not.toContainText(/71%|20\.00/)
  await expect(other).toHaveTitle('Invitation – HowSure Tools')

  // A last look by Omar: nothing of Bob, who is still typing
  await number(other, 'Your').fill('23')
  await page.reload()
  await expect(waiting(page)).toContainText('No numbers yet')
  await other.getByRole('textbox', { name: 'Why do you think so? (optional)' }).fill('Too warm')
  await amount(other).fill('7')
  await button(other, 'Take part').click()

  // Bob was the last one, so everybody sees everything
  await expect(other.getByText(/the wager has started/)).toBeVisible()
  await expect(other.getByText('You risk at most 7.00 $.')).toBeVisible()
  await expect(other.getByRole('main')).toContainText('71%')
  await page.reload()
  await expect(page.getByRole('main')).toContainText('23%')
  await expect(page.getByRole('main')).toContainText('Too warm')
  // Nobody can say alone what has happened

  // The link is used up, for Bob it leads to the wager
  await other.goto(mail.link)
  await expect(title(other)).toHaveText('You take part already')
  await other.getByRole('link', { name: 'Open the wager' }).click()
  await expect(title(other)).toHaveText('It will snow on New Year’s Eve')
})

test('somebody without an account joins with a link, and the wager goes on without a third', async ({
  page,
  address,
  openDevice,
}) => {
  await signUp(page, address)
  // Emil has an account, but does not answer
  const late = await openDevice()
  const emil = `emil-${address}`
  await signUp(late, emil)
  await predict(page, 'It will rain', '64')
  await button(page, 'Make it a wager').click()
  await inviteByLink(page, 'Chau')
  await inviteByMail(page, emil, 'Emil')
  await amount(page).fill('10')
  await button(page, 'Create wager').click()
  await expect(waiting(page)).toHaveAccessibleName('Waiting for Chau and Emil')
  await expect(page.getByText(`A link is on its way to ${emil}.`)).toBeVisible()
  await page.reload() // the address is not kept
  await expect(waiting(page)).toHaveAccessibleName('Waiting for Chau and Emil')
  await expect(page.getByText(emil)).toHaveCount(0)
  const link = await linkFor(page, 'Chau')

  // The login on the way does not lose the invitation, but shows what it is about only afterwards
  const phone = await openDevice()
  await phone.setViewportSize(PHONE)
  await phone.goto(link)
  await expect(title(phone)).toContainText('invites you to a wager')
  await expect(phone.getByText('It will rain')).toHaveCount(0)
  await phone.getByRole('link', { name: 'Log in or create an account' }).click()
  const chausAddress = `chau-${address}`
  await askForMail(phone, chausAddress)
  await phone.getByRole('textbox', { name: 'Code' }).fill((await readMail(chausAddress)).code)
  await phone.getByRole('main').getByRole('button', { name: 'Log in' }).click()
  const chau = newUsername()
  await phone.getByRole('textbox', { name: 'Username' }).fill(chau)
  await button(phone, 'Save').click()
  await expect(phone.getByRole('heading', { level: 2, name: 'It will rain' })).toBeVisible()
  await takePart(phone, '35', '5', 'The sky is blue')
  await expect(phone.getByText('You take part.')).toBeVisible()
  await expect(waiting(phone).getByRole('listitem').nth(1)).toContainText('Ready, numbers hidden')
  await expect(phone.getByText('64%')).toHaveCount(0)

  await page.reload()
  const chausPlace = waiting(page).getByRole('listitem').filter({ hasText: chau })
  await expect(chausPlace).toContainText('Ready, numbers hidden')
  // Elsewhere, "35" can be the minute at which a link ends
  await expect(chausPlace).not.toContainText(/35|5\.00|sky/)
  await expect(page.getByRole('main')).not.toContainText(/35%|sky/)

  // Chau thinks again, which nobody notices
  await button(phone, 'Change my numbers').click()
  await number(phone, 'Your').fill('45')
  await button(phone, 'Save').click()
  await expect(phone.getByText('Saved.')).toBeVisible()

  await button(page, 'Start without Emil').click()
  await confirm(page, 'Start')
  await expect(page.getByText('The wager has started.')).toBeVisible()
  await expect(page.getByRole('main')).toContainText('45%')
  await expect(page.getByText('You risk at most 5.00 $.')).toBeVisible()
  await phone.reload()
  await expect(phone.getByRole('main')).toContainText('64%')

  // Emil is too late
  await late.goto((await readMail(emil, 2)).link)
  await expect(title(late)).toHaveText('This invitation does not work any more')
})

test('nobody has to take part, and a link ends when it is renewed', async ({
  page,
  address,
  openDevice,
}) => {
  await signUp(page, address)
  await predict(page, 'It will hail', '30')
  const first = await sendLink(page, 'Baani')
  await button(page, 'New invitation link for Baani').click()
  await confirm(page, 'New link')
  await expect(page.getByText('Baani has a new link.')).toBeVisible()
  const second = await linkFor(page, 'Baani')
  expect(second).not.toBe(first)

  // Without an account
  const other = await openDevice()
  await other.goto(first)
  await expect(title(other)).toHaveText('This invitation does not work any more')
  await other.goto(second)
  await button(other, 'Do not take part').click()
  await confirm(other, 'Do not take part')
  await expect(title(other)).toHaveText('You do not take part')

  // Nobody else is left
  await page.reload()
  await expect(page.getByText('Open prediction')).toBeVisible()
  const third = await sendLink(page, 'Baani')

  await button(page, 'Withdraw the wager').click()
  await confirm(page, 'Withdraw')
  await expect(page.getByText(/It is a prediction again/)).toBeVisible()
  await expect(button(page, 'Make it a wager')).toBeVisible()
  await other.goto(third)
  await expect(title(other)).toHaveText('This invitation does not work any more')
})

test('whoever has joined can leave again, and the inviter decides on the present state', async ({
  page,
  address,
  openDevice,
}) => {
  await signUp(page, address)
  await predict(page, 'It will thaw', '30')
  await button(page, 'Make it a wager').click()
  for (const name of ['Baani', 'Chau']) await inviteByLink(page, name)
  await amount(page).fill('10')
  await button(page, 'Create wager').click()
  const link = await linkFor(page, 'Baani')
  const other = await openDevice()
  const baani = await signUp(other, `baani-${address}`)
  await other.goto(link)
  await takePart(other, '80', '3')
  await expect(other.getByText('You take part.')).toBeVisible()

  await page.reload()
  await button(page, 'Start without Chau').click()
  await expect(page.getByRole('dialog')).toContainText(baani)
  await button(other, 'Do not take part any more').click()
  await confirm(other, 'Do not take part')
  await expect(title(other)).toHaveText('Wagers and predictions')

  // What the dialog said is not true any more, so nothing happens before the user has seen that
  await confirm(page, 'Start')
  await expect(page.getByRole('alert')).toContainText('changed in the meantime')
  await expect(waiting(page)).toContainText('Not taking part')
  await expect(button(page, /^Start without/)).toHaveCount(0)
})

test('an invitation does not stay for the next person', async ({ page, address, openDevice }) => {
  await signUp(page, address)
  await predict(page, 'Our secret', '30')
  const link = await sendLink(page, 'Baani')
  const other = await openDevice()
  await signUp(other, `baani-${address}`)
  await other.goto(link)
  await number(other, 'Your').fill('80')
  await button(other, /^Menu of/).click()
  await button(other, 'Log out').click()
  await expect(other.getByText('Our secret')).toHaveCount(0)
  await other.goBack()
  await expect(other.getByText('Our secret')).toHaveCount(0)
  await expect(button(other, 'Take part')).toHaveCount(0)
})

test.describe('Privacy', () => {
  // Behind a service worker, WebKit hides the requests from the test
  test.use({ serviceWorkers: 'block' })

  test('analytics never get the link of an invitation', async ({
    page,
    address,
    openDevice,
    analytics,
  }) => {
    await signUp(page, address)
    await predict(page, 'Our secret', '30')
    const link = await sendLink(page, 'Baani')
    const other = await openDevice()
    await expect.poll(() => analytics.at(-1)?.path).toBe('/wagers')
    analytics.length = 0
    await other.goto(link)
    await other.getByRole('link', { name: 'Log in or create an account' }).click()
    await expect(title(other)).toHaveText('Log in')
    await expect
      .poll(() => analytics)
      .toEqual([
        { path: '/join', title: '/join' },
        { path: '/login', title: '/login' },
      ])
  })
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true, viewport: PHONE })

  const LONG = 'Donaudampfschifffahrtsgesellschaftskapitänsmützenabzeichen'

  /** No problems that axe can detect, and no scrolling sideways. */
  const check = async (page: Page) => {
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width).toBeLessThanOrEqual(PHONE.width)
  }

  test('eight people with long names fit on a phone', async ({ page, address, openDevice }) => {
    test.slow() // axe needs its time in Firefox
    await signUp(page, address)
    await predict(page, `Who finds the ${LONG}?`, '30')
    await button(page, 'Make it a wager').click()
    await addGuest(page, LONG.slice(0, 50))
    for (let i = 0; i < 6; i++) {
      await inviteByLink(page, `${i}${LONG.slice(0, 49)}`)
    }
    await check(page)
    await passDevice(page, '5', { [LONG.slice(0, 50)]: {} })
    await expect(waiting(page).getByRole('listitem')).toHaveCount(8)
    await expect(button(page, 'Invite someone else')).toHaveCount(0)
    await check(page)
    await button(page, 'Change my numbers').click()
    await check(page)
    await button(page, 'Cancel').click()
    await button(page, `Withdraw the invitation of 5${LONG.slice(0, 49)}`).click()
    await check(page)
    await confirm(page, 'Withdraw')
    await button(page, 'Invite someone else').click()
    await check(page)
    await button(page, 'Cancel').click()
    const link = await linkFor(page, `0${LONG.slice(0, 49)}`)

    const other = await openDevice()
    await other.setViewportSize(PHONE)
    await other.goto(link)
    await expect(title(other)).toContainText('invites you')
    await signUp(other, `baani-${address}`)
    await other.goto(link)
    await expect(button(other, 'Take part')).toBeVisible()
    expect(await other.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      PHONE.width
    )
  })

  test('the page of a link works for everybody', async ({ page, address, browser }) => {
    await signUp(page, address)
    await predict(page, `Who finds the ${LONG}?`, '30')
    const link = await sendLink(page, 'Baani')
    const context = await browser.newContext({ bypassCSP: true, viewport: PHONE })
    const other = await context.newPage()
    await other.goto(link)
    await expect(title(other)).toContainText('invites you')
    await check(other)
    await context.close()
    // The inviter sees the same page with another text
    await page.goto(link)
    await expect(title(page)).toHaveText('This link is for somebody else')
    await check(page)
  })
})

test('somebody tells their numbers after all, and takes over the wagers later with the same link', async ({
  page,
  address,
  openDevice,
}) => {
  await signUp(page, address)
  await predict(page, 'It will thaw', '30')
  const link = await sendLink(page, 'Zoe')
  await button(page, 'Enter their numbers myself: Zoe').click()
  await expect(title(page)).toHaveText('What does Zoe say?')
  await expect(page.getByText(/Nobody is missing any more, so the wager starts/)).toBeVisible()
  await number(page, 'Zoe’s').fill('80')
  await amount(page).fill('5')
  await button(page, 'Save and start').click()
  await expect(page.getByRole('main')).toContainText('80%')

  const other = await openDevice()
  await signUp(other, `zoe-${address}`)
  await other.goto(link)
  await expect(title(other)).toHaveText('Are you Zoe?')
  await expect(other.getByRole('main')).toContainText('It will thaw')
  await button(other, 'Yes, these are mine').click()
  await expect(title(other)).toHaveText('These wagers are yours now')
})
