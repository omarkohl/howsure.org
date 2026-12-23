import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { readMail } from './helpers/mail'
import { askForMail, expect, signUp, test } from './helpers/test'

const PHONE = { width: 390, height: 844 }

/** Nobody is there to bet with. */
async function skipTheOthers(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Does somebody disagree?' })).toBeFocused()
  await page.getByRole('button', { name: 'Not now' }).click()
}

/** Fills the form of a new prediction with two outcomes and saves it. */
async function predict(page: Page, claim: string, yes: string, note = ''): Promise<void> {
  await page.getByRole('link', { name: 'New', exact: true }).click()
  await page.getByRole('textbox', { name: 'Claim' }).fill(claim)
  await page.keyboard.press('Enter') // to the number
  await page.keyboard.type(yes)
  await page.getByRole('textbox', { name: 'Why? (optional)' }).fill(note)
  await page.getByRole('button', { name: 'Save' }).click()
  await skipTheOthers(page)
  await expect(page.getByRole('heading', { level: 1, name: claim })).toBeFocused()
}

const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' })
const tab = (page: Page, name: string) => page.getByRole('tab', { name })

test.describe('Predictions', () => {
  test('from the first number to the last one', async ({ page, address }) => {
    await signUp(page, address)
    await predict(page, 'It will snow in Berlin on New Year’s Eve', '30', 'It rarely does')
    await expect(page.getByText('Only you see it · Saved in your account')).toBeVisible()
    await expect(page.getByRole('tabpanel')).toContainText('30% Yes')
    await expect(page.getByRole('tabpanel')).toContainText('It rarely does')

    // A new number, with the slider
    await page.getByRole('button', { name: 'Update my numbers' }).click()
    const slider = page.getByRole('slider', { name: 'Your probability for Yes' })
    await expect(slider).toHaveValue('30')
    await slider.focus()
    await page.keyboard.press('ArrowRight')
    await page
      .getByRole('textbox', { name: 'What has changed? (optional)' })
      .fill('A cold front is coming')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByText('Saved.', { exact: true })).toBeVisible()
    await expect(page.getByRole('tabpanel')).toContainText('31% Yes')

    // The log has both, and loses the first one
    await tab(page, 'Log').click()
    const entries = page.getByRole('tabpanel').getByRole('listitem')
    await expect(entries).toHaveText([/Yes 31%.*A cold front/s, /Yes 30%.*It rarely does/s])
    await entries
      .last()
      .getByRole('button', { name: /^Delete the entry/ })
      .click()
    await page
      .getByRole('dialog', { name: 'Delete this entry?' })
      .getByRole('button', { name: 'Delete' })
      .click()
    await expect(entries).toHaveText([/Yes 31%/])
    await expect(page.getByRole('button', { name: /^Delete the entry/ })).toHaveCount(0)

    // The chart has the same number
    await tab(page, 'Chart').click()
    await expect(page.getByRole('img', { name: /^Probability of “Yes” over time/ })).toBeVisible()
    await page.getByText('The numbers as a table').click()
    await expect(page.getByRole('table').getByRole('cell')).toHaveText([/\d{4}/, '31%'])

    // Another text and a date
    await tab(page, 'Details').click()
    await page.getByRole('button', { name: 'Edit' }).click()
    await page.getByRole('textbox', { name: 'Claim' }).fill('It will snow in Berlin')
    await page.getByLabel('When do you expect the result? (optional)').fill('2027-12-31')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('It will snow in Berlin')
    await expect(page.getByText('31 Dec 2027')).toBeVisible()

    // The list, and the end
    await nav(page).getByRole('link', { name: 'Predictions' }).click()
    const item = page.getByRole('main').getByRole('link', { name: /It will snow in Berlin/ })
    await expect(item).toContainText('Yes 31%')
    await item.click()
    await tab(page, 'Details').click()
    await page.getByRole('button', { name: 'Delete prediction' }).click()
    await page
      .getByRole('dialog', { name: 'Delete this prediction?' })
      .getByRole('button', { name: 'Delete' })
      .click()
    await expect(page.getByText('You have no open predictions.')).toBeVisible()
  })

  test('with three outcomes', async ({ page, address }) => {
    await signUp(page, address)
    await nav(page).getByRole('link', { name: 'New' }).click()
    await page.getByRole('textbox', { name: 'Claim' }).fill('Weather on New Year’s Eve')
    await page.getByText('Other outcomes, details, expected date').click()
    await page.getByRole('button', { name: 'Add Outcome' }).click()
    const labels = page.getByPlaceholder('Outcome label')
    await labels.nth(0).fill('Sun')
    await labels.nth(1).fill('Rain')
    await labels.nth(2).fill('Snow')
    const number = (outcome: string) =>
      page.getByRole('spinbutton', { name: `Your probability for ${outcome}` })
    await number('Sun').fill('50')
    await expect(number('Rain')).toHaveValue('25')
    await number('Rain').fill('30')
    await number('Snow').fill('30')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('alert')).toHaveText('The numbers must add up to 100%.')
    await number('Snow').fill('20')
    await page.getByRole('button', { name: 'Save' }).click()
    await skipTheOthers(page)

    const panel = page.getByRole('tabpanel')
    await expect(panel.getByRole('listitem').getByRole('listitem')).toHaveText([
      'Sun50%',
      'Rain30%',
      'Snow20%',
    ])

    // The chart shows one of them
    await tab(page, 'Chart').click()
    await page.getByRole('button', { name: 'Snow' }).click()
    await page.getByText('The numbers as a table').click()
    const table = page.getByRole('table', { name: 'Probability of “Snow”' })
    await expect(table.getByRole('cell').last()).toHaveText('20%')

    // Without rain, the numbers are asked for again
    await tab(page, 'Details').click()
    await page.getByRole('button', { name: 'Edit' }).click()
    await page.getByRole('button', { name: 'Remove Rain' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
    await number('Sun').fill('66.67')
    await page.getByRole('button', { name: 'Save' }).click()
    await tab(page, 'Log').click()
    await expect(panel.getByRole('listitem')).toHaveText([/Sun 66\.67%/])
  })

  test('a long outcome fits on a phone', async ({ page, address }) => {
    await page.setViewportSize(PHONE)
    await signUp(page, address)
    await nav(page).getByRole('link', { name: 'New' }).click()
    await page.getByRole('textbox', { name: 'Claim' }).fill('Who wins?')
    await page.getByText('Other outcomes, details, expected date').click()
    const long = 'Donaudampfschifffahrtsgesellschaftskapitänsmützenhersteller'
    await page.getByPlaceholder('Outcome label').first().fill(long)
    await page.getByRole('button', { name: 'Save' }).click()
    await skipTheOthers(page)
    await page.getByRole('button', { name: 'Update my numbers' }).click()
    await page.getByRole('button', { name: 'Save' }).click()
    await tab(page, 'Log').click()
    await page
      .getByRole('button', { name: /^Delete the entry/ })
      .first()
      .click()
    const dialog = page.getByRole('dialog', { name: 'Delete this entry?' })
    await expect(dialog.getByText(long)).toBeInViewport({ ratio: 1 })
    await expect(dialog.getByRole('button', { name: 'Delete' })).toBeInViewport({ ratio: 1 })
    await dialog.getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByText('The entry is deleted.')).toBeVisible()
  })

  test('another account in the same browser gets nothing of the first one', async ({
    page,
    context,
    address,
    openDevice,
  }) => {
    const first = await signUp(page, address)
    await predict(page, 'Our secret', '80')
    const claims = await context.newPage()
    await claims.goto(page.url())
    await expect(claims.getByRole('heading', { name: 'Our secret' })).toBeVisible()
    await nav(page).getByRole('link', { name: 'New' }).click()
    await page.getByRole('textbox', { name: 'Claim' }).fill('Another secret')

    // Somebody else opens the link from their mail in a third tab
    const other = `other-${address}`
    const elsewhere = await openDevice()
    const second = await signUp(elsewhere, other)
    await elsewhere.goto('/account')
    await elsewhere.getByRole('button', { name: 'Log out', exact: true }).click()
    await nav(elsewhere).getByRole('link', { name: 'Log in' }).click()
    await askForMail(elsewhere, other)
    const { link } = await readMail(other, 2)
    const third = await context.newPage()
    await third.goto(link)
    await expect(third.getByText(`You are logged in as ${first} now.`)).toBeVisible()
    await third.getByRole('button', { name: `Log in as ${other}` }).click()
    await expect(third.getByRole('heading', { name: `Hello, ${second}` })).toBeVisible()

    const notice = `This browser is logged in as ${second} now, no longer as ${first}.`
    await expect(page.getByRole('alert')).toContainText(notice)
    await expect(page.getByRole('textbox', { name: 'Claim' })).toHaveValue('')
    await expect(claims.getByRole('alert')).toContainText(notice)
    await expect(claims.getByRole('heading', { level: 1 })).toHaveText('Page not found')
    await expect(claims).toHaveTitle(/^Page not found/)

    await page.getByRole('button', { name: 'OK' }).click()
    await predict(page, 'My own', '60')
    await nav(page).getByRole('link', { name: 'Predictions' }).click()
    await expect(page.getByRole('main').getByRole('listitem')).toHaveText([/^My own/])
  })

  test('after "Log out on all devices", the others do not show what was typed', async ({
    page,
    address,
    openDevice,
  }) => {
    await signUp(page, address)
    await nav(page).getByRole('link', { name: 'New' }).click()
    const claim = page.getByRole('textbox', { name: 'Claim' })
    await claim.fill('Our secret')
    await page.reload()
    await expect(claim).toHaveValue('Our secret')

    const logIn = async (device: Page, mails: number) => {
      await askForMail(device, address)
      await device
        .getByRole('textbox', { name: 'Code' })
        .fill((await readMail(address, mails)).code)
      await device.getByRole('main').getByRole('button', { name: 'Log in' }).click()
    }
    const phone = await openDevice()
    await phone.goto('/login')
    await logIn(phone, 2)
    await phone.getByRole('link', { name: 'Account' }).click()
    await phone.getByRole('button', { name: 'Log out on all devices' }).click()
    await expect(phone.getByRole('link', { name: 'Log in' })).toBeVisible()

    await expect(claim).toHaveValue('Our secret') // the user may still be typing
    await page.reload()
    await expect(page.getByText('Log in again to see this page.')).toBeVisible()
    await expect(page.getByRole('textbox')).toHaveCount(0)
    await page.getByRole('link', { name: 'Log in again' }).click()
    await logIn(page, 3)
    await expect(claim).toHaveValue('Our secret')
  })

  test('nobody else can see it', async ({ page, address, openDevice }) => {
    await signUp(page, address)
    await predict(page, 'Our secret', '80')
    const url = page.url()

    const other = await openDevice()
    await other.goto(url)
    await expect(other.getByText('You are not logged in.')).toBeVisible()
    await signUp(other, `other-${address}`)
    await other.goto(url)
    await expect(other.getByRole('heading', { level: 1 })).toHaveText('Page not found')
    const text = await other.getByRole('main').innerText()
    await other.goto('/claims/DOESNOTEXIST')
    await expect(other.getByRole('heading', { level: 1 })).toHaveText('Page not found')
    expect(await other.getByRole('main').innerText()).toBe(text)
  })

  test('going back keeps the tab, closes a form, and skips the empty form', async ({
    page,
    address,
  }) => {
    await signUp(page, address)
    await nav(page).getByRole('link', { name: 'Predictions' }).click()
    await predict(page, 'It will rain', '60')
    await tab(page, 'Now').focus()
    await page.keyboard.press('ArrowRight')
    await expect(tab(page, 'Log')).toBeFocused()

    await page.getByRole('button', { name: 'Update my numbers' }).click()
    await expect(page.getByRole('heading', { name: 'Update my numbers' })).toBeFocused()
    await page.goBack()
    await expect(tab(page, 'Log')).toHaveAttribute('aria-selected', 'true')

    await page.getByRole('link', { name: 'Home' }).click()
    await expect(page.getByRole('heading', { name: /^Hello/ })).toBeVisible()
    await page.goBack()
    await expect(tab(page, 'Log')).toHaveAttribute('aria-selected', 'true')
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Predictions')
  })

  test('after the login, the page that asked for it opens', async ({
    page,
    address,
    openDevice,
  }) => {
    await signUp(page, address)
    await predict(page, 'It will rain', '60')
    const phone = await openDevice()
    await phone.goto(page.url())
    await phone.getByRole('main').getByRole('link', { name: 'Log in' }).click()
    await phone.getByRole('textbox', { name: 'Email address' }).fill(address)
    await phone.getByRole('button', { name: 'Send mail' }).click()
    const { code } = await readMail(address, 2)
    await phone.getByRole('textbox', { name: 'Code' }).fill(code)
    await phone.getByRole('main').getByRole('button', { name: 'Log in' }).click()
    await expect(phone.getByRole('heading', { level: 1 })).toHaveText('It will rain')
  })
})

test.describe('Results', () => {
  /** Numbers count for the seconds until the result, so there must be some. */
  const aMoment = (page: Page) => page.waitForTimeout(1100)

  test('set, change and remove the result', async ({ page, address }) => {
    await signUp(page, address)
    await predict(page, 'It will rain', '70')
    await aMoment(page)
    await page.getByRole('button', { name: 'Set result' }).click()
    await page.getByRole('button', { name: 'Yes', exact: true }).click()
    await expect(page.getByText('Finished: Yes')).toBeVisible()
    const card = page.getByRole('region', { name: 'Result' })
    await expect(card).toContainText('Your score: 0.18. Better than a blind guess')

    await page.getByRole('button', { name: 'Change result' }).click()
    await page.getByRole('button', { name: 'No', exact: true }).click()
    await expect(card).toContainText('Your score: 0.98. Worse than a blind guess')
    await nav(page).getByRole('link', { name: 'Predictions' }).click()
    await expect(page.getByText('You have no open predictions.')).toBeVisible()
    await page.getByRole('button', { name: 'Finished' }).click()
    await page.getByRole('link', { name: /It will rain.*Result: No/ }).click()

    // The claim was made after yesterday
    await page.getByRole('button', { name: 'Change result' }).click()
    const yesterday = await page.evaluate(() => {
      const date = new Date()
      date.setDate(date.getDate() - 1)
      return date.toLocaleDateString('sv-SE')
    })
    await page.getByLabel('Known since').fill(yesterday)
    await page.getByRole('button', { name: 'Yes', exact: true }).click()
    await expect(card).toContainText('the result was known before your first number')
    await tab(page, 'Chart').click()
    await expect(page.getByText('The result was known before the first number.')).toBeVisible()

    await page.getByRole('button', { name: 'Change result' }).click()
    await page.getByRole('button', { name: 'Remove the result' }).click()
    await expect(page.getByText('Open prediction')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Update my numbers' })).toBeVisible()
  })

  for (const timezoneId of ['Pacific/Kiritimati', 'Pacific/Pago_Pago']) {
    test.describe(timezoneId, () => {
      test.use({ timezoneId })

      test('today and yesterday are those of the user', async ({ page, address }) => {
        await signUp(page, address)
        await predict(page, 'It will rain', '70')
        await page.getByRole('button', { name: 'Set result' }).click()
        await page.getByRole('button', { name: 'Yes', exact: true }).click()
        const day = (ago: number) =>
          page.evaluate(ago => {
            const date = new Date()
            date.setDate(date.getDate() - ago)
            return date.toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
          }, ago)
        await expect(page.getByText(`Known since ${await day(0)}`)).toBeVisible()
        await page.getByRole('button', { name: 'Change result' }).click()
        const field = page.getByLabel('Known since')
        const today = await field.inputValue()
        const yesterday = new Date(Date.parse(today) - 86_400_000).toISOString().slice(0, 10)
        await field.fill(yesterday)
        await page.getByRole('button', { name: 'Yes', exact: true }).click()
        await expect(page.getByText(`Known since ${await day(1)}`)).toBeVisible()
      })
    })
  }

  test('the statistics appear with ten results', async ({ page, address }) => {
    await signUp(page, address)
    // Nine at once, as a person would do over months
    const ids: [string, number][] = []
    for (let i = 0; i < 9; i++) {
      const response = await page.request.post('/api/claims', {
        data: { text: `Rain ${i}`, outcomes: ['Yes', 'No'], probabilities: [7000, 3000] },
      })
      const claim = await response.json()
      ids.push([claim.id, claim.outcomes[i < 6 ? 0 : 1].id])
    }
    await aMoment(page)
    const knownOn = await page.evaluate(() => new Date().toLocaleDateString('sv-SE'))
    for (const [id, outcome] of ids) {
      await page.request.put(`/api/claims/${id}/result`, { data: { outcome, knownOn } })
    }
    await page.getByRole('link', { name: 'Statistics' }).click()
    await expect(page.getByText('9 of 10 finished predictions.')).toBeVisible()

    await predict(page, 'It will rain', '70')
    await aMoment(page)
    await page.getByRole('button', { name: 'Set result' }).click()
    await page.getByRole('button', { name: 'Yes', exact: true }).click()
    await page
      .getByRole('region', { name: 'Result' })
      .getByRole('link', { name: 'Statistics' })
      .click()
    // Seven times 0.18 and three times 0.98
    await expect(page.getByText('0.42')).toBeVisible()
    await expect(page.getByRole('img', { name: /^What you said against/ })).toBeVisible()
    await expect(page.getByRole('table').getByRole('row').last()).toHaveText('70–80%70%70%10')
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

  test('the forms work for everybody on a phone', async ({ page, address }) => {
    await signUp(page, address)
    await nav(page).getByRole('link', { name: 'New' }).click()
    await page.getByRole('textbox', { name: 'Claim' }).fill(`The ${LONG} is found`)
    await page.getByText('Other outcomes, details, expected date').click()
    await page.getByPlaceholder('Outcome label').first().fill(LONG)
    await check(page)
    await page.getByRole('button', { name: 'Add Outcome' }).click()
    await page.getByPlaceholder('Outcome label').nth(2).fill('Perhaps')
    await check(page)
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('heading', { name: 'Does somebody disagree?' })).toBeVisible()
    await check(page)
    await skipTheOthers(page)
    await tab(page, 'Chart').click()
    await page.getByText('The numbers as a table').click()
    await check(page)
    await tab(page, 'Details').click()
    await page.getByRole('button', { name: 'Edit' }).click()
    await check(page)
    await page.getByRole('button', { name: 'Cancel' }).click()
    await page.getByRole('button', { name: 'Update my numbers' }).click()
    await check(page)
  })

  test('the pages of the claims work for everybody on a phone', async ({ page, address }) => {
    test.slow() // axe needs its time in Firefox
    await signUp(page, address)
    await check(page)
    await nav(page).getByRole('link', { name: 'Wagers' }).click()
    await expect(page.getByText('You have no open wagers.')).toBeVisible()
    await check(page)
    await predict(page, `The ${LONG} is found`, '20', LONG)
    await page.getByRole('button', { name: 'Update my numbers' }).click()
    await page.getByRole('button', { name: 'Save' }).click()
    for (const name of ['Now', 'Details', 'Log']) {
      await tab(page, name).click()
      await check(page)
    }
    await page.getByRole('button', { name: 'Set result' }).click()
    await page.getByRole('button', { name: 'Another day' }).click()
    await check(page)
    await page.getByRole('button', { name: 'Cancel' }).click()
    await page
      .getByRole('button', { name: /^Delete the entry/ })
      .first()
      .click()
    await expect(page.getByRole('heading', { name: 'Delete this entry?' })).toBeVisible()
    await check(page)
    await page.getByRole('button', { name: 'Cancel' }).click()
    await nav(page).getByRole('link', { name: 'Predictions' }).click()
    await expect(page.getByRole('main').getByRole('link')).toHaveCount(1)
    await check(page)
    await page.goto('/claims/UNKNOWN')
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
    await check(page)
  })
})
