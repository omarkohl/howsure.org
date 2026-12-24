import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { readMail } from './helpers/mail'
import { expect, goByMenu, predict, signUp, test } from './helpers/test'

/**
 * The result of a wager that several people with an account have to agree to. What happens after 7 days of silence
 * is in the tests of the server: nobody can turn the clock here.
 */

const PHONE = { width: 390, height: 844 }
test.use({ viewport: PHONE })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const amount = (page: Page) => page.getByRole('spinbutton', { name: 'You bet at most' })
const card = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
const confirm = (page: Page, name: string) =>
  page.getByRole('dialog').getByRole('button', { name, exact: true }).click()

/** As the user would choose it */
const yesterday = () => {
  const date = new Date(Date.now() - 24 * 60 * 60 * 1000)
  const two = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}

/** A wager of two people, with the page open for both. The first one says 71%, the second one 23%. */
async function commonWager(page: Page, other: Page, address: string, claim: string) {
  const omar = await signUp(page, address)
  const bobsAddress = `bob-${address}`
  const bob = await signUp(other, bobsAddress)
  await predict(page, claim, '71')
  await button(page, 'Make it a wager').click()
  await button(page, '+ Invite someone').click()
  await page.getByRole('textbox', { name: 'Username' }).fill(bob)
  await amount(page).fill('10')
  await button(page, 'Send invitations').click()
  await expect(page.getByRole('region', { name: /^Waiting for/ })).toBeVisible()
  await other.goto((await readMail(bobsAddress, 2)).link)
  await other.getByRole('spinbutton', { name: 'Your probability for Yes' }).fill('23')
  await amount(other).fill('10')
  await button(other, 'Take part').click()
  await expect(other.getByText(/the wager has started/)).toBeVisible()
  await page.reload()
  return { omar, bob, bobsAddress }
}

async function propose(page: Page, start: string, outcome: string): Promise<void> {
  await button(page, start).click()
  await expect(title(page)).toHaveText(start)
  await button(page, outcome).click()
  await button(page, 'Propose').click()
  await expect(title(page)).toBeFocused()
}

test('one proposes, the other agrees after a mail, and both see the same payment', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { omar, bob, bobsAddress } = await commonWager(page, other, address, 'It snows')

  await button(page, 'Propose the result').click()
  await expect(title(page)).toHaveText('Propose the result')
  await button(page, 'Yes').click()
  const follows = card(page, 'What follows')
  await expect(follows).toContainText(`${bob} pays you 5.09 $`)
  await button(page, 'No').click()
  await expect(follows).toContainText(`You pay ${bob} 4.51 $`)
  await button(page, 'Yes').click()
  await button(page, 'Propose').click()
  await expect(card(page, 'You propose a result')).toContainText(`${bob}: no answer yet`)
  await expect(title(page)).toBeFocused()
  await expect(page.getByText('Result proposed', { exact: true })).toBeVisible()

  const mail = await readMail(bobsAddress, 3)
  expect(mail.subject).toBe('Do you agree with the result of your wager?')
  expect(mail.text).not.toContain('snow')
  await other.goto(mail.link)
  const proposal = card(other, `${omar} proposes a result`)
  await expect(proposal).toContainText(`You pay ${omar} 5.09 $`)
  await expect(proposal).toContainText(/If you do not answer, that counts as a yes after/)
  await button(other, 'Agree').click()
  await expect(other.getByRole('dialog')).toContainText(`You pay ${omar} 5.09 $`)
  await confirm(other, 'Agree')
  await expect(other.getByText('The result counts now: Yes.')).toBeVisible()
  await expect(card(other, 'Result')).toContainText(`You pay ${omar} 5.09 $`)
  await expect(title(other)).toBeFocused()

  await page.reload()
  await expect(card(page, 'Result')).toContainText(`${bob} pays you 5.09 $`)
})

test('a dispute ends with another proposal, and the confirmed result can be corrected', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  test.slow() // the page looks for news only every 20 seconds
  const { omar, bob } = await commonWager(page, other, address, 'The bridge opens in May')
  await propose(page, 'Propose the result', 'Yes')

  await other.reload()
  await button(other, 'I do not agree').click()
  await confirm(other, 'I do not agree')
  await expect(other.getByText('Result disputed')).toBeVisible()

  // The page of Omar notices it by itself
  await expect(page.getByText(`${bob} does not agree.`)).toBeVisible({ timeout: 25_000 })
  await propose(other, 'Propose something else', 'No')

  // Omar has the old state in front of him, and cannot replace what he has not seen
  await button(page, 'Propose something else').click()
  await button(page, 'No valid result').click()
  await button(page, 'Propose').click()
  await expect(card(page, `${bob} proposes a result`)).toContainText('No')
  await expect(page.getByText(/What you have chosen in the form is not sent/)).toBeVisible()
  await button(page, 'Agree').click()
  await confirm(page, 'Agree')
  await expect(card(page, 'Result')).toContainText(`You pay ${bob} 4.51 $`)

  // It was the other way round
  await propose(page, 'Correct the result', 'Yes')
  await expect(card(page, 'You propose another result')).toContainText('Silence does not count')
  await expect(card(page, 'Result')).toContainText(`You pay ${bob} 4.51 $`)
  await other.reload()
  await expect(card(other, 'Result')).toContainText(`${omar} pays you 4.51 $`)
  await button(other, 'Agree').click()
  await confirm(other, 'Agree')
  await expect(card(other, 'Result')).toContainText(`You pay ${omar} 5.09 $`)
  await page.reload()
  await expect(card(page, 'Result')).toContainText(`${bob} pays you 5.09 $`)
})

test('a bet that started after the result was known does not count', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { omar } = await commonWager(page, other, address, 'It rained')
  await button(page, 'Propose the result').click()
  await button(page, 'Yes').click()
  await button(page, 'Another day').click()
  await page.getByLabel('Known since').fill(yesterday())
  await expect(card(page, 'What follows')).toContainText('So it would not count.')
  await expect(button(page, 'Count it all the same')).toBeVisible()
  await button(page, 'Propose').click()

  await other.reload()
  const proposal = card(other, `${omar} proposes a result`)
  await expect(proposal).toContainText('Nobody has to pay.')
  await expect(proposal).toContainText('So it would not count.')
  await expect(proposal).toContainText('If you do not answer, that counts as a yes after')
  await button(other, 'Agree').click()
  await confirm(other, 'Agree')
  await expect(card(other, 'Result')).toContainText('Nobody has to pay.')
  await expect(other.getByText(/each does not count: it started on/)).toBeVisible()
})

test('somebody cannot agree to a proposal that has been replaced under their eyes', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { omar } = await commonWager(page, other, address, 'The bridge opens in May')
  await propose(page, 'Propose the result', 'No')
  await other.reload()
  await button(other, 'Agree').click()
  await expect(other.getByRole('dialog')).toContainText('Agree to “No”?')
  await button(page, 'Withdraw the proposal').click()
  await confirm(page, 'Withdraw')
  await expect(page.getByText('The proposal is withdrawn.')).toBeVisible()
  await propose(page, 'Propose the result', 'Yes')
  await confirm(other, 'Agree')
  await expect(other.getByRole('alert')).toContainText('This is how it is now: decide again.')
  await expect(card(other, `${omar} proposes a result`)).toContainText(`You pay ${omar} 5.09 $`)
  await expect(card(other, 'Result')).toHaveCount(0)
})

test('without a connection nobody can vote, and nothing is sent later', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { omar } = await commonWager(page, other, address, 'It snows')
  await propose(page, 'Propose the result', 'Yes')
  await other.reload()
  await button(other, 'Agree').click()
  await other.context().setOffline(true)
  await confirm(other, 'Agree')
  await expect(other.getByRole('alert')).toContainText('cannot be reached')
  await other.context().setOffline(false)
  await other.reload()
  await expect(card(other, `${omar} proposes a result`)).toContainText('You: no answer yet')
})

const region = (page: Page, name: string) => page.getByRole('region', { name })

test('the start page and the list say what waits for whom', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { bob } = await commonWager(page, other, address, 'It snows')
  await propose(page, 'Propose the result', 'Yes')
  await goByMenu(page, 'Home')
  await expect(region(page, 'Waiting for others to agree').getByRole('link')).toContainText(
    'It snows'
  )

  await other.goto('/')
  await expect(region(other, 'Do you agree?')).toContainText('Your answer is missing')
  await goByMenu(other, 'My wagers')
  await expect(other.getByRole('link', { name: /It snows/ })).toContainText(
    'Your answer is missing'
  )
  await goByMenu(other, 'Home')
  await region(other, 'Do you agree?').getByRole('link').click()
  await button(other, 'I do not agree').click()
  await confirm(other, 'I do not agree')
  await expect(other.getByText('You do not agree.')).toBeVisible()
  await goByMenu(other, 'Home')
  await expect(region(other, 'Disputed results').getByRole('link')).toContainText('It snows')
  await expect(region(other, 'Do you agree?')).toHaveCount(0)

  await page.reload()
  await region(page, 'Disputed results').getByRole('link').click()
  await expect(card(page, 'You propose a result')).toContainText(`${bob}: does not agree`)
  await goByMenu(page, 'My wagers')
  await expect(page.getByRole('link', { name: /It snows/ })).toContainText('Result disputed')
})

test('the link in a mail turns the mails about results off, and only these', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  const { bobsAddress } = await commonWager(page, other, address, 'It snows')
  await propose(page, 'Propose the result', 'Yes')
  const { text } = await readMail(bobsAddress, 3)

  // Read on a device where nobody is logged in
  const third = await openDevice()
  await third.setViewportSize(PHONE)
  await third.goto(/\S+\/results#\S+/.exec(text)![0])
  await expect(title(third)).toHaveText('Turn off mails about proposed results?')
  await button(third, 'Turn off').click()
  await expect(title(third)).toHaveText('Mails about proposed results are off')

  await goByMenu(other, 'Account')
  const setting = other.getByRole('checkbox', { name: /proposes the result/ })
  await expect(setting).not.toBeChecked()
  await expect(other.getByRole('checkbox', { name: /invites me/ })).toBeChecked()
  await setting.check()
  await expect(other.getByText('You get a mail when somebody proposes a result.')).toBeVisible()
})

test.describe('The address', () => {
  // In WebKit, the requests of a page with a service worker cannot be seen
  test.use({ serviceWorkers: 'block' })

  test('analytics never get the link that turns the mails off', async ({ page, analytics }) => {
    await page.goto('/results#NOT-A-TOKEN')
    await button(page, 'Turn off').click()
    await expect(page.getByRole('alert')).toHaveText('This link does not work any more.')
    await expect.poll(() => analytics).toEqual([{ path: '/results', title: '/results' }])
  })
})

test.describe('Accessibility', () => {
  // axe adds styles of its own, which the policy blocks
  test.use({ bypassCSP: true })

  test('an agreed result works for everybody on a phone', async ({ page, address, openDevice }) => {
    test.slow() // axe needs its time in Firefox
    const check = async (page: Page) => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width).toBeLessThanOrEqual(PHONE.width)
    }
    const other = await openDevice()
    await other.setViewportSize(PHONE)
    const { omar } = await commonWager(page, other, address, 'Donaudampfschiff'.repeat(9))
    await button(page, 'Propose the result').click()
    await button(page, 'Yes').click()
    await button(page, 'Another day').click()
    await page.getByLabel('Known since').fill(yesterday())
    await button(page, 'Count it all the same').click()
    await check(page)
    await button(page, 'Propose').click()
    await expect(card(page, 'You propose a result')).toBeVisible()
    await check(page)

    await other.goto('/')
    await expect(region(other, 'Do you agree?')).toBeVisible()
    await check(other)
    await region(other, 'Do you agree?').getByRole('link').click()
    await expect(card(other, `${omar} proposes a result`)).toBeVisible()
    await check(other)
    await button(other, 'Agree').click()
    await expect(other.getByRole('dialog').getByRole('button', { name: 'Cancel' })).toBeVisible()
    await check(other)
    await other.keyboard.press('Escape')
    await button(other, 'I do not agree').click()
    await confirm(other, 'I do not agree')
    await expect(other.getByText('Result disputed')).toBeVisible()
    await check(other)
    await goByMenu(other, 'My wagers')
    await expect(other.getByText('Result disputed')).toBeVisible()
    await check(other)
    await other.goBack()
    await button(other, 'I agree now').click()
    await confirm(other, 'Agree')
    await expect(card(other, 'Result')).toBeVisible()
    await check(other)
    await propose(other, 'Correct the result', 'No')
    await expect(card(other, 'You propose another result')).toBeVisible()
    await check(other)
    await other.goto('/results#NOT-A-TOKEN')
    await expect(button(other, 'Turn off')).toBeVisible()
    await check(other)
  })
})
