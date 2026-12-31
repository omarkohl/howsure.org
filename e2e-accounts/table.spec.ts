import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, signUp, test } from './helpers/test'

test.use({ viewport: { width: 390, height: 844 } })

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true })

async function betWithNora(page: Page) {
  await button(page, 'New prediction').click()
  await page.getByRole('textbox', { name: 'Claim' }).fill('It rains on Sunday')
  await page.getByRole('spinbutton', { name: 'Your probability for Yes' }).fill('80')
  await button(page, 'Somebody else').click()
  const friends = page.getByRole('dialog', { name: 'Who bets with you?' })
  await friends.getByRole('textbox').fill('Nora')
  await friends.getByRole('button', { name: /^Add Nora as a guest/ }).click()
  await friends.getByRole('button', { name: 'Done' }).click()
  await button(page, '2').click()
}

test('friends at one table bet with one phone, and find their bets again', async ({
  page,
  address,
}) => {
  await signUp(page, address)
  await betWithNora(page)
  await button(page, 'Next').click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What does Nora say?')
  await expect(page.getByText('80')).toBeHidden()
  await page.getByRole('spinbutton', { name: /probability for Yes$/ }).fill('30')
  await button(page, '5').click()
  await button(page, 'Save wager').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('It rains on Sunday')
  await expect(page.getByText('30%').first()).toBeVisible()

  await page.goto('/')
  await button(page, 'Nora guest').click()
  await expect(
    page.getByRole('region', { name: 'Open', exact: true }).getByRole('link')
  ).toContainText('It rains on Sunday')
  await button(page, 'Wager with Nora').click()
  await expect(button(page, 'Nora guest')).toHaveAttribute('aria-pressed', 'true')
})

test('a guest gets an account and finds the old bets there', async ({
  page,
  address,
  openDevice,
}) => {
  await signUp(page, address)
  await betWithNora(page)
  await button(page, 'Next').click()
  await page.getByRole('spinbutton', { name: /probability for Yes$/ }).fill('30')
  await button(page, '5').click()
  await button(page, 'Save wager').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('It rains on Sunday')
  await page.goto('/')
  await button(page, 'Nora guest').click()
  await button(page, 'Link Nora to an account').click()
  // One can also select the link if the browser does not let the page copy it
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('not allowed'))
  })
  await button(page, 'Copy guest link for Nora').click()
  const link = await page.getByRole('textbox', { name: 'Guest link for Nora' }).inputValue()

  const nora = await openDevice()
  const username = await signUp(nora, `nora-${address}`)
  await nora.goto(link)
  await expect(nora.getByRole('heading', { level: 1 })).toHaveText('Are you Nora?')
  const taken = nora.getByRole('list', { name: '1 wager' })
  await expect(taken).toContainText('It rains on Sunday')
  await expect(taken).toContainText('Yes 30%')
  await button(nora, 'Yes, these are mine').click()
  await nora.getByRole('main').getByRole('link', { name: 'Go to the table' }).click()
  await nora
    .getByRole('main')
    .getByRole('link', { name: /^It rains on Sunday/ })
    .click()
  await expect(nora.getByText('30%').first()).toBeVisible()

  await page.goto('/')
  await button(page, 'Back to overview').click()
  await expect(button(page, 'Nora guest')).toBeHidden()
  await expect(button(page, username)).toBeVisible()
})

test('the link for a guest goes to the wrong person, who says so', async ({
  page,
  address,
  openDevice,
}) => {
  await signUp(page, address)
  await betWithNora(page)
  await button(page, 'Next').click()
  await page.getByRole('spinbutton', { name: /probability for Yes$/ }).fill('30')
  await button(page, '5').click()
  await button(page, 'Save wager').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('It rains on Sunday')
  await page.goto('/')
  await button(page, 'Nora guest').click()
  await button(page, 'Link Nora to an account').click()
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('not allowed'))
  })
  await button(page, 'Copy guest link for Nora').click()
  const link = await page.getByRole('textbox', { name: 'Guest link for Nora' }).inputValue()

  const bob = await openDevice()
  await signUp(bob, `bob-${address}`)
  await bob.goto(link)
  await button(bob, 'These are not mine').click()
  await bob.getByRole('dialog').getByRole('button', { name: 'These are not mine' }).click()
  await expect(bob.getByRole('heading', { level: 1 })).toHaveText('You have taken over nothing')

  await page.goto('/')
  await expect(page.getByRole('list', { name: 'News of your invitations' })).toContainText(
    'the link for Nora'
  )
  await expect(button(page, 'Nora guest')).toBeVisible()
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('the table, the form and the lessons work for everybody', async ({ page, address }) => {
    const check = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        390
      )
    }
    await signUp(page, address)
    await expect(button(page, 'New prediction')).toBeVisible()
    await check()
    await betWithNora(page)
    await check()
    await button(page, 'Why a stake?').click()
    await expect(page.getByRole('heading', { name: 'Why bet with friends?' })).toBeVisible()
    await check()
    await page.goto('/learn')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Why all this?')
    await check()
  })
})

test('a wager between two guests, whom the user has at the table', async ({ page, address }) => {
  await signUp(page, address)
  const add = async (name: string) => {
    await button(page, 'Somebody else').click()
    await page.getByRole('textbox', { name: 'Search, or type a new name' }).fill(name)
    await page.getByRole('button', { name: `Add ${name} as a guest` }).click()
    await button(page, 'Done').click()
  }
  await button(page, 'You').click()
  await expect(page.getByText(/^Nobody is chosen/)).toBeVisible()
  await add('Nora')
  await add('Tom')
  await button(page, 'Wager between Nora and Tom').click()
  await page.getByRole('textbox', { name: 'Claim' }).fill('The cat comes home')
  await button(page, 'Next').click()
  for (const [name, number, next] of [
    ['Nora', '80', 'Next person'],
    ['Tom', '30', 'Save wager'],
  ]) {
    await expect(page.getByRole('heading', { name: `What does ${name} say?` })).toBeVisible()
    await page.getByRole('spinbutton', { name: `${name}’s probability for Yes` }).fill(number)
    await button(page, '5').click()
    await button(page, next).click()
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The cat comes home')
  await button(page, 'Resolve').click()
  await button(page, 'Yes').click()
  await expect(page.getByText('Finished wager: Yes')).toBeVisible()
  await expect(page.getByText(/Tom pays Nora/)).toBeVisible()
  await page.getByRole('link', { name: 'Home' }).click()
  await button(page, 'Nora guest').click()
  await expect(page.getByRole('region', { name: 'Results' }).getByRole('link')).toContainText(
    'Between Nora, Tom'
  )
})

test('somebody new finds help where the question comes up, and all of it on one page', async ({
  page,
  address,
}) => {
  await signUp(page, address)
  await page.goto('/')
  await page.getByRole('button', { name: 'Help: How do I start a wager?' }).click()
  const help = page.getByRole('dialog', { name: 'How do I start a wager?' })
  await expect(help).toContainText('Only you: a prediction for yourself.')
  await help.getByRole('button', { name: 'Close' }).click()
  await expect(help).toBeHidden()

  await page.getByRole('main').getByRole('link', { name: 'How it works' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Help')
  await page.getByText('Who pays how much?').click()
  await expect(page.getByText(/Ben pays you 3.20 €/)).toBeVisible()
  await page.getByText('How do I find an old wager?').click()
  await page.getByRole('main').getByRole('link', { name: 'Wagers and predictions' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wagers and predictions')
})
