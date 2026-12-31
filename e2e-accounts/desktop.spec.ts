import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page } from '@playwright/test'
import { expect, goByMenu, openPart, predict, signUp, test } from './helpers/test'
import { dropdown, pick } from '../e2e/helpers/pick'

test.use({ viewport: { width: 1280, height: 800 } })

const title = (page: Page) => page.getByRole('heading', { level: 1 })
/** They are off until somebody wants them. */
async function useShortcuts(page: Page): Promise<void> {
  await goByMenu(page, 'Account')
  await page.getByRole('checkbox', { name: /^Use keyboard shortcuts/ }).check()
}
const claims = (page: Page) => page.getByRole('main').getByRole('table').getByRole('link')
const region = (page: Page, name: string) => page.getByRole('region', { name, exact: true })

/** Claims as they come from other days, with a result for the finished ones. */
async function save(page: Page, claim: { text: string; expectedOn?: string; madeAt?: number }) {
  const response = await page.request.post('/api/claims', {
    data: { ...claim, outcomes: ['Yes', 'No'], probabilities: [7000, 3000] },
  })
  expect(response.ok()).toBe(true)
}

test('a day at the desk without a mouse', async ({ page, address }) => {
  await signUp(page, address)
  await useShortcuts(page)
  await page.keyboard.press('n')
  const claim = page.getByRole('textbox', { name: 'Claim' })
  await expect(claim).toBeFocused()
  await expect(claim).toHaveValue('')
  await page.keyboard.type('It will rain on Sunday, right?')
  await page.keyboard.press('Enter')
  await page.keyboard.type('70')
  await page.getByLabel('When do you expect the result? (optional)').fill('2020-01-01')
  await expect(page.getByText(/You can still bet on it later/)).toBeVisible()
  await page.keyboard.press('Control+Enter')

  await expect(title(page)).toHaveText('It will rain on Sunday, right?')
  await expect(page.getByRole('main')).toContainText('70% Yes')
  await expect(page.getByRole('main')).toContainText('Known by 1 Jan 2020')

  await page.keyboard.press('u')
  await expect(title(page)).toHaveText('Update my numbers')
  const number = page.getByRole('spinbutton', { name: 'Your probability for Yes' })
  await number.focus()
  await page.keyboard.type('80')
  await page.keyboard.press('Control+Enter')
  await expect(page.getByRole('main')).toContainText('80% Yes')
  await openPart(page, 'Log')
  await expect(region(page, 'Log').getByRole('img')).toBeVisible()

  await page.keyboard.press('g')
  await page.keyboard.press('t')
  await expect(title(page)).toHaveText('Wagers and predictions')
  await expect(page.getByRole('row', { name: /It will rain/ })).toContainText('Due')
  await page.keyboard.press('j')
  await expect(claims(page)).toBeFocused()
  await page.keyboard.press('r')
  await expect(title(page)).toHaveText('It will rain on Sunday, right?')
  await expect(page.getByRole('region', { name: 'What happened?' })).toBeVisible()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Finished prediction: Yes')).toBeVisible()
  await page.keyboard.press('g')
  await page.keyboard.press('s')
  await expect(title(page)).toHaveText('My statistics')
})

test('a wager without a mouse, with people from the form', async ({ page, address }) => {
  await signUp(page, address)
  await page.goto('/new')
  await expect(page.getByRole('textbox', { name: 'Claim' })).toBeVisible()
  const people = page.getByRole('combobox', { name: /^Who bets with you/ })
  await expect(people).toBeHidden() // the table is enough
  await useShortcuts(page)
  await page.keyboard.press('n')
  await page.keyboard.type('It will rain')
  await people.focus()
  await page.keyboard.type('Nora')
  await page.keyboard.press('Enter')
  await page.keyboard.type('Tom')
  await page.keyboard.press('Enter')
  // The table shows the same people
  for (const name of [/^Nora/, /^Tom/]) {
    await expect(page.getByRole('button', { name, pressed: true })).toBeVisible()
  }
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeVisible()
})

test('no bar covers what has the focus', async ({ page, address }) => {
  await signUp(page, address)
  for (let day = 1; day <= 8; day++) await save(page, { text: `It rains on day ${day}` })

  const focused = page.locator(':focus')
  const isCovered = () =>
    focused.evaluate(element => {
      const { left, width, top, bottom } = element.getBoundingClientRect()
      return [top + 2, bottom - 2].some(y => {
        const there = document.elementFromPoint(left + width / 2, y)
        return !there || !(element.contains(there) || there.contains(element))
      })
    })
  /** From one end of the sheet to the other */
  const walk = async (key: string, end: Locator) => {
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press(key)
      // WebKit scrolls a moment later
      await expect.poll(isCovered, await focused.ariaSnapshot()).toBe(false)
      if (await end.evaluate(element => element === document.activeElement)) return
    }
    throw new Error(`${key} did not get to the end`)
  }
  const main = page.getByRole('main')
  // At any one height, everything can be in sight by luck
  for (const height of [480, 510, 540]) {
    await page.setViewportSize({ width: 1280, height })
    await page.goto('/')
    const links = main.getByRole('link', { name: /It rains on day/ })
    await expect(links.first()).toBeVisible()
    await links.first().focus()
    await walk('Tab', main.getByRole('button', { name: 'New prediction' }))
    await walk('Shift+Tab', links.first())
    await page.goto('/new')
    await page.getByRole('textbox', { name: 'Claim' }).focus()
    await walk('Tab', main.getByRole('textbox', { name: /^Why do you think so/ }))
  }

  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/wagers')
  await claims(page).first().click()
  await expect(page.getByRole('complementary')).toBeVisible()
  await main.getByRole('textbox', { name: 'What do you think will happen?' }).focus()
  await walk('Tab', main.getByLabel(/^Result expected/))
})

test('friends side by side use the whole screen, and the statistics are about any of them', async ({
  page,
  address,
}) => {
  await page.setViewportSize({ width: 1800, height: 700 })
  await signUp(page, address)
  await useShortcuts(page)
  for (let i = 0; i < 12; i++) {
    const response = await page.request.post('/api/wagers', {
      data: {
        ...{
          key: `wager number ${i} of friends`,
          text: `Tom runs ${i}, however long it takes him`,
        },
        ...{ details: '', expectedOn: null, outcomes: ['Yes', 'No'], stakes: 'eur' },
        participants: [
          { name: null, probabilities: [7000, 3000], maxBet: 500 },
          { name: 'Nora', probabilities: [2000, 8000], maxBet: 500 },
          { name: 'Paul', probabilities: [6000, 4000], maxBet: 500 },
          { name: 'Lea', probabilities: [5000, 5000], maxBet: 500 },
        ],
      },
    })
    expect(response.ok()).toBe(true)
  }
  const table = page.getByRole('table', { name: 'Wagers and predictions' })
  const width = async () => (await table.boundingBox())!.width
  await page.goto('/wagers')
  await expect(claims(page)).toHaveCount(12)
  expect(await width()).toBeLessThan(1152)
  await page.goto('/wagers#show:Nora+show:Paul+show:Lea')
  await page.reload()
  await expect(page.getByRole('columnheader', { name: 'Lea', exact: true })).toBeVisible()
  expect(await width()).toBeGreaterThan(1152)

  // The table makes room, and the row stays under the pointer
  const row = table.getByRole('row').nth(9)
  await row.scrollIntoViewIfNeeded()
  const before = (await row.boundingBox())!.y
  await row.getByRole('link').click()
  const beside = page.getByRole('complementary', { name: 'Details beside the table' })
  await expect(beside).toBeVisible()
  expect(Math.abs((await row.boundingBox())!.y - before)).toBeLessThan(2)
  const end = (await beside.boundingBox())!.x
  const box = (await table.locator('..').boundingBox())!
  expect(box.x + box.width).toBeLessThanOrEqual(end)

  // The buttons there lead to the page, which goes on with it
  await beside.getByRole('button', { name: 'Resolve' }).click()
  await page.getByRole('button', { name: 'No', exact: true }).click()
  await expect(page.getByText('Finished wager: No')).toBeVisible()
  await goByMenu(page, 'My statistics')
  await pick(dropdown(page, 'Statistics of'), 'Nora (guest)')
  await expect(title(page)).toHaveText('Statistics of Nora')
  await expect(page.getByText(/^On average Nora is 80% sure/)).toBeVisible()
  await title(page).click()
  await page.keyboard.press('v')
  await expect(title(page)).toHaveText('Wagers and predictions')
  await expect(claims(page)).toHaveCount(1)
  await page.goBack()
  await expect(title(page)).toHaveText('Statistics of Nora')
})

test('the app can start with the table', async ({ page, address }) => {
  await signUp(page, address)
  await goByMenu(page, 'Account')
  await page.getByRole('checkbox', { name: /^Start with the table/ }).check()
  await page.goto('/')
  await expect(title(page)).toHaveText('Wagers and predictions')
  await page.getByRole('banner').getByRole('link').first().click()
  await expect(title(page)).toHaveText(/^Hello/)
})

test('one table has everything, can be searched, and remembers it', async ({ page, address }) => {
  await signUp(page, address)
  await useShortcuts(page)
  await save(page, { text: 'The café opens', expectedOn: '2020-01-01' })
  await save(page, { text: 'It snows' })
  await save(page, { text: 'We win the quiz', expectedOn: '2199-01-01' })
  await page.goto('/wagers')
  await expect(claims(page)).toHaveCount(3)
  await page.getByRole('button', { name: 'Day', exact: true }).click()
  await expect(claims(page)).toHaveText([/^The café opens/, /^We win the quiz/, /^It snows/])

  // Predictions and wagers are together, and one kind is a click away
  const wager = await page.request.post('/api/wagers', {
    data: {
      ...{ key: 'a wager for the table', text: 'Tom runs', details: '', expectedOn: null },
      ...{ outcomes: ['Yes', 'No'], stakes: 'eur' },
      participants: [
        { name: null, probabilities: [7000, 3000], maxBet: 500 },
        { name: 'Nora', probabilities: [2000, 8000], maxBet: 500 },
      ],
    },
  })
  expect(wager.ok()).toBe(true)
  await page.reload()
  await expect(claims(page)).toHaveCount(4)
  await page.getByRole('button', { name: 'Wagers', exact: true }).click()
  await expect(claims(page)).toHaveText([/^Tom runs/])
  await page.getByRole('button', { name: 'Both', exact: true }).click()
  await pick(page.getByRole('combobox', { name: 'With', exact: true }), 'Nora')
  await page.keyboard.press('Escape')
  await expect(claims(page)).toHaveText([/^Tom runs/])

  await page.getByRole('searchbox', { name: 'Search' }).fill('')
  await page.keyboard.press('Escape')
  await title(page).click()
  await page.keyboard.press('/')
  await page.keyboard.type('CAFE')
  await expect(claims(page)).toHaveText([/^The café opens/])
  // A click shows it beside the table, where the way to its page is
  await page.getByRole('row', { name: /café/ }).getByText('Yes 70%').click()
  const beside = page.getByRole('complementary', { name: 'Details beside the table' })
  await expect(beside.getByRole('heading', { name: 'The café opens' })).toBeVisible()
  await claims(page).click()
  await expect(title(page)).toHaveText('Wagers and predictions')

  // As wide as one likes, also after a reload
  const width = async () => (await beside.boundingBox())!.width
  const before = await width()
  const edge = (await beside.getByRole('separator').boundingBox())!
  await page.mouse.move(edge.x + edge.width / 2, 300)
  await page.mouse.down()
  await page.mouse.move(edge.x - 200, 300, { steps: 4 })
  await page.mouse.up()
  const wide = await width()
  expect(wide).toBeGreaterThan(before + 150)
  await page.reload()
  await claims(page).click()
  expect(await width()).toBeCloseTo(wide, 0)

  await beside.getByRole('link', { name: 'Open the page' }).click()
  await expect(title(page)).toHaveText('The café opens')
  // Where one is, and the way back to the list
  const up = page
    .getByRole('banner')
    .getByRole('link', { name: 'Wagers and predictions' })
    .filter({ visible: true })
    .first()
  await expect(up).toHaveText('Wagers and predictions')
  await page.goBack()
  await expect(page.getByRole('searchbox', { name: 'Search' })).toHaveValue('CAFE ')
  await expect(claims(page)).toHaveText([/^The café opens/])
})

test('the filters stay where they are, whatever they find', async ({ page, address }) => {
  await signUp(page, address)
  for (let n = 1; n <= 12; n++) await save(page, { text: `It snows ${n} times` })
  await page.goto('/wagers')
  await expect(claims(page)).toHaveCount(12)
  const search = page.getByRole('searchbox', { name: 'Search' })
  // Near the top of the window, with the table below
  await search.evaluate(field => window.scrollBy(0, field.getBoundingClientRect().top - 100))
  const place = async () => (await search.boundingBox())!
  const before = await place()
  await search.fill('nothing like this')
  await expect(page.getByText('Nothing matches this search.')).toBeVisible()
  expect(await place()).toEqual(before)
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('the wide pages and the help work for everybody', async ({ page, address }) => {
    test.slow() // axe needs its time in Firefox
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const [content, window] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.clientWidth,
      ])
      expect(content).toBeLessThanOrEqual(window)
    }
    await signUp(page, address)
    await page.goto('/help')
    await page.getByText('Who pays how much?').click()
    await check()
    await useShortcuts(page)
    // Older than the wager below, which else is the last one if all are of the same second
    await save(page, {
      text: 'The café opens',
      expectedOn: '2020-01-01',
      madeAt: Math.floor(Date.now() / 1000) - 60,
    })
    await predict(page, 'Donaudampfschifffahrtsgesellschaft'.repeat(9), '20')
    await check()
    await page.goto('/wagers')
    await expect(claims(page)).toHaveCount(2)
    await check()
    const { id } = await (
      await page.request.post('/api/wagers', {
        data: {
          ...{ key: 'a wager to compare', text: 'Tom runs', details: 'In May', expectedOn: null },
          ...{ outcomes: ['Yes', 'No'], stakes: 'eur' },
          participants: [
            { name: null, probabilities: [7000, 3000], maxBet: 500 },
            { name: 'Nora', probabilities: [2000, 8000], maxBet: 500 },
          ],
        },
      })
    ).json()
    await page.goto(`/wagers/${id}`)
    await page.getByRole('button', { name: 'Resolve' }).click()
    await page.getByRole('button', { name: 'Yes', exact: true }).click()
    await expect(page.getByText('Finished wager: Yes')).toBeVisible()
    await goByMenu(page, 'Wagers and predictions')
    await page.getByRole('button', { name: 'All', exact: true }).click()
    await page.getByRole('button', { name: 'Columns', exact: true }).click()
    await page.getByRole('checkbox', { name: 'Nora' }).check()
    await check()
    await page.getByRole('button', { name: 'Done' }).click()
    await expect(page.getByRole('columnheader', { name: 'Nora', exact: true })).toBeVisible()
    await expect(page.getByRole('row', { name: /^All of these/ })).toContainText('1 lost')
    await check()
    await page
      .getByRole('row', { name: /^Tom runs/ })
      .getByRole('link')
      .click()
    await expect(page.getByText('In May')).toBeVisible()
    await check()
    await page.keyboard.press('j')
    // The prediction can be of the same second as the wager, and then stands before it
    const beside = page.getByRole('complementary').getByRole('heading', { level: 2 })
    await expect(beside).toHaveText(/^(The café opens|Donaudampf)/)
    await page.keyboard.press('Escape')
    await page.goto('/stats#of:Nora')
    await expect(title(page)).toHaveText('Statistics of Nora')
    await expect(page.getByText(/^1 result/)).toBeVisible()
    await check()
    await goByMenu(page, 'Wagers and predictions')
    await expect(claims(page).first()).toBeVisible()
    await page.keyboard.press('?')
    const help = page.getByRole('dialog', { name: 'Keyboard shortcuts' })
    await expect(help).toContainText('Next in the list')
    await check()
    await page.keyboard.press('Escape')
    await expect(help).toBeHidden()
    await page.keyboard.press('g')
    await page.keyboard.press('h')
    await expect(page.getByRole('region', { name: 'Do you know the result?' })).toBeVisible()
    await check()
    await page.keyboard.press('n')
    await expect(page.getByLabel(/^When do you expect/)).toBeVisible()
    await check()
  })
})
