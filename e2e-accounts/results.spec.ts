import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { readMail } from './helpers/mail'
import { askForMail, expect, signUp, test } from './helpers/test'

const PHONE = { width: 390, height: 844 }

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const claim = (page: Page) => page.getByRole('textbox', { name: 'Claim' })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' })
const tool = (page: Page) => page.getByRole('link', { name: 'How sure are you?' }).first()

async function start(page: Page, text: string, kind?: RegExp): Promise<void> {
  if (kind) await page.getByRole('radio', { name: kind }).check()
  await claim(page).fill(text)
  await page.getByRole('textbox', { name: 'Amount' }).fill('20')
  await button(page, 'Start').click()
}

/** Answers like somebody who thinks that the chance is about one half. */
async function answerAll(page: Page, text: string): Promise<void> {
  await start(page, text)
  const separate = page.getByRole('button', { name: /I can.t separate/ })
  for (let i = 0; i < 30 && (await separate.count()) > 0; i++) {
    const label = await page.getByRole('img', { name: /of the time/ }).getAttribute('aria-label')
    if (Number(/([\d.]+)% of the time/.exec(label!)![1]) < 50)
      await page.getByRole('button', { name: /if this is (true|false)/ }).click()
    else await page.getByRole('button', { name: /spinner lands|a ball drawn at random/ }).click()
  }
}

test.describe('"How sure are you?" and the account', () => {
  test('a result becomes a prediction and then a wager', async ({ page, address }) => {
    await signUp(page, address)
    await nav(page).getByRole('link', { name: 'New' }).click()
    await claim(page).fill('Still writing this')
    await tool(page).click()
    await answerAll(page, 'The bridge opens on time')
    await page.getByRole('textbox', { name: /Resolution criteria/ }).fill('Open by noon')
    await page.getByRole('textbox', { name: 'Your adjusted belief (%)' }).fill('62.25')
    await button(page, 'Save or bet on this').click()

    await expect(title(page)).toHaveText('What do you think will happen?')
    await expect(page.getByText(/^Filled in with your result/)).toBeVisible()
    await expect(claim(page)).toHaveValue('The bridge opens on time')
    await expect(page.getByRole('spinbutton', { name: 'Your probability for Yes' })).toHaveValue(
      '62.25'
    )
    await page.getByRole('textbox', { name: /^Why/ }).fill('They are late')
    await page.reload()
    await expect(page.getByRole('textbox', { name: /^Why/ })).toHaveValue('They are late')
    await button(page, 'Save').click()
    await button(page, 'Bet with people here with me').click()
    await page.getByRole('textbox', { name: /^Name of/ }).fill('Baani')
    await page.getByRole('spinbutton', { name: 'Everyone bets at most' }).fill('5')
    await button(page, 'Start wager').click()
    await expect(title(page)).toHaveText('The bridge opens on time')
    await expect(page.getByText('62.25%').first()).toBeVisible()
    await page.getByRole('tab', { name: 'Details' }).click()
    await expect(page.getByText('Open by noon')).toBeVisible()

    await nav(page).getByRole('link', { name: 'New' }).click()
    await expect(claim(page)).toHaveValue('Still writing this')

    // Nothing of it is left for the next person at this browser
    await tool(page).click()
    await expect(page.getByText('“The bridge opens on time”')).toBeVisible()
    await page.getByRole('link', { name: 'Account', exact: true }).click()
    await button(page, 'Log out').click()
    await expect(title(page)).toHaveText('Betting is a tax on bullshit')
    await nav(page).getByRole('link', { name: 'How sure are you?' }).click()
    await expect(claim(page)).toHaveValue('')
  })

  test('a result survives the login', async ({ page, address }) => {
    await page.goto('/elicit')
    await answerAll(page, 'The bridge opens on time')
    const estimate = await page
      .getByRole('textbox', { name: 'Your adjusted belief (%)' })
      .inputValue()
    await expect(button(page, 'Bet on this')).toBeVisible()
    await button(page, 'Log in to save it').click()
    await askForMail(page, address)
    await expect(page.getByText('Your result is only in this browser')).toBeVisible()
    await page.getByRole('textbox', { name: 'Code' }).fill((await readMail(address)).code)
    await page.getByRole('main').getByRole('button', { name: 'Log in' }).click()
    await page.getByRole('textbox', { name: 'Username' }).fill(`u${Date.now() % 1e9}`)
    await button(page, 'Save').click()

    await expect(claim(page)).toHaveValue('The bridge opens on time')
    await expect(page.getByRole('spinbutton', { name: 'Your probability for Yes' })).toHaveValue(
      estimate
    )
    await button(page, 'Save').click()
    await button(page, 'Not now').click()
    await expect(title(page)).toHaveText('The bridge opens on time')
  })

  test('several outcomes keep their numbers', async ({ page, address }) => {
    await page.setViewportSize(PHONE)
    await signUp(page, address)
    await tool(page).click()
    await start(page, 'What is the weather tomorrow?', /One of several outcomes/)
    for (const [label, tier] of [
      ['Rain', 'likely'],
      ['Cloud', 'plausible'],
      ['Snow', 'very unlikely'],
    ]) {
      await page.getByRole('textbox', { name: 'Outcome' }).fill(label)
      await page.getByRole('radio', { name: tier, exact: true }).check()
      await button(page, 'Add outcome').click()
    }
    await button(page, 'That is all the outcomes').click()
    const checks = await page.getByText(/^Check 1 of \d+/).textContent()
    for (let i = 0; i < Number(/of (\d+)/.exec(checks!)![1]); i++)
      await page
        .getByRole('button', { name: /^No, (only one can|one of these will) happen/ })
        .click()
    await button(page, 'Start the questions').click()
    await button(page, 'Stop here').click()

    const own = page.getByRole('list', { name: 'Your own numbers' }).getByRole('textbox')
    await own.first().fill('90')
    await button(page, 'Save or bet on this').click()
    await expect(page.getByRole('alert')).toHaveText(
      /Press Normalize, or fix them, then try again\.$/
    )
    await button(page, 'Normalize').click()
    await expect(page.getByRole('alert')).toHaveCount(0)
    const numbers: string[] = []
    for (const field of await own.all()) numbers.push(await field.inputValue())
    await button(page, 'Save or bet on this').click()
    await expect(page.getByText(/^Filled in with your result/)).toBeVisible()
    const fields = page.getByRole('spinbutton', { name: /^Your probability for/ })
    await expect(fields).toHaveCount(3)
    for (const [i, number] of numbers.entries()) await expect(fields.nth(i)).toHaveValue(number)
    await button(page, 'Save').click()
    await button(page, 'Not now').click()
    for (const number of numbers) await expect(page.getByText(`${number}%`).first()).toBeVisible()
  })
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true, viewport: PHONE })

  const check = async (page: Page) => {
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width).toBeLessThanOrEqual(PHONE.width)
  }

  test('going on with a result works for everybody on a phone', async ({ page, address }) => {
    test.slow() // axe needs its time in Firefox
    await page.goto('/elicit')
    await answerAll(page, 'The bridge opens on time')
    await check(page)
    await signUp(page, address)
    await tool(page).click()
    await check(page)
    await button(page, 'Save or bet on this').click()
    await expect(page.getByText(/^Filled in with your result/)).toBeVisible()
    await check(page)
  })
})
