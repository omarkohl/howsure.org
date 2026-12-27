import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { readMail } from './helpers/mail'
import { expect, predict, signUp, test } from './helpers/test'
import { commonWager } from './helpers/wager'

/** Rounds after the first one: they add up, and nobody sees the new numbers of the others before the start. */

const PHONE = { width: 390, height: 844 }
test.use({ viewport: PHONE })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const card = (page: Page, name: string | RegExp) => page.getByRole('region', { name })
const amount = (page: Page) => page.getByRole('spinbutton', { name: 'You bet at most' })
const number = (page: Page, whose = 'Your') =>
  page.getByRole('spinbutton', { name: `${whose} probability for Yes` })
const tab = (page: Page, name: string) => page.getByRole('tab', { name })
const confirm = (page: Page, name: string) =>
  page.getByRole('dialog').getByRole('button', { name, exact: true }).click()

async function answer(page: Page, yes: string, most: string): Promise<void> {
  await button(page, 'Take part in this round').click()
  await number(page).fill(yes)
  await amount(page).fill(most)
  await button(page, 'Take part').click()
}

test('two people bet a second time, and the result pays both rounds at once', async ({
  page,
  address,
  openDevice,
}) => {
  test.slow() // several browsers, and one waits for its next look at the server
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { omar, bob, bobsAddress } = await commonWager(page, other, address, 'It snows')

  await button(page, 'More').click()
  await button(page, 'New round').click()
  await expect(page.getByText(`${bob} is asked to take part, and can decline.`)).toBeVisible()
  await expect(number(page)).toHaveValue('71') // what the user has said last
  await expect(page.getByText(/You risk at most 10.00 \$ already/)).toBeVisible()
  await number(page).fill('85')
  await page.getByRole('textbox', { name: 'Why? (optional)' }).fill('Look at the clouds')
  await amount(page).fill('20')
  await expect(page.getByText(/you risk at most 30.00 \$ in total/)).toBeVisible()
  await page.reload() // what is typed stays
  await expect(amount(page)).toHaveValue('20')
  await button(page, 'Propose the round').click()
  await expect(page.getByText(/The others are asked for their numbers/)).toBeVisible()

  await other.goto('/')
  await expect(card(other, 'Do you take part?')).toContainText('Waiting for your answer')
  await page.goto('/')
  await expect(card(page, 'Waiting for others')).toContainText('Waiting for others to answer')
  await page.goBack()
  await other.goto((await readMail(bobsAddress, 3)).link)
  await expect(card(other, /^Waiting for you/)).toContainText(`${omar} has proposed round 2.`)
  await button(other, 'Take part in this round').click()
  await expect(other.getByText(`${omar} asks you to take part in round 2.`)).toBeVisible()
  await expect(number(other)).toHaveValue('23')
  await expect(other.getByText('Look at the clouds')).toHaveCount(0)
  await expect(other.getByText(/85%/)).toHaveCount(0)
  await number(other).fill('40')
  await amount(other).fill('5')
  await expect(other.getByText(/you risk at most 15.00 \$ in total/)).toBeVisible()
  await button(other, 'Take part').click()
  await expect(other.getByText('The new round has started.')).toBeVisible()
  await expect(other.getByText('Look at the clouds')).toBeVisible()
  await expect(other.getByText(/You risk at most 15.00 \$ in 2 rounds together/)).toBeVisible()

  await expect(page.getByText('The new round has started.')).toBeVisible({ timeout: 25_000 })
  await button(page, 'Resolve').click()
  await button(page, 'Yes').click()
  // 5.09 from the first round; (0.72 - 0.045) / 2 of 5 $ from the second one
  await expect(card(page, 'What follows')).toContainText(`${bob} pays you 6.78 $`)
  await button(page, 'Propose').click()
  await other.reload()
  await button(other, 'Agree').click()
  await confirm(other, 'Agree')
  const result = card(other, 'Result')
  await expect(result).toContainText(`You pay ${omar} 6.78 $`)
  await page.reload()
  await expect(card(page, 'Result')).toContainText(`${bob} pays you 6.78 $`)
  await expect(page.getByRole('row', { name: /You/ })).toContainText('6.78 $')
})

test('a friend joins with a later round, and sees the first one only when that has started', async ({
  page,
  address,
  openDevice,
}) => {
  test.slow() // several browsers, and one waits for its next look at the server
  const other = await openDevice()
  const third = await openDevice()
  await other.setViewportSize(PHONE)
  await third.setViewportSize(PHONE)
  const { omar, bob } = await commonWager(page, other, address, 'The bridge opens in May')
  const chausAddress = `chau-${address}`
  const chau = await signUp(third, chausAddress)

  // Anybody who takes part can propose a round
  await button(other, 'More').click()
  await button(other, 'New round').click()
  await expect(button(other, '+ Another person')).toHaveCount(0)
  await button(other, '+ Invite someone').click()
  await other.getByRole('textbox', { name: 'Username' }).fill(chau)
  await expect(other.getByText(/no numbers of them before this one starts/)).toBeVisible()
  await amount(other).fill('10')
  await button(other, 'Propose the round').click()
  await expect(card(other, `Waiting for ${omar} and ${chau}`)).toBeVisible()

  await third.goto((await readMail(chausAddress, 2)).link)
  await expect(third.getByText(/There was a round before, without you/)).toBeVisible()
  await expect(third.getByText(/71%|23%/)).toHaveCount(0)
  await number(third).fill('50')
  await amount(third).fill('10')
  await button(third, 'Take part').click()
  await expect(third.getByText(/There was a round before this one/)).toBeVisible()
  await tab(third, 'Rounds').click()
  await expect(third.getByText('Round 1')).toHaveCount(0)
  await tab(third, 'Chart').click()
  await expect(third.getByText(/71%|23%/)).toHaveCount(0)

  await page.goto(page.url())
  await answer(page, '60', '10')
  await expect(page.getByText('The new round has started.')).toBeVisible()
  await third.reload()
  await tab(third, 'Rounds').click()
  const first = third.getByRole('listitem').filter({ hasText: 'Round 1' })
  await expect(first).toContainText('71%')
  await expect(first).toContainText('23%')
  await tab(third, 'Now').click()
  await expect(third.getByText(/You risk at most 10.00 \$\./)).toBeVisible()
  await third.getByText('What each outcome would pay').click()
  await expect(third.getByRole('row', { name: new RegExp(bob) })).toBeVisible()
})

test('somebody declines and comes back, and one of two rounds is cancelled', async ({
  page,
  address,
  openDevice,
}) => {
  test.slow() // several browsers, and one waits for its next look at the server
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const third = await openDevice()
  const { bob } = await commonWager(page, other, address, 'It snows')
  const chausAddress = `chau-${address}`
  const chau = await signUp(third, chausAddress)
  await button(page, 'More').click()
  await button(page, 'New round').click()
  await button(page, '+ Invite someone').click()
  await page.getByRole('textbox', { name: 'Username' }).fill(chau)
  await number(page).fill('90')
  await amount(page).fill('4')
  await button(page, 'Propose the round').click()

  await other.reload()
  await button(other, 'Do not take part').click()
  await confirm(other, 'Do not take part')
  await expect(other.getByText('You do not take part in this round.')).toBeVisible()
  await expect(card(page, `Waiting for ${chau}`)).toBeVisible({ timeout: 25_000 })
  await answer(other, '10', '3')
  await expect(other.getByText('Saved.')).toBeVisible()
  await page.reload()
  await button(page, `Start without ${chau}`).click()
  await confirm(page, 'Start')
  await expect(page.getByText('The new round has started.')).toBeVisible()
  await expect(page.getByText(/You risk at most 13.00 \$/)).toBeVisible()

  await tab(page, 'Rounds').click()
  await button(page, 'Cancel round 2').click()
  await expect(page.getByRole('dialog')).toContainText('You risk at most 10.00 $')
  await confirm(page, 'Propose it')
  await other.reload()
  await button(other, 'Agree').click()
  await confirm(other, 'Agree')
  await expect(other.getByText('Round 2 is cancelled.')).toBeVisible()
  await expect(other.getByText(/You risk at most 10.00 \$/)).toBeVisible()
  await expect(other.getByText(/Round 2 is cancelled: nobody pays/)).toBeVisible()
  await expect(other.getByText(`${bob} proposes`)).toHaveCount(0)
})

test('friends without an account bet again on the same phone', async ({ page, address }) => {
  await signUp(page, address)
  await predict(page, 'It snows', '70')
  await button(page, 'Make it a wager').click()
  await page.getByRole('textbox', { name: 'Name of the other person' }).fill('Baani')
  await number(page, 'Baani’s').fill('20')
  await page.getByRole('spinbutton', { name: 'Everyone bets at most' }).fill('5')
  await button(page, 'Start wager').click()
  await expect(page.getByText('The wager has started.')).toBeVisible()

  await button(page, 'More').click()
  await button(page, 'New round').click()
  await expect(number(page, 'Baani’s')).toHaveValue('20')
  await number(page, 'Baani’s').fill('35')
  await page.getByRole('spinbutton', { name: 'Everyone bets at most' }).fill('2')
  await button(page, 'Start the round').click()
  await expect(page.getByText('The new round has started.')).toBeVisible()
  await expect(page.getByText(/You risk at most 7.00 .* in 2 rounds together/)).toBeVisible()

  // Without a connection it is not sent, now or later
  await button(page, 'More').click()
  await button(page, 'New round').click()
  await button(page, 'Baani: does not take part').click()
  await button(page, '+ Another person').click()
  await page.getByRole('textbox', { name: 'Name of the new person' }).fill('Chau')
  await number(page, 'Chau’s').fill('55')
  await page.getByRole('spinbutton', { name: 'Everyone bets at most' }).fill('1')
  await page.context().setOffline(true)
  await button(page, 'Start the round').click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.context().setOffline(false)
  await expect(page.getByRole('textbox', { name: 'Name of the new person' })).toHaveValue('Chau')
  await button(page, 'Start the round').click()
  await expect(page.getByText('The new round has started.')).toBeVisible()
  await button(page, 'Resolve').click()
  await button(page, 'Yes').click()
  await expect(card(page, 'Result')).toContainText(/Baani pays you/)
  await expect(card(page, 'Result')).toContainText(/Chau pays you/)
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('a later round works for everybody on a phone', async ({ page, address, openDevice }) => {
    test.slow() // axe needs its time in Firefox
    const check = async (page: Page) => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width).toBeLessThanOrEqual(PHONE.width)
    }
    const other = await openDevice()
    await other.setViewportSize(PHONE)
    await commonWager(page, other, address, 'Donaudampfschiff'.repeat(9))
    await button(page, 'More').click()
    await button(page, 'New round').click()
    await button(page, '+ Another person').click()
    await page
      .getByRole('textbox', { name: 'Name of the new person' })
      .fill('Rindfleisch'.repeat(4))
    await button(page, '+ Invite someone').click()
    await check(page)
    await button(page, 'Remove invited person 1').click()
    await page.getByRole('spinbutton', { name: 'You and your guests bet at most' }).fill('3')
    await button(page, 'Propose the round').click()
    await expect(card(page, /^Waiting for/)).toBeVisible()
    await check(page)
    await other.reload()
    await expect(card(other, /^Waiting for you/)).toBeVisible()
    await check(other)
    await button(other, 'Take part in this round').click()
    await expect(amount(other)).toBeVisible()
    await check(other)
    await amount(other).fill('3')
    await button(other, 'Take part').click()
    await expect(other.getByText('The new round has started.')).toBeVisible()
    await other.getByText('What each outcome would pay').click()
    await check(other)
    for (const name of ['Rounds', 'Chart']) {
      await tab(other, name).click()
      await check(other)
    }

    // Three lines cross each other: a name brings one to the front
    const line = other.getByRole('button', { name: /^Rindfleisch/ })
    await line.click()
    await expect(line).toHaveAttribute('aria-pressed', 'true')
    await check(other)
  })
})
