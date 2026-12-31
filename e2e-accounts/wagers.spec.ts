import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { addGuest, passDevice } from './helpers/people'
import { choose, expect, signUp, test, goByMenu, openPart } from './helpers/test'

const PHONE = { width: 390, height: 844 }

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const number = (page: Page, whose: string, outcome: string) =>
  page.getByRole('spinbutton', { name: `${whose} probability for ${outcome}` })
const amount = (page: Page) => page.getByRole('spinbutton', { name: 'You bet at most' })

async function chooseUnit(page: Page, name: string): Promise<void> {
  await page.getByRole('button', { name: /^Stakes/ }).click()
  await page.getByPlaceholder('Search...').fill(name)
  await page.getByRole('option', { name: new RegExp(name) }).click()
}

/** What each person wins or loses, by the preview of the browser: a list for each outcome. */
async function previewed(page: Page, outcomes: number): Promise<string[][]> {
  await button(page, 'Preview payouts for each outcome').click()
  const rows = page.getByRole('table').getByRole('row')
  await expect(rows.nth(1)).toBeVisible()
  const cells = await Promise.all(
    (await rows.all()).slice(1).map(row => row.getByRole('cell').allInnerTexts())
  )
  return Array.from({ length: outcomes }, (_, o) => cells.map(row => row[o]))
}

/** The same as the server has stored it. */
const stored = (page: Page) =>
  page.getByRole('table').getByRole('row').getByRole('cell', { name: /^[+-]/ })

test.describe('Wagers with people who are here', () => {
  test('a prediction becomes a wager at the table, and gets its result', async ({
    page,
    address,
  }) => {
    await page.setViewportSize(PHONE)
    await signUp(page, address)

    await goByMenu(page, 'New wager')
    await expect(page.getByRole('textbox', { name: 'Claim' })).toBeFocused()
    await page.keyboard.type('It will rain on Sunday')
    await page.keyboard.press('Enter')
    await page.keyboard.type('70')
    await button(page, 'Save').click()
    await button(page, 'Make it a wager').click()
    await addGuest(page, 'Baani')
    await button(page, '10').click()
    await passDevice(page, '10', { Baani: { Yes: '40' } })

    await expect(page.getByText('The wager has started.')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'It will rain on Sunday' })).toBeFocused()
    await expect(page.getByText('You risk at most 10.00 $.')).toBeVisible()
    await button(page, 'Resolve').click()
    await button(page, 'Yes').click()
    const result = page.getByRole('region', { name: 'Result' })
    await expect(result.getByRole('listitem')).toContainText(['Baani pays you 2.70 $'])

    // The result can be wrong
    await button(page, 'More').click()
    await button(page, 'Change result').click()
    await button(page, 'No').click()
    await expect(result.getByRole('listitem')).toContainText(['You pay Baani 3.30 $'])
    await button(page, 'More').click()
    await button(page, 'Change result').click()
    await button(page, 'No valid result').click()
    await expect(result).toContainText('Nobody has to pay.')
    await button(page, 'More').click()
    await button(page, 'Change result').click()
    await button(page, 'Remove the result').click()
    await expect(page.getByText('Open wager')).toBeVisible()
  })

  test('the server pays what the browser has promised', async ({ page, address }) => {
    await signUp(page, address)
    await goByMenu(page, 'New wager')
    await page.getByRole('textbox', { name: 'Claim' }).fill('Who wins the “Größten Preis”? 🐎')
    await page.getByText('Other outcomes, details').click()
    await button(page, 'Add Outcome').click()
    const labels = page.getByPlaceholder('Outcome label')
    for (const [i, horse] of ['Ann', 'Bo', 'Cy'].entries()) await labels.nth(i).fill(horse)
    await button(page, 'Save').click() // everybody has a third
    await button(page, 'Make it a wager').click()

    // An own number for the bet, and four others. Two of them say the same, but cannot lose the same:
    // the text of the claim decides who gets the rest
    await page.getByText('Change my number, or say why').click()
    await number(page, 'Your', 'Ann').fill('50.01')
    await number(page, 'Your', 'Bo').fill('30')
    await number(page, 'Your', 'Cy').fill('19.99')
    const people = { Baani: '85', Chau: '85', Devi: '33.33', Emil: '25' }
    for (const name of Object.keys(people)) await addGuest(page, name)
    await amount(page).fill('12.35')
    await chooseUnit(page, 'EUR')
    await passDevice(
      page,
      '12.35',
      Object.fromEntries(Object.entries(people).map(([name, ann]) => [name, { Ann: ann }]))
    )
    await expect(page.getByText('You risk at most 12.35 €.')).toBeVisible()
    const promised = await previewed(page, 3)
    expect(promised[1].slice(1, 3).sort()).toEqual(['-4.18 €', '-4.19 €'])
    expect(promised[2].slice(1, 3).sort()).toEqual(['-3.87 €', '-3.88 €'])

    await button(page, 'Resolve').click()
    await button(page, 'Ann').click()
    await expect(stored(page)).toHaveText(promised[0])
    await button(page, 'More').click()
    await button(page, 'Change result').click()
    await button(page, 'Bo').click()
    await expect(stored(page)).toHaveText(promised[1])
    await button(page, 'More').click()
    await button(page, 'Change result').click()
    await button(page, 'Cy').click()
    await expect(stored(page)).toHaveText(promised[2])
  })

  test('an older prediction becomes a wager, and keeps its private log', async ({
    page,
    address,
  }) => {
    await signUp(page, address)
    await goByMenu(page, 'New wager')
    await page.getByRole('textbox', { name: 'Claim' }).fill('It will snow')
    await page
      .getByRole('textbox', { name: 'Why do you think so? (optional)' })
      .fill('Do not tell Baani')
    await button(page, 'Save').click()
    await button(page, 'Make it a wager').click()

    // With somebody who leaves again
    await addGuest(page, 'Chau')
    await addGuest(page, 'Baani')
    await page.getByRole('button', { name: 'Chau guest' }).click()
    await amount(page).fill('5')
    await chooseUnit(page, 'Cookies')
    await passDevice(page, '5', { Baani: { Yes: '20' } })
    await expect(page.getByText('You risk at most 5 cookies.')).toBeVisible()
    await expect(page.getByRole('main')).not.toContainText('Do not tell Baani')

    await button(page, 'More').click()
    await button(page, 'Add a private entry').click()
    await number(page, 'Your', 'Yes').fill('90')
    await button(page, 'Save').click()
    await expect(page.getByRole('main')).toContainText('you say Yes 90%. Only you see it')
    await openPart(page, 'Log')
    await expect(page.getByRole('region', { name: 'Log' }).getByRole('heading')).toHaveText(
      'Wager · up to 5 cookies each'
    )
    await expect(button(page, 'Make it a wager')).toHaveCount(0)
    await expect(page.getByText('Only you see it', { exact: true }).last()).toBeVisible()

    await goByMenu(page, 'Wagers and predictions')
    await page
      .getByRole('row', { name: /It will snow Baani Yes 50%/ })
      .getByRole('link')
      .click()
    await page.getByRole('link', { name: 'Open the page' }).click()
    await openPart(page, 'Details')
    await choose(page, 'Delete wager')
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByText('There is nothing yet.')).toBeVisible()
  })

  test('going back from the guests leads out, and coming back finds them', async ({
    page,
    address,
  }) => {
    await signUp(page, address)
    await goByMenu(page, 'Wagers and predictions')
    await goByMenu(page, 'New wager')
    await page.getByRole('textbox', { name: 'Claim' }).fill('It will rain')
    await button(page, 'Save').click()
    await button(page, 'Make it a wager').click()
    await addGuest(page, 'Baani')
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('It will rain')
    await page.goForward()
    await expect(page.getByRole('button', { name: 'Baani guest', pressed: true })).toBeVisible()
    await passDevice(page, '1', { Baani: {} })
    await expect(page.getByText('The wager has started.')).toBeVisible()
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wagers and predictions')
  })
})

test('a wager can start above the table, with only the keyboard', async ({ page, address }) => {
  await signUp(page, address)
  await goByMenu(page, 'Wagers and predictions')
  await page.getByRole('textbox', { name: 'What do you think will happen?' }).click()
  await page.keyboard.type('It will snow')
  await page.keyboard.press('Enter')
  await page.keyboard.type('70')
  await page.keyboard.press('Tab') // to the people
  await page.keyboard.type('Baani')
  await expect(page.getByRole('option', { name: 'Add Baani as a guest' })).toBeVisible()
  await page.keyboard.press('Enter')
  await page.getByRole('spinbutton', { name: 'How likely is it for Baani, in percent?' }).focus()
  await page.keyboard.type('20')
  await page.keyboard.press('Enter')
  await expect(page.getByText(/^“It will snow” is saved/)).toBeVisible()
  await page
    .getByRole('table')
    .getByRole('link', { name: /It will snow/ })
    .click()
  await expect(page.getByText('Open wager')).toBeVisible()
  await expect(page.getByText('You risk at most 5.00')).toBeVisible()
})

test.describe('A lost answer', () => {
  // In WebKit, requests of a page with a service worker cannot be held up
  test.use({ serviceWorkers: 'block' })

  test('saves nothing twice', async ({ page, address }) => {
    await signUp(page, address)
    /** The next request arrives, but not its answer. */
    const loseAnswerTo = (path: string) =>
      page.route(
        path,
        async route => {
          await route.fetch()
          await route.abort()
        },
        { times: 1 }
      )
    await goByMenu(page, 'New wager')
    await page.getByRole('textbox', { name: 'Claim' }).fill('It will rain')
    await loseAnswerTo('**/api/claims')
    await button(page, 'Save').click()
    // It is sent again on its own
    await goByMenu(page, 'Wagers and predictions')
    await expect(page.getByRole('link', { name: /It will rain/ })).toHaveCount(1)
    await expect(page.getByRole('region', { name: 'Waiting to be sent' })).toHaveCount(0)
    await page.getByRole('link', { name: /It will rain/ }).click()
    await page.getByRole('link', { name: 'Open the page' }).click()
    await button(page, 'Make it a wager').click()

    await addGuest(page, 'Baani')
    await loseAnswerTo('**/rounds')
    await passDevice(page, '5', { Baani: {} })
    // The app tries again at once if it hears from the server otherwise, and can be faster than the user
    await expect(async () => {
      const again = button(page, 'Try again')
      if (await again.isVisible()) await again.click({ timeout: 500 })
      await expect(page.getByText('You risk at most 5.00')).toBeVisible({ timeout: 1000 })
    }).toPass()

    await goByMenu(page, 'Wagers and predictions')
    await expect(page.getByRole('link', { name: /It will rain/ })).toHaveCount(1)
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

  test('a wager works for everybody on a phone', async ({ page, address }) => {
    test.slow() // axe needs its time in Firefox
    await signUp(page, address)
    await goByMenu(page, 'New wager')
    await page.getByRole('textbox', { name: 'Claim' }).fill(`Who finds the ${LONG}?`)
    await page.getByText('Other outcomes, details').click()
    await button(page, 'Add Outcome').click()
    const labels = page.getByPlaceholder('Outcome label')
    await labels.nth(0).fill(LONG)
    await labels.nth(2).fill('Nobody')
    await button(page, 'Save').click()
    await button(page, 'Make it a wager').click()
    const long = LONG.slice(0, 50)
    await addGuest(page, long)
    await addGuest(page, 'Chau')
    await amount(page).fill('99999999.99')
    await check(page)
    await passDevice(page, '99999999.99', { [long]: {}, Chau: { Nobody: '90' } })
    await expect(page.getByText('The wager has started.')).toBeVisible()
    await button(page, 'More').click()
    await button(page, 'Add a private entry').click()
    await check(page)
    await button(page, 'Save').click()
    for (const name of ['Log', 'Details'] as const) {
      await openPart(page, name)
      await check(page)
    }
    await button(page, 'Resolve').click()
    await button(page, LONG).click()
    await expect(page.getByText(`Finished wager: ${LONG}`)).toBeVisible()
    await expect(page.getByText(`Chau pays ${long}`)).toBeVisible()
    await check(page)
    await page.goto('/wagers#is:finished')
    await expect(page.getByRole('link', { name: new RegExp(`With ${long}, Chau`) })).toBeVisible()
    await check(page)
  })
})
