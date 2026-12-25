import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { readMail } from './helpers/mail'
import { askForMail, expect, signUp, test } from './helpers/test'

test.describe('Login', () => {
  test('a new user logs in with the code and chooses a username', async ({ page, address }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Log in' }).click()
    await askForMail(page, address)

    const mail = await readMail(address)
    expect(mail.subject).toBe(`${mail.code} is your code for HowSure`)
    await page.getByRole('textbox', { name: 'Code' }).fill(mail.code)
    await page.getByRole('main').getByRole('button', { name: 'Log in' }).click()

    await expect(page.getByRole('heading', { name: 'Choose a username' })).toBeVisible()
    const username = `new-${Date.now() % 1e9}`
    await page.getByRole('textbox', { name: 'Username' }).fill(username)
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page.getByRole('heading', { name: `Hello, ${username}` })).toBeVisible()

    const nav = page.getByRole('navigation', { name: 'Main' })
    await expect(nav.getByRole('link')).toHaveText([
      'Home',
      'Predictions',
      'Wagers',
      'Groups',
      'Stats',
      'New',
    ])
    await page.getByRole('link', { name: 'Calculator without saving' }).click()
    await expect(page.getByRole('heading', { name: 'Wager Calculator', level: 1 })).toBeVisible()

    await page.reload()
    await page.getByRole('link', { name: 'Account', exact: true }).click()
    await expect(page.getByRole('definition').filter({ hasText: username })).toBeVisible()
    await expect(page.getByText(address)).toBeVisible()
  })

  test('one can read about accounts and privacy before the login', async ({ page, address }) => {
    await page.setViewportSize({ width: 390, height: 800 })
    await page.goto('/')
    await page.getByRole('link', { name: 'Log in' }).click()
    await page.getByRole('link', { name: 'who can read it' }).click()
    await expect(page.getByRole('heading', { name: 'Accounts and privacy' })).toBeFocused()
    await expect(page.getByRole('heading', { name: 'What stays on my device?' })).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    ).toBe(true)

    await page.goBack()
    await askForMail(page, address)
  })

  test('two new accounts in one browser are not mixed up', async ({
    page,
    context,
    address,
    openDevice,
  }) => {
    const chooseUsername = (tab: Page) => tab.getByRole('heading', { name: 'Choose a username' })
    await page.goto('/login')
    await askForMail(page, address)
    await page.getByRole('textbox', { name: 'Code' }).fill((await readMail(address)).code)
    await page.getByRole('main').getByRole('button', { name: 'Log in' }).click()
    await expect(chooseUsername(page)).toBeVisible()

    // Somebody else opens the link from their mail in a second tab, also for the first time
    const other = `other-${address}`
    const elsewhere = await openDevice()
    await elsewhere.goto('/login')
    await askForMail(elsewhere, other)
    const second = await context.newPage()
    await second.goto((await readMail(other)).link)
    await second.getByRole('button', { name: `Log in as ${other}` }).click()
    await expect(chooseUsername(second)).toBeVisible()

    // The first tab still shows the first account
    const mine = `mine-${Date.now() % 1e9}`
    await expect(page.getByText(`You are logged in as ${address}.`)).toBeVisible()
    await page.getByRole('textbox', { name: 'Username' }).fill(mine)
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page.getByRole('alert')).toContainText('logged in to another account now')
    await expect(page.getByText(`You are logged in as ${other}.`)).toBeVisible()

    // So the name is still free, and the second account has none
    await second.reload()
    await expect(chooseUsername(second)).toBeVisible()
    await second.getByRole('textbox', { name: 'Username' }).fill(mine)
    await second.getByRole('button', { name: 'Save', exact: true }).click()
    await second.getByRole('link', { name: 'Account', exact: true }).click()
    await expect(second.getByText(other)).toBeVisible()
  })

  test('the link works on another device, once', async ({ page, address, openDevice }) => {
    const username = await signUp(page, address)
    const laptop = await openDevice()
    await laptop.goto('/login')
    await askForMail(laptop, address)
    const { link } = await readMail(address, 2)

    const phone = await openDevice()
    await phone.goto(link)
    await expect(phone).toHaveURL('/login') // without the token
    await phone.getByRole('button', { name: `Log in as ${address}` }).click()
    await expect(phone.getByRole('heading', { name: `Hello, ${username}` })).toBeVisible()

    const late = await openDevice()
    await late.goto(link)
    await expect(late.getByRole('alert')).toContainText('was used already')
    await expect(late.getByRole('textbox', { name: 'Email address' })).toBeVisible()
  })

  test('a link into another account says so before it logs in', async ({
    page,
    address,
    openDevice,
  }) => {
    const username = await signUp(page, address)
    const other = `somebody-else-with-a-long-name-${address}`
    const stranger = await openDevice()
    await stranger.goto('/login')
    await askForMail(stranger, other)

    await page.goto((await readMail(other)).link)
    await expect(page.getByRole('button', { name: `Log in as ${other}` })).toBeVisible()
    await expect(page.getByText(`You are logged in as ${username} now.`)).toBeVisible()
    await page.setViewportSize({ width: 390, height: 844 })
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width).toBeLessThanOrEqual(390)
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByRole('heading', { name: `Hello, ${username}` })).toBeVisible()
  })

  test('a wrong code can be corrected, also after a reload', async ({ page, address }) => {
    await page.goto('/login')
    await askForMail(page, address)
    const { code } = await readMail(address)
    await page.getByRole('textbox', { name: 'Code' }).fill(code === '000000' ? '000001' : '000000')
    await page.getByRole('main').getByRole('button', { name: 'Log in' }).click()
    await expect(page.getByRole('alert')).toContainText('4 more tries')
    await page.reload()
    await page.getByRole('textbox', { name: 'Code' }).fill(`${code.slice(0, 3)} ${code.slice(3)}`)
    await page.getByRole('main').getByRole('button', { name: 'Log in' }).click()
    await expect(page.getByRole('heading', { name: 'Choose a username' })).toBeVisible()
  })

  test('log out here, then on all devices', async ({ page, address, openDevice }) => {
    const username = await signUp(page, address)
    const phone = await openDevice()
    await phone.goto('/login')
    await askForMail(phone, address)
    await phone.goto((await readMail(address, 2)).link)
    await phone.getByRole('button', { name: `Log in as ${address}` }).click()
    await expect(phone.getByRole('heading', { name: `Hello, ${username}` })).toBeVisible()

    await page.getByRole('link', { name: 'Account', exact: true }).click()
    await page.getByRole('button', { name: 'Log out', exact: true }).click()
    await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible()
    await phone.reload()
    await expect(phone.getByRole('heading', { name: `Hello, ${username}` })).toBeVisible()

    await page.getByRole('link', { name: 'Log in' }).click()
    await askForMail(page, address)
    await page.getByRole('textbox', { name: 'Code' }).fill((await readMail(address, 3)).code)
    await page.getByRole('main').getByRole('button', { name: 'Log in' }).click()
    await page.getByRole('link', { name: 'Account', exact: true }).click()
    await page.getByRole('button', { name: 'Log out on all devices' }).click()
    await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible()

    await phone.reload()
    await expect(phone.getByRole('alert')).toContainText('Your session has ended')
    await phone.getByRole('link', { name: 'Log in again' }).click()
    await expect(phone.getByRole('textbox', { name: 'Email address' })).toBeVisible()
  })

  test('with the keyboard only, on a phone', async ({ page, address }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/login')
    await expect(page.getByRole('textbox', { name: 'Email address' })).toBeFocused()
    await page.keyboard.type(address)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('textbox', { name: 'Code' })).toBeFocused()
    await page.keyboard.type((await readMail(address)).code)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('textbox', { name: 'Username' })).toBeFocused()
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width).toBeLessThanOrEqual(390)
  })
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('the pages of the login have no detectable problems', async ({ page, address }) => {
    const check = async () =>
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await page.goto('/privacy')
    await check()
    await page.goto('/login')
    await check()
    await askForMail(page, address)
    await check()
    await page.getByRole('textbox', { name: 'Code' }).fill('1')
    await page.getByRole('main').getByRole('button', { name: 'Log in' }).click()
    await expect(page.getByRole('alert')).toBeVisible()
    await check()
    await page.getByRole('textbox', { name: 'Code' }).fill((await readMail(address)).code)
    await page.getByRole('main').getByRole('button', { name: 'Log in' }).click()
    await expect(page.getByRole('textbox', { name: 'Username' })).toBeVisible()
    await check()
    await page.getByRole('textbox', { name: 'Username' }).fill(`axe${Date.now() % 1e9}`)
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page.getByRole('heading', { name: /^Hello/ })).toBeVisible()
    await check()
    await page.getByRole('link', { name: 'Account', exact: true }).click()
    await expect(page.getByText(address)).toBeVisible()
    await check()
  })
})
