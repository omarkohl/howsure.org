import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { linkOfNewGroup } from './helpers/group'
import { expect, goByMenu, predict, signUp, test, openPart } from './helpers/test'

const PHONE = { width: 390, height: 844 }
// axe adds styles of its own, which the policy blocks. Other tests check that one.
test.use({ viewport: PHONE, bypassCSP: true })

const GROUP = 'Match days'
const GAMES = 10 // as many as a place needs

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const tab = (page: Page, name: string) => page.getByRole('tab', { name, exact: true })
const ranking = (page: Page, name: string) => page.getByRole('table', { name, exact: true })

async function openRankings(page: Page): Promise<void> {
  await goByMenu(page, 'My groups')
  await page.getByRole('link', { name: new RegExp(GROUP) }).click()
  await tab(page, 'Rankings').click()
}

test('a group sees who predicts best', async ({ page, address, openDevice }) => {
  test.slow() // ten predictions, and axe
  const omar = await signUp(page, address)
  const link = await linkOfNewGroup(page, GROUP)
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const baani = await signUp(other, `baani-${address}`)
  await other.goto(link)
  await button(other, 'Join the group').click()
  await expect(tab(other, 'Rankings')).toBeVisible()

  const claims: string[] = []
  for (let game = 1; game <= GAMES; game++) {
    await predict(page, `We win game ${game}`, '70')
    await openPart(page, 'Details')
    await button(page, 'Share with a group').click()
    await button(page, 'Share').click()
    await expect(page.getByRole('main')).toContainText(`Only you and ${GROUP} see it`)
    claims.push(page.url())
  }
  for (const [i, url] of claims.entries()) {
    if (i === GAMES - 1) {
      await openRankings(page)
      await expect(ranking(page, 'Predictions').getByRole('row', { name: omar })).toContainText(
        `${GAMES - 1} of ${GAMES}`
      )
    }
    await page.goto(url)
    await button(page, 'Resolve').click()
    await button(page, 'Yes').click()
    await expect(page.getByText(/^Finished prediction/)).toBeVisible()
  }

  // 70% for what happens scores 2 x 0.3² = 0.18
  await openRankings(page)
  await expect(ranking(page, 'Predictions').getByRole('row', { name: omar })).toHaveText(
    new RegExp(`^1${omar} You0\\.18${GAMES}$`)
  )
  await expect(ranking(page, 'Predictions').getByRole('row', { name: baani })).toContainText(
    `0 of ${GAMES}`
  )
  await expect(ranking(page, 'Wagers').getByRole('row', { name: omar })).toContainText('0 of 5')
  await button(page, 'All time').click()
  await expect(ranking(page, 'Predictions').getByRole('row', { name: omar })).toContainText('0.18')

  await openRankings(other)
  await expect(ranking(other, 'Predictions').getByRole('row').nth(1)).toContainText(omar)
  for (const each of [page, other]) {
    expect((await new AxeBuilder({ page: each }).analyze()).violations).toEqual([])
    const width = await each.evaluate(() => document.documentElement.scrollWidth)
    expect(width).toBeLessThanOrEqual(PHONE.width)
  }
})
