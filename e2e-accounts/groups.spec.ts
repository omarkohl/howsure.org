import AxeBuilder from '@axe-core/playwright'
import type { BrowserContext, Page } from '@playwright/test'
import { readMail } from './helpers/mail'
import { commonWager } from './helpers/wager'
import { askForMail, expect, goByMenu, newUsername, signUp, test } from './helpers/test'

const PHONE = { width: 390, height: 844 }
test.use({ viewport: PHONE })

const title = (page: Page) => page.getByRole('heading', { level: 1 })
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const members = (page: Page) => page.getByRole('list', { name: 'Members' }).getByRole('listitem')
const confirm = (page: Page, name: string) =>
  page.getByRole('dialog').getByRole('button', { name, exact: true }).click()

async function createGroup(page: Page, name: string): Promise<void> {
  await goByMenu(page, 'My groups')
  await expect(page.getByText('You are in no group yet.')).toBeVisible()
  await page.getByRole('textbox', { name: 'Name of the group' }).fill(name)
  await button(page, 'Create group').click()
  await expect(title(page)).toHaveText(name)
  await expect(title(page)).toBeFocused()
}

/** The clipboard of a test browser cannot always be read. So it refuses, and the page shows the link. */
async function newLink(page: Page, group: string): Promise<string> {
  await button(page, 'Make a link').click()
  await expect(page.getByText('There is a new link.')).toBeVisible()
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('not allowed'))
  })
  await button(page, `Copy invitation link for ${group}`).click()
  return page.getByRole('textbox', { name: `Invitation link for ${group}` }).inputValue()
}

/** As in offline.spec.ts */
async function setOffline(context: BrowserContext, offline: boolean): Promise<void> {
  if (context.browser()!.browserType().name() !== 'firefox') return context.setOffline(offline)
  if (offline) await context.route('**/api/**', route => route.abort())
  else await context.unroute('**/api/**')
}

test('a group from its first link to its last member', async ({ page, address, openDevice }) => {
  test.slow()
  const omar = await signUp(page, address)
  await createGroup(page, 'Tuesday choir')
  const link = await newLink(page, 'Tuesday choir')

  // Baani has no account yet: the link leads through the login and the username, and back
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  await other.goto(link)
  await expect(title(other)).toHaveText('You are invited to a group')
  await expect(other.getByRole('main')).not.toContainText(/choir/i)
  await other.getByRole('link', { name: 'Log in or create an account' }).click()
  const baanisAddress = `baani-${address}`
  await askForMail(other, baanisAddress)
  await other.getByRole('textbox', { name: 'Code' }).fill((await readMail(baanisAddress)).code)
  await other.getByRole('main').getByRole('button', { name: 'Log in' }).click()
  const baani = newUsername()
  await other.getByRole('textbox', { name: 'Username' }).fill(baani)
  await button(other, 'Save').click()
  await expect(title(other)).toHaveText('You are invited to the group “Tuesday choir”')
  await expect(members(other)).toContainText([omar])
  await button(other, 'Join the group').click()
  await expect(title(other)).toHaveText('Tuesday choir')
  await expect(other.getByText('You are in the group now.')).toBeVisible()
  expect(new URL(other.url()).hash).toBe('')
  await expect(button(other, 'Make a link')).toHaveCount(0)

  // Omar removes them, and the link ends with that
  await page.reload()
  await button(page, `Remove ${baani}`).click()
  await expect(page.getByRole('dialog')).toContainText('The link ends too')
  await confirm(page, 'Remove')
  await expect(page.getByText(`${baani} is not in the group any more.`)).toBeVisible()
  await other.reload()
  await expect(title(other)).toHaveText('Page not found')
  await other.goto(link)
  await expect(title(other)).toHaveText('This link does not work any more')

  // By mistake. After the second time, Omar leaves
  await other.goto(await newLink(page, 'Tuesday choir'))
  await button(other, 'Join the group').click()
  await expect(title(other)).toHaveText('Tuesday choir')
  await expect(other.getByText(/^Nothing is shared at the moment/)).toBeVisible()
  await other.getByRole('tab', { name: 'Members' }).click()
  await page.reload()
  await expect(members(page)).toHaveCount(2)
  await button(page, 'Leave the group').click()
  await expect(page.getByRole('dialog')).toContainText(`${baani} becomes admin`)
  await confirm(page, 'Leave')
  await expect(page.getByText('You have left the group.')).toBeVisible()
  await expect(page.getByText('You are in no group yet.')).toBeVisible()

  await other.reload()
  await expect(members(other)).toHaveText([/You.*Admin/])
  await button(other, 'Leave the group').click()
  await expect(other.getByRole('dialog')).toContainText('The group is deleted')
  await confirm(other, 'Leave and delete')
  await expect(other.getByText('The group is deleted.')).toBeVisible()
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('groups fit on a phone, can be renamed, and read without a connection', async ({
    page,
    context,
    address,
  }) => {
    test.slow() // axe needs its time in Firefox
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width).toBeLessThanOrEqual(PHONE.width)
    }
    const omar = await signUp(page, address)
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => null))
    await createGroup(page, 'Quiz')
    await newLink(page, 'Quiz')
    await check()

    await button(page, 'Rename the group').click()
    const long = 'Donaudampfschifffahrtsgesellschaftskapitänsmützen'
    await page.getByRole('textbox', { name: 'Name of the group' }).fill(long)
    await check()
    await page.keyboard.press('Enter')
    await expect(title(page)).toHaveText(long)
    await expect(title(page)).toBeFocused()
    await check()
    const groupUrl = page.url()
    await goByMenu(page, 'My groups')
    await expect(page.getByRole('link', { name: new RegExp(long) })).toBeVisible()
    await check()

    await setOffline(context, true)
    await page.goto(groupUrl)
    await expect(title(page)).toHaveText(long)
    await expect(members(page)).toHaveText([new RegExp(omar)])
    await expect(page.getByText(/This is from .* You cannot change the group/)).toBeVisible()
    await expect(page.getByRole('button', { name: /link|Leave|Rename/ })).toHaveCount(0)
    await setOffline(context, false)
  })

  test('somebody known gets an invitation in the app', async ({ page, address, openDevice }) => {
    test.slow()
    const other = await openDevice()
    await other.setViewportSize(PHONE)
    const { omar, bob, bobsAddress } = await commonWager(page, other, address, 'It rains')
    const check = async (page: Page) => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width).toBeLessThanOrEqual(PHONE.width)
    }
    const invite = async () => {
      await page.getByRole('combobox', { name: 'Whom do you want in the group?' }).fill(bob)
      await page.getByRole('option', { name: bob, exact: true }).click()
      await button(page, 'Invite').click()
      await expect(page.getByText(`${bob} sees the invitation in the app.`)).toBeVisible()
    }
    const invitations = other.getByRole('region', { name: 'Invitations' })
    const look = async () => {
      await other.goto('/')
      await expect(invitations).toContainText(`${omar} invites you to a group`)
      await expect(invitations).not.toContainText('choir')
      await invitations.getByRole('link').click()
      await expect(title(other)).toHaveText('You are invited to the group “Tuesday choir”')
    }
    await createGroup(page, 'Tuesday choir')
    await invite()
    await expect(page.getByRole('list', { name: 'Invited' })).toContainText(`${bob}Invited until`)
    await check(page)
    const mail = await readMail(bobsAddress, 3)
    expect(mail.subject).toBe(`${omar} invites you to a group`)
    expect(mail.text).not.toContain('choir')

    await look()
    await check(other)
    await button(other, 'Do not join').click()
    await confirm(other, 'Do not join')
    await expect(title(other)).toHaveText('You have not joined the group')
    await page.reload()
    await expect(page.getByRole('list', { name: 'Invited' })).toContainText('Has not joined')
    await check(page)

    await invite()
    await look()
    await button(other, 'Join the group').click()
    await expect(title(other)).toHaveText('Tuesday choir')
    await goByMenu(other, 'Home')
    await expect(other.getByRole('button', { name: /^New/ })).toBeVisible()
    await expect(invitations).toHaveCount(0)
    await page.reload()
    await expect(members(page)).toHaveCount(2)
    await expect(page.getByRole('list', { name: 'Invited' })).toHaveCount(0)
  })
  test('somebody new gets a link of their own, and can say no without an account', async ({
    page,
    address,
    openDevice,
  }) => {
    await page.setViewportSize(PHONE)
    await signUp(page, address)
    await createGroup(page, 'Tuesday choir')
    const field = page.getByRole('combobox', { name: 'Whom do you want in the group?' })
    await field.fill('nobody-at-all')
    await page.getByRole('option', { name: 'Invite the user nobody-at-all' }).click()
    await expect(page.getByText('Nobody has the username nobody-at-all.')).toBeVisible()

    const zoes = `zoe-${address}`
    await field.fill(zoes)
    await page.getByRole('option', { name: /by mail$/ }).click()
    await page.getByRole('textbox', { name: /^What do you call/ }).fill('Zoe')
    await button(page, 'Add').click()
    await button(page, 'Invite').click()
    await expect(page.getByText(`It is on its way to ${zoes}.`)).toBeVisible()
    const invited = page.getByRole('list', { name: 'Invited' })
    await expect(invited).toContainText('ZoeInvited until')
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

    const { text } = await readMail(zoes)
    expect(text).not.toContain('choir')
    const other = await openDevice()
    await other.goto(/\S+\/groups\/join#\S+/.exec(text)![0])
    await expect(title(other)).toHaveText('You are invited to a group')
    await button(other, 'Do not join').click()
    await confirm(other, 'Do not join')
    await expect(title(other)).toHaveText('You have not joined the group')
    await page.reload()
    await expect(invited).toContainText('ZoeHas not joined')
  })
})
