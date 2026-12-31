import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { readMail } from './helpers/mail'
import { askForMail, expect, signUp, test, goByMenu } from './helpers/test'

const PHONE = { width: 390, height: 844 }

const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' })
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const link = (page: Page, name: string) => page.getByRole('link', { name }).first()
const person = (page: Page, name: string) =>
  page.getByRole('radio', { name: new RegExp(`^${name}`) })
const title = (page: Page) => page.getByRole('heading', { level: 1 })

/** A link that somebody has shared: three outcomes, Artem has left his numbers to the calculator. */
const SHARED =
  '/wager#v=2&c=Who+wins%3F&s=eur&pn=Artem%2CBaani%2CChau&pb=100%2C100%2C100&ol=Ann%2CBo%2CCy' +
  '&pp=%2C%2C%2C50%2C30%2C20%2C10%2C20%2C70'

/** What each person wins or loses for the result, in the table of the calculator or of the account. */
const payouts = (page: Page) =>
  page.getByRole('table').getByRole('row').getByRole('cell', { name: /^[+-]/ })

/** As a field for a day wants it */
const daysAgo = (days: number) =>
  new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)

/** Fills in the calculator like somebody without an account. */
async function calculate(page: Page): Promise<void> {
  await page.goto('/wager')
  await page.getByRole('textbox', { name: 'Claim' }).fill('It will rain')
  for (const [i, bet] of ['10', '20'].entries())
    await page
      .getByRole('spinbutton', { name: /^Max bet for/ })
      .nth(i)
      .fill(bet)
}

async function enterCode(page: Page, address: string, nth = 1): Promise<void> {
  await page.getByRole('textbox', { name: 'Code' }).fill((await readMail(address, nth)).code)
  await page.getByRole('main').getByRole('button', { name: 'Log in' }).click()
}

test.describe('Calculator and account', () => {
  test('a shared wager is saved with the same payouts', async ({ page, address }) => {
    await page.setViewportSize(PHONE)
    const username = await signUp(page, address)
    await page.goto(SHARED)
    await expect(page.getByText('Not saved, only in this link').first()).toBeVisible()
    await link(page, 'Save to my account').click()

    await expect(title(page)).toHaveText('Save to my account')
    await expect(title(page)).toBeFocused()
    await expect(page.getByRole('radio', { checked: true })).toHaveCount(0)
    await expect(person(page, 'Artem').locator('xpath=ancestor::label')).toContainText(
      'Ann 33.34% · Bo 33.33% · Cy 33.33%'
    )
    await expect(page.getByRole('region', { name: 'Rounding' })).toContainText(
      'It changes payouts by up to 0.01 €.'
    )
    await button(page, 'Save').click()
    await expect(page.getByRole('alert')).toHaveText('Choose which one you are.')
    await person(page, 'Baani').click()
    await button(page, 'Save').click()

    await expect(title(page)).toHaveText('Who wins?')
    await expect(page.getByText(/Only you see it/)).toBeVisible()
    await expect(page.getByText('You risk at most 100.00 €.')).toBeVisible()
    await button(page, 'Resolve').click()
    await button(page, 'Bo').click()
    // The people keep their order, as it can decide who gets a rest
    const rows = page.getByRole('table').getByRole('row')
    await expect(rows.nth(1)).toContainText('Artem')
    await expect(rows.nth(2)).toContainText(new RegExp(`${username}|You`))
    await expect(rows.nth(3)).toContainText('Chau')

    // Back leads to the link, not to saving it again
    await page.goBack()
    await expect(title(page)).toHaveText('Wager Calculator')
  })

  test('a decided wager keeps its result and payouts', async ({ page, address }) => {
    await signUp(page, address)
    await page.goto(SHARED.replace('pp=%2C%2C%2C', 'pp=60%2C30%2C10%2C') + '&r=2')
    const shown = await payouts(page).allInnerTexts()
    expect(shown).toHaveLength(3)
    await link(page, 'Save to my account').click()
    await expect(page.getByRole('region', { name: 'Rounding' })).toHaveCount(0)
    await expect(page.getByText(/^The result Cy is saved too/)).toBeVisible()
    await person(page, 'Chau').click()
    await button(page, 'Save').click()
    await expect(page.getByText('Finished wager: Cy')).toBeVisible()
    await expect(payouts(page)).toHaveText(shown)
    await goByMenu(page, 'Wagers and predictions')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wagers and predictions')
  })

  test('an old wager is saved with its days, and says when it was entered', async ({
    page,
    address,
  }) => {
    await signUp(page, address)
    await page.goto(SHARED + '&r=2')
    await link(page, 'Save to my account').click()
    await person(page, 'Chau').click()
    await page.getByLabel('Known since').fill(daysAgo(20))
    await expect(page.getByText(/but not for your own score/)).toBeVisible()
    await button(page, 'Another day').click()
    await page.getByLabel('Day of the wager').fill(daysAgo(180))
    await expect(page.getByText(/and for your own score/)).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await button(page, 'Save').click()
    await expect(page.getByText('Finished wager: Cy')).toBeVisible()
    await expect(page.getByText(/^Known since .*, entered /)).toBeVisible()
    await expect(page.getByRole('region', { name: 'Made earlier' })).toContainText(
      'Nobody can check it.'
    )
  })

  test('a wager of others is saved with guests only', async ({ page, address }) => {
    await signUp(page, address)
    await page.goto(SHARED)
    await link(page, 'Save to my account').click()
    await person(page, 'None of them').click()
    await button(page, 'Save').click()
    await expect(title(page)).toHaveText('Who wins?')
    for (const name of ['Artem', 'Baani', 'Chau'])
      await expect(page.getByRole('main')).toContainText(name)
    await button(page, 'Resolve').click()
    await button(page, 'Bo').click()
    await expect(page.getByText('Finished wager: Bo')).toBeVisible()
  })

  test('somebody in the wager can be a guest from before, or a new one with the same name', async ({
    page,
    address,
  }) => {
    await signUp(page, address)
    const saveAs = async (choose?: () => Promise<void>) => {
      await page.goto('/')
      await page.goto(SHARED)
      await link(page, 'Save to my account').click()
      await person(page, 'Baani').click()
      await choose?.()
      await button(page, 'Save').click()
      await expect(title(page)).toHaveText('Who wins?')
    }
    await saveAs()
    await saveAs(async () => {
      const artem = page.getByRole('combobox', { name: 'Who is Artem?' })
      await expect(artem.getByRole('option', { selected: true })).toHaveText('Artem')
      await expect(page.getByText('Your last wager with them: Who wins?').first()).toBeVisible()
      await artem.selectOption('A new guest')
      await expect(page.getByLabel('Name of the new guest')).toHaveValue('Artem 2')
      await page.getByLabel('Name of the new guest').fill('Artem from work')
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    })
    await expect(page.getByRole('main')).toContainText('Artem from work')
    await expect(page.getByRole('main')).toContainText('Chau')
  })

  test('a prediction from a piece of paper counts from its day', async ({ page, address }) => {
    await signUp(page, address)
    await page.goto('/new')
    await page.getByRole('textbox', { name: 'Claim' }).fill('The bridge opens')
    await button(page, 'Another day').click()
    await page.getByLabel('Day of your number').fill(daysAgo(180))
    await button(page, 'Save').click()
    await expect(title(page)).toHaveText('The bridge opens')
    await page.getByText('Log', { exact: true }).click()
    await expect(page.getByRole('main')).toContainText(/Made .*, received/)
  })

  test('a wager that cannot be saved says why', async ({ page, address }) => {
    await signUp(page, address)
    await goByMenu(page, 'Calculator without an account')
    await page.getByRole('textbox', { name: 'Claim' }).fill('It will rain')
    await link(page, 'Save to my account').click()
    await expect(page.getByRole('alert').getByRole('listitem')).toHaveText([
      /^\S+ needs a max bet of at least 0\.01\.$/,
      /^\S+ needs a max bet of at least 0\.01\.$/,
    ])
    await link(page, 'Change it in the calculator').click()
    for (const field of await page.getByRole('spinbutton', { name: /^Max bet for/ }).all())
      await field.fill('5')
    await link(page, 'Save to my account').click()
    await page.getByRole('radio').first().click()
    await button(page, 'Save').click()
    await expect(title(page)).toHaveText('It will rain')
  })

  test('a link to the calculator says in a chat what it is', async ({ page, baseURL }) => {
    const shown = await (await page.request.get('/wager')).text()
    const picture = /og:image" content="([^"]*)"/.exec(shown)![1]
    expect(shown).toContain('og:title" content="Wager Calculator"')
    expect(new URL(picture).pathname).toBe('/og-wager.png')
    const answer = await page.request.get(new URL('/og-wager.png', baseURL).href)
    expect(answer.headers()['content-type']).toBe('image/png')
  })

  test('without a link, somebody with an account comes to "New"', async ({ page, address }) => {
    await signUp(page, address)
    await page.goto('/wager')
    await expect(title(page)).toHaveText('What do you think will happen?')
    await expect(page).toHaveURL('/new')
    await goByMenu(page, 'Calculator without an account')
    await expect(title(page)).toHaveText('Wager Calculator')
    await page.reload()
    await expect(title(page)).toHaveText('Wager Calculator')
  })

  test('the wager survives the login with the code', async ({ page, address }) => {
    await calculate(page)
    await link(page, 'Log in to save it').click()
    await askForMail(page, address)
    await expect(page.getByText('Your wager is only in this browser')).toBeVisible()
    await page.reload()
    await enterCode(page, address)
    await page.getByRole('textbox', { name: 'Username' }).fill(`u${Date.now() % 1e9}`)
    await button(page, 'Save').click()
    await expect(title(page)).toHaveText('Save to my account')
    await page.getByRole('radio').nth(1).click()
    await button(page, 'Save').click()
    await expect(title(page)).toHaveText('It will rain')
    await expect(page.getByText('You risk at most 10.00')).toBeVisible()
  })

  test('the wager survives the login with the link in a new tab', async ({
    page,
    context,
    address,
    openDevice,
  }) => {
    await signUp(await openDevice(), address)
    await calculate(page)
    await nav(page).getByRole('link', { name: 'Log in' }).click()
    await askForMail(page, address)
    const mail = await readMail(address, 2)

    // A better idea while the mail is on its way
    await page.goBack()
    await page
      .getByRole('spinbutton', { name: /^Max bet for/ })
      .last()
      .fill('99')
    await link(page, 'Log in to save it').click()
    await expect(title(page)).toHaveText('Look into your mail')

    // Another device cannot know the wager
    const phone = await openDevice()
    await phone.goto(mail.link)
    await expect(button(phone, `Log in as ${address}`)).toBeVisible()

    const second = await context.newPage()
    await second.goto(mail.link)
    await button(second, `Log in as ${address}`).click()
    await expect(title(second)).toHaveText('Save to my account')
    await expect(second.getByText('It will rain')).toBeVisible()
    // The first tab was asked by the same person. Whoever saves in both has it only once.
    for (const tab of [second, page]) {
      await expect(title(tab)).toHaveText('Save to my account')
      await expect(tab.getByRole('radio').nth(1)).toHaveAccessibleName(/up to 99/)
      await tab.getByRole('radio').nth(1).click()
      await button(tab, 'Save').click()
      await expect(title(tab)).toHaveText('It will rain')
    }
    await page.goto('/wagers')
    await expect(page.getByRole('link', { name: /It will rain/ })).toHaveCount(1)
  })

  test('the wager does not reach another account', async ({
    page,
    context,
    address,
    openDevice,
  }) => {
    const other = `other-${address}`
    const username = await signUp(await openDevice(), other)
    await calculate(page)
    await link(page, 'Log in to save it').click()
    await askForMail(page, address)

    // Somebody else logs in in the same browser, with a mail of their own
    const second = await context.newPage()
    await second.goto('/login')
    await button(second, 'Send again or change the address').click()
    await askForMail(second, other)
    await enterCode(second, other, 2)
    for (const tab of [second, page]) {
      await expect(title(tab)).toHaveText(`Hello, ${username}`)
      await expect(tab).toHaveURL('/')
    }
  })
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true, viewport: PHONE })

  const LONG = 'Donaudampfschifffahrtsgesellschaftskapitaensmuetzen'.slice(0, 50)

  const check = async (page: Page) => {
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width).toBeLessThanOrEqual(PHONE.width)
  }

  test('saving a wager works for everybody on a phone', async ({ page, address }) => {
    test.slow() // axe needs its time in Firefox
    await signUp(page, address)
    await page.goto(SHARED)
    await expect(link(page, 'Save to my account')).toBeVisible()
    await check(page)
    const long = SHARED.replace('Chau', LONG).replace('ol=Ann', `ol=${LONG}`).replace('Who', LONG)
    await page.goto(`${long}&r=0`)
    await link(page, 'Save to my account').click()
    await expect(page.getByRole('region', { name: 'Rounding' })).toBeVisible()
    await button(page, 'Save').click()
    await check(page)
    await page.goto(long.replace(LONG, 'Baani').replace('100%2C100%2C100', '100%2C%2C100'))
    await link(page, 'Save to my account').click()
    await expect(page.getByRole('alert')).toContainText('Baani needs a max bet')
    await check(page)
  })
})
