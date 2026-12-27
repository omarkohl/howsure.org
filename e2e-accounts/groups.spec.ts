import AxeBuilder from '@axe-core/playwright'
import type { BrowserContext, Page } from '@playwright/test'
import { readMail } from './helpers/mail'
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
  await button(page, `Copy link for ${group}`).click()
  return page.getByRole('textbox', { name: `Link for ${group}` }).inputValue()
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
})
