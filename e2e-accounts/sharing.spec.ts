import AxeBuilder from '@axe-core/playwright'
import type { BrowserContext, Page } from '@playwright/test'
import { linkOfNewGroup } from './helpers/group'
import { inviteByLink } from './helpers/people'
import { choose, expect, goByMenu, predict, signUp, test, openPart } from './helpers/test'
import { answer } from './helpers/vote'

const PHONE = { width: 390, height: 844 }
// axe adds styles of its own, which the policy blocks. Other tests check that one.
test.use({ viewport: PHONE, bypassCSP: true })

const CLAIM = 'The ferry runs again before the summer'
const GROUP = 'Tuesday choir'

const title = (page: Page) => page.getByRole('heading', { level: 1 })
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const main = (page: Page) => page.getByRole('main')
const confirm = (page: Page, name: string) =>
  page.getByRole('dialog').getByRole('button', { name, exact: true }).click()

async function check(page: Page): Promise<void> {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  const width = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(width).toBeLessThanOrEqual(PHONE.width)
}

/** A dialog fades in, and so its colours are paler at first. */
const comesIn = (page: Page) =>
  page.getByRole('dialog').evaluate(async dialog => {
    await Promise.all(dialog.getAnimations({ subtree: true }).map(a => a.finished))
  })

/** As in offline.spec.ts */
async function setOffline(context: BrowserContext, offline: boolean): Promise<void> {
  if (context.browser()!.browserType().name() !== 'firefox') return context.setOffline(offline)
  if (offline) await context.route('**/api/**', route => route.abort())
  else await context.unroute('**/api/**')
}

/** Opens the claim from the page of the group. */
async function openInGroup(page: Page, group: string, claim: string): Promise<void> {
  await goByMenu(page, 'My groups')
  await page.getByRole('link', { name: new RegExp(group) }).click()
  await page.getByRole('link', { name: new RegExp(claim) }).click()
  await expect(title(page)).toHaveText(claim)
}

const bets = async (page: Page, amount: string) =>
  page.getByRole('spinbutton', { name: /bets? at most/ }).fill(amount)

test('a wager that a group sees, for which all in it agree', async ({
  page,
  address,
  openDevice,
}) => {
  test.slow() // three people, and axe
  const [other, third] = [await openDevice(), await openDevice()]
  await other.setViewportSize(PHONE)
  await third.setViewportSize(PHONE)
  const omar = await signUp(page, address)
  const link = await linkOfNewGroup(page, GROUP)
  await signUp(third, `chau-${address}`)
  await third.goto(link)
  await button(third, 'Join the group').click()
  await expect(title(third)).toHaveText(GROUP)

  // Omar chooses the group with the bet, and invites somebody who is not in it
  await predict(page, CLAIM, '70')
  await button(page, 'Make it a wager').click()
  await inviteByLink(page, 'Baani')
  await bets(page, '10')
  const choice = page.getByRole('checkbox', { name: GROUP })
  await expect(choice).not.toBeChecked()
  await choice.check()
  await expect(main(page)).toContainText('All members of the group see the wager')
  await check(page)
  await button(page, 'Create wager').click()
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('not allowed'))
  })
  await button(page, 'Copy invitation link for Baani').click()
  const invitation = await page
    .getByRole('textbox', { name: 'Invitation link for Baani' })
    .inputValue()
  await expect(main(page)).toContainText(`Participants and ${GROUP} see it`)

  // The group sees only that it waits
  await openInGroup(third, GROUP, CLAIM)
  await expect(main(third)).toContainText('The wager waits for answers.')
  await expect(main(third)).not.toContainText('70%')
  await check(third)

  // Baani reads who will see it before she takes part
  const baani = await signUp(other, `baani-${address}`)
  await other.goto(invitation)
  await expect(other.getByRole('list', { name: 'Who else can see it?' })).toHaveText(
    `${GROUP}, 2 members`
  )
  await expect(main(other)).toContainText('If you take part, you agree to that.')
  await check(other)
  await other.getByRole('spinbutton', { name: 'Your probability for Yes' }).fill('20')
  await bets(other, '10')
  await button(other, 'Take part').click()
  await expect(other.getByText(/the wager has started/)).toBeVisible()

  // Chau can read all of it, and nothing more
  await third.reload()
  await expect(main(third)).toContainText(`You see this wager in ${GROUP}.`)
  await expect(main(third)).toContainText('Each of them risks at most 10.00')
  await expect(main(third)).toContainText('70% Yes')
  await expect(main(third)).toContainText('20% Yes')
  await expect(button(third, 'Predict this too')).toBeVisible()
  await expect(button(third, 'Resolve')).toBeHidden()
  await check(third)

  // To take it back needs a yes of Baani too. At first she says no
  await page.reload()
  const takeBack = async () => {
    await openPart(page, 'Details')
    await button(page, `Do not show it to ${GROUP} any more`).click()
    await expect(page.getByRole('dialog')).toContainText(`${baani} is asked`)
    await confirm(page, 'Propose')
    await expect(page.getByText(/^You propose .* It counts when all have agreed\.$/)).toBeVisible()
  }
  await takeBack()
  await check(page)
  await other.reload()
  await button(other, 'See the whole wager').click()
  await expect(main(other)).toContainText('Your answer is missing')
  await answer(other, 'I do not agree')
  await expect(other.getByText(/^Nothing changes about who sees the wager/)).toBeVisible()
  await page.reload()
  await takeBack()
  await other.reload()
  await answer(other, 'Agree')
  await expect(other.getByText(`${GROUP} does not see this wager any more.`)).toBeVisible()
  await third.reload()
  await expect(title(third)).toHaveText('Page not found')

  // Omar shows it again, and Baani finds the question on the start page
  await page.reload()
  await openPart(page, 'Details')
  await choose(page, 'Show the wager to a group')
  await expect(title(page)).toHaveText('Show the wager to a group')
  await expect(page.getByRole('radio', { name: GROUP })).toBeChecked()
  await check(page)
  await button(page, 'Propose').click()
  await expect(page.getByText(`You propose to show this wager to ${GROUP}.`)).toBeVisible()
  await other.goto('/')
  await other
    .getByRole('region', { name: 'Do you agree?' })
    .getByRole('link', { name: new RegExp(CLAIM) })
    .click()
  await expect(main(other)).toContainText(`${omar} proposes to show this wager to ${GROUP}`)
  await expect(main(other)).toContainText('You are not in it.')
  await button(other, 'See the whole wager').click()
  await check(other)
  await button(other, 'Answer the question').click()
  await expect(main(other)).toContainText('With your yes, it counts at once')
  await check(other)
  await answer(other, 'Agree')
  await expect(other.getByText(`${GROUP} sees this wager now.`)).toBeVisible()

  await goByMenu(third, 'My groups')
  await third.getByRole('link', { name: new RegExp(GROUP) }).click()
  const line = third.getByRole('list', { name: 'Shared predictions and wagers' })
  await expect(line).toContainText(omar)
  await expect(line).toContainText(baani)
  await check(third)
})

test('a prediction that a group sees, until it is withdrawn', async ({
  page,
  address,
  openDevice,
}) => {
  test.slow() // axe needs its time in Firefox
  const omar = await signUp(page, address)
  const link = await linkOfNewGroup(page, GROUP)
  await predict(page, CLAIM, '70', 'The new engine is there')
  await expect(main(page)).toContainText('Only you see it')

  // Omar reads what the group will see, and shares it
  await openPart(page, 'Details')
  await expect(main(page)).toContainText('No group sees this.')
  await choose(page, 'Share with a group')
  await expect(title(page)).toHaveText('Share with a group')
  await expect(title(page)).toBeFocused()
  await expect(page.getByRole('radio', { name: `${GROUP}, 1 member` })).toBeChecked()
  await expect(main(page)).toContainText('All in the group see your numbers and notes for this')
  await check(page)
  await button(page, 'Share').click()
  await expect(page.getByText(`${GROUP} sees this now.`)).toBeVisible()
  await expect(title(page)).toBeFocused()
  await expect(main(page)).toContainText(`Only you and ${GROUP} see it`)

  // Another number, and one by mistake
  for (const number of ['55', '5']) {
    await button(page, 'Update my numbers').click()
    await expect(main(page)).toContainText(`${GROUP} sees your numbers and your note too.`)
    const field = page.getByRole('spinbutton', { name: 'Your probability for Yes' })
    await field.fill(number)
    await field.press('Tab')
    await button(page, 'Save').click()
    await expect(main(page)).toContainText(`${number}% Yes`)
  }

  // Baani joins later, and sees all of it
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  await signUp(other, `baani-${address}`)
  await other.goto(link)
  await button(other, 'Join the group').click()
  await expect(title(other)).toHaveText(GROUP)
  await expect(other.getByRole('tab', { name: 'Shared' })).toHaveAttribute('aria-selected', 'true')
  await other.getByRole('link', { name: new RegExp(CLAIM) }).click()
  await expect(title(other)).toHaveText(CLAIM)
  await expect(title(other)).toBeFocused()
  await expect(main(other)).toContainText(
    `${omar} shares this with ${GROUP}. You can only read it.`
  )
  await expect(main(other)).toContainText('5% Yes')
  await check(other)

  // Omar deletes the wrong one, of which a line stays
  await openPart(page, 'Log')
  await page
    .getByRole('button', { name: /^Delete the entry/ })
    .first()
    .click()
  await expect(page.getByRole('dialog')).toContainText(
    `${GROUP} still sees that there was an entry`
  )
  await confirm(page, 'Delete')
  await expect(page.getByText(/^Entry of .* deleted$/)).toBeVisible()
  await check(page)
  await other.reload()
  await expect(main(other)).toContainText('55% Yes')
  await openPart(other, 'Log')
  await expect(other.getByRole('main')).toContainText('The new engine is there')
  await expect(other.getByRole('main')).toContainText(/Entry of .* deleted/)
  await expect(other.getByRole('main')).not.toContainText(/\b5%/)
  await expect(main(other).getByRole('button')).toHaveText(['Log', 'Details', 'Predict this too'])
  const claimUrl = other.url()

  // It is there without a connection too
  await other.evaluate(() => navigator.serviceWorker.ready.then(() => null))
  await setOffline(other.context(), true)
  await other.goto(claimUrl.replace(/[?#].*/, ''))
  await expect(other.getByText(/This is from .* can be out of date/)).toBeVisible()
  await expect(main(other)).toContainText('55% Yes')
  await setOffline(other.context(), false)

  // A prediction of her own starts with nothing but the text
  await button(other, 'Predict this too').click()
  await expect(other.getByRole('textbox', { name: 'Claim' })).toHaveValue(CLAIM)
  await expect(main(other)).toContainText('Filled in with the text from a group.')
  await expect(other.getByRole('textbox', { name: 'Why do you think so? (optional)' })).toHaveValue(
    ''
  )
  await other.goto(claimUrl)
  await expect(title(other)).toHaveText(CLAIM)

  // Omar takes it back: only a line stays
  await openPart(page, 'Details')
  await button(page, `Stop sharing with ${GROUP}`).click()
  await expect(page.getByRole('dialog')).toContainText('The group sees that you have withdrawn')
  await comesIn(page)
  await check(page)
  await confirm(page, 'Stop sharing')
  await expect(page.getByText(`${GROUP} does not see this any more.`)).toBeVisible()
  await other.reload()
  await expect(title(other)).toHaveText('Page not found')
  await goByMenu(other, 'My groups')
  await other.getByRole('link', { name: new RegExp(GROUP) }).click()
  await expect(other.getByRole('list', { name: 'Withdrawn predictions' })).toContainText(
    `${omar} withdrew a prediction`
  )
  await expect(main(other)).not.toContainText(CLAIM)
  await check(other)
  await setOffline(other.context(), true)
  await other.goto(claimUrl.replace(/[?#].*/, ''))
  await expect(title(other)).toHaveText('This page could not be loaded')
  await setOffline(other.context(), false)
})
