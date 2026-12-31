import type { Page } from '@playwright/test'
import { addGuest, passDevice } from './helpers/people'
import { expect, goByMenu, signUp, test } from './helpers/test'
import { dropdown, pick } from '../e2e/helpers/pick'

const PHONE = { width: 360, height: 800 }
test.use({ viewport: PHONE })

const PATHS = [
  '/',
  '/new',
  '/wagers',
  '/stats',
  '/groups',
  '/notifications',
  '/payments',
  '/account',
  '/help',
]
/** Without an account, where the calculator is */
const PUBLIC = ['/', '/learn', '/privacy', '/contact', '/wager', '/elicit', '/login']

/** What is wider than the phone: long words do that, and texts that cannot break */
const tooWide = (page: Page) =>
  page.evaluate(() => {
    const width = document.documentElement.clientWidth
    return document.documentElement.scrollWidth <= width
      ? []
      : [...document.querySelectorAll('body *')]
          .filter(element => element.getBoundingClientRect().right > width + 1)
          .map(element => element.textContent?.slice(0, 60))
  })

async function expectToFit(page: Page, path: string) {
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  await page.waitForLoadState('networkidle')
  expect.soft(await tooWide(page), path).toEqual([])
}

for (const [language, name, start] of [
  ['es', 'Español', 'Hola'],
  ['fr', 'Français', 'Bonjour'],
  ['pt', 'Português', 'Olá'],
]) {
  test(`the pages fit on a phone in ${name}`, async ({ page, address, openDevice }) => {
    test.slow() // it opens many pages, one after the other
    const username = await signUp(page, address)
    await goByMenu(page, 'New wager')
    await page.getByRole('textbox', { name: 'Claim' }).fill('It rains on Sunday')
    await page.getByRole('spinbutton', { name: 'Your probability for Yes' }).fill('80')
    await addGuest(page, 'Nora')
    await page.getByRole('spinbutton', { name: 'You bet at most' }).fill('10')
    await passDevice(page, '10', { Nora: { Yes: '30' } })
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('It rains on Sunday')
    const wager = new URL(page.url()).pathname

    await page.getByRole('button', { name: /^Menu/ }).click()
    await pick(dropdown(page, 'Language'), name)
    await expect(page.locator('html')).toHaveAttribute('lang', language)
    await page.goto('/')
    await expect(page.getByRole('heading', { name: `${start}, ${username}` })).toBeVisible()

    for (const path of [wager, ...PATHS]) await expectToFit(page, path)

    const visitor = await openDevice()
    await visitor.setViewportSize(PHONE)
    await visitor.goto('/')
    await pick(dropdown(visitor, 'Language'), name)
    await expect(visitor.locator('html')).toHaveAttribute('lang', language)
    for (const path of PUBLIC) await expectToFit(visitor, path)
  })
}
