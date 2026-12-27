import AxeBuilder from '@axe-core/playwright'
import type { BrowserContext, Page } from '@playwright/test'
import { readMail } from './helpers/mail'
import { askForMail, expect, goByMenu, predict, signUp, test } from './helpers/test'

const PHONE = { width: 390, height: 844 }
const lost = (page: Page) => page.getByText('No connection to the server.')

async function setOffline(context: BrowserContext, offline: boolean): Promise<void> {
  if (context.browser()!.browserType().name() !== 'firefox') return context.setOffline(offline)
  // There, Playwright opens no page offline, not even with a service worker. So only the server is away.
  if (offline) await context.route('**/api/**', route => route.abort())
  else await context.unroute('**/api/**')
}

/** Without the service worker, no page opens offline. */
const isInstalled = (page: Page) =>
  page.evaluate(() => navigator.serviceWorker.ready.then(() => null))

/** What the browser has kept of the answers, for whoever sits in front of it. */
const kept = (page: Page) =>
  page.evaluate(async () => {
    let text = ''
    for (const name of await caches.keys()) {
      const cache = await caches.open(name)
      for (const request of await cache.keys()) {
        if (!request.url.includes('/assets/')) text += await (await cache.match(request))!.text()
      }
    }
    return text
  })

const waiting = (page: Page) => page.getByRole('region', { name: 'Waiting to be sent' })

async function update(page: Page, percent: string): Promise<void> {
  await page.getByRole('button', { name: 'Update my numbers' }).click()
  await page.getByRole('spinbutton', { name: 'Your probability for Yes' }).fill(percent)
  await page.getByRole('button', { name: 'Save', exact: true }).click()
}

async function logOut(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Account', exact: true }).click()
  await page.getByRole('button', { name: 'Log out', exact: true }).click()
  await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible()
}

test.describe('Offline', () => {
  test.use({ viewport: PHONE })

  test('what was opened before can be read', async ({ page, context, address }) => {
    await signUp(page, address)
    await isInstalled(page)
    await predict(page, 'It will snow', '30')
    await page.getByRole('link', { name: 'Predictions', exact: true }).click()
    await expect(page.getByRole('link', { name: /It will snow/ })).toBeVisible()

    await setOffline(context, true)
    await page.goto('/claims') // as when the app is opened
    await expect(lost(page)).toContainText(/This is from .* and can be out of date/)
    await page.getByRole('link', { name: /It will snow/ }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'It will snow' })).toBeVisible()
    await expect(lost(page)).toContainText('What you change is sent when there is a connection.')
    await expect(page.getByRole('tabpanel')).toContainText('30% Yes')
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await page.getByRole('tab', { name: 'Chart' }).click()
    await expect(page.getByRole('img', { name: /^Probability of “Yes” over time/ })).toBeVisible()

    await goByMenu(page, 'My statistics')
    await expect(page.getByRole('alert')).toContainText('This is not on this device yet')

    await setOffline(context, false)
    // A browser that noticed the loss loads it again on its own
    await page.reload()
    await expect(page.getByText('Nothing is finished yet')).toBeVisible()
    await page.goBack()
    await page.getByRole('button', { name: 'Update my numbers' }).click()
    await expect(lost(page)).toHaveCount(0)
  })

  test('a quick prediction is saved and sent on its own', async ({ page, context, address }) => {
    await signUp(page, address)
    await isInstalled(page)
    await setOffline(context, true)
    await page.goto('/')
    await page.getByRole('button', { name: 'You', exact: true }).click()
    await page.getByRole('textbox', { name: 'What do you think will happen?' }).click()
    await page.keyboard.type('The train will be late')
    await page.keyboard.press('Enter')
    await page.keyboard.type('80')
    await page.keyboard.press('Enter')
    await expect(waiting(page)).toContainText('New prediction: Yes 80%')
    await expect(page.getByText(/is saved on this device\. It is sent when/)).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

    // The app is closed; later it is opened with a connection
    await page.close()
    await setOffline(context, false)
    const later = await context.newPage()
    await later.goto('/')
    await later.getByRole('button', { name: 'You', exact: true }).click()
    await expect(later.getByRole('heading', { name: 'Latest' })).toBeVisible()
    await expect(waiting(later)).toHaveCount(0)
    await later.getByRole('link', { name: /The train will be late/ }).click()
    await expect(later.getByRole('tabpanel')).toContainText('80% Yes')
  })

  test('a bet that was made offline says so, and that the time could be faked', async ({
    page,
    context,
    address,
  }) => {
    await page.clock.install()
    await signUp(page, address)
    await isInstalled(page)
    await page.goto('/claims?kind=wagers')
    await setOffline(context, true)
    await page.getByRole('textbox', { name: 'What do you bet on?' }).fill('The train will be late')
    await page.getByRole('textbox', { name: 'Name of the other person' }).fill('Baani')
    await page.getByRole('spinbutton', { name: 'Everyone bets at most' }).fill('5')
    await page.getByRole('button', { name: 'Start wager' }).click()
    await expect(waiting(page)).toContainText('The train will be late')
    await expect(waiting(page)).toContainText('The time at which you saved it counts')

    await page.clock.fastForward('02:00:00')
    await setOffline(context, false)
    await page.reload()
    await page.getByRole('link', { name: /The train will be late/ }).click()
    const note = page.getByRole('region', { name: 'Made without a connection' })
    await expect(note).toContainText('could be faked')
    await expect(note).toContainText('you can cancel the bet under “Rounds”')
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await page.getByRole('tab', { name: 'Rounds' }).click()
    await expect(page.getByRole('tabpanel')).toContainText(/Made .* without a connection, received/)
  })

  test('a prediction that was never opened can be updated', async ({ page, context, address }) => {
    await signUp(page, address)
    await isInstalled(page)
    await page.getByRole('button', { name: 'You', exact: true }).click()
    await page.getByRole('textbox', { name: 'What do you think will happen?' }).click()
    await page.keyboard.type('The train will be late')
    await page.keyboard.press('Enter')
    await page.keyboard.type('80')
    await page.keyboard.press('Enter')
    await expect(page.getByText(/is saved\. Only you see it/)).toBeVisible()
    await expect.poll(() => kept(page)).toContain('"entries"') // of the claim, not of a list

    await setOffline(context, true)
    await page.goto('/claims')
    await page.getByRole('link', { name: /The train will be late/ }).click()
    await update(page, '60')
    await expect(waiting(page)).toContainText('New numbers: Yes 60%')
    await expect(page.getByRole('tabpanel')).toContainText('60% Yes')
    await page.getByRole('link', { name: 'My predictions' }).click()
    await expect(page.getByRole('link', { name: /The train will be late.*Yes 60%/ })).toBeVisible()

    await setOffline(context, false)
    await page.reload()
    await expect(waiting(page)).toHaveCount(0)
    await expect(page.getByRole('link', { name: /The train will be late.*Yes 60%/ })).toBeVisible()
  })

  test('new numbers wait on the page of the claim', async ({ page, context, address }) => {
    await signUp(page, address)
    await isInstalled(page)
    await predict(page, 'It will snow', '30')
    const { pathname } = new URL(page.url())
    await setOffline(context, true)
    await page.goto(pathname)
    await update(page, '60')
    await expect(waiting(page)).toContainText('New numbers: Yes 60%')
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await setOffline(context, false)
    await page.reload()
    await expect(page.getByRole('tabpanel')).toContainText('60% Yes')
    await expect(waiting(page)).toHaveCount(0)
  })

  test('a change that does not fit to one from another device can be copied', async ({
    page,
    context,
    address,
    openDevice,
  }) => {
    await signUp(page, address)
    await isInstalled(page)
    await predict(page, 'It will snow', '30')
    const { pathname } = new URL(page.url())
    await setOffline(context, true)
    await page.goto(pathname)
    await update(page, '60')
    await expect(waiting(page)).toBeVisible()

    const laptop = await openDevice()
    await laptop.goto('/login')
    await askForMail(laptop, address)
    await laptop.getByRole('textbox', { name: 'Code' }).fill((await readMail(address, 2)).code)
    await laptop.getByRole('main').getByRole('button', { name: 'Log in' }).click()
    await laptop.getByRole('button', { name: 'You', exact: true }).click()
    await laptop.getByRole('link', { name: /It will snow/ }).click()
    await update(laptop, '10')
    await expect(laptop.getByText('Saved.', { exact: true })).toBeVisible()

    await setOffline(context, false)
    await page.reload()
    const conflict = page.getByRole('region', { name: 'Not saved' })
    await expect(conflict).toContainText('Changed on the server in the meantime')
    await expect(conflict).toContainText('New numbers: Yes 60%')
    await expect(page.getByRole('tabpanel')).toContainText('10% Yes')
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await conflict.getByRole('button', { name: 'Load the version of the server' }).click()
    await expect(conflict).toHaveCount(0)
    await update(page, '20')
    await expect(page.getByRole('tabpanel')).toContainText('20% Yes')
  })

  test('two texts from two tabs both wait', async ({ page, context, address }) => {
    await signUp(page, address)
    await isInstalled(page)
    const other = await context.newPage()
    await other.goto('/')
    const first = page.getByRole('textbox', { name: 'Claim' })
    const second = other.getByRole('textbox', { name: 'Claim' })
    await expect(other.getByRole('heading', { name: /^Hello/ })).toBeVisible()
    await setOffline(context, true)
    for (const tab of [page, other]) {
      await tab.getByRole('link', { name: 'New', exact: true }).click()
      await expect(lost(tab)).toBeVisible()
    }
    await first.fill('The train will be late')
    await second.fill('The bus will be late')
    await page.close()
    await other.close()

    const later = await context.newPage()
    await setOffline(context, false)
    await later.goto('/new')
    const claim = later.getByRole('textbox', { name: 'Claim' })
    await expect(claim).toHaveValue('')
    const unsaved = later.getByRole('region', { name: 'Not saved yet' })
    await expect(unsaved.getByRole('link')).toHaveText([
      'The bus will be late',
      'The train will be late',
    ])
    await unsaved.getByRole('link', { name: 'The train will be late' }).click()
    await expect(claim).toHaveValue('The train will be late')
    await expect(unsaved.getByRole('link')).toHaveText(['The bus will be late'])
  })

  test('the next user finds nothing of the last one', async ({ page, context, address }) => {
    await signUp(page, address)
    await isInstalled(page)
    await predict(page, 'My secret', '30')
    const { pathname } = new URL(page.url())
    expect(await kept(page)).toContain('My secret')
    await logOut(page)
    await expect.poll(() => kept(page)).not.toContain('My secret')

    await signUp(page, `second-${address}`)
    await setOffline(context, true)
    await page.goto(pathname)
    await expect(page.getByRole('heading', { name: 'This page could not be loaded' })).toBeVisible()
    await expect(page.getByText('My secret')).toHaveCount(0)
  })

  test('nothing is left after another account has logged in in another tab', async ({
    page,
    context,
    address,
  }) => {
    await signUp(page, address)
    await isInstalled(page)
    await predict(page, 'My secret', '30')
    const { pathname } = new URL(page.url())

    const tab = await context.newPage()
    await tab.goto('/')
    await logOut(tab)
    await signUp(tab, `second-${address}`)
    await predict(tab, 'Another one', '60')
    const own = new URL(tab.url()).pathname
    await expect(page.getByText('My secret')).toHaveCount(0)

    await setOffline(context, true)
    await tab.goto(own)
    await expect(tab.getByRole('heading', { name: 'Another one' })).toBeVisible()
    await tab.goto(pathname)
    await expect(tab.getByRole('heading', { name: 'This page could not be loaded' })).toBeVisible()
    expect(await kept(tab)).not.toContain('My secret')
  })

  test('nothing is left once the session was ended elsewhere', async ({
    page,
    context,
    address,
    openDevice,
  }) => {
    await signUp(page, address)
    await isInstalled(page)
    await predict(page, 'My secret', '30')
    const phone = await openDevice()
    await phone.goto('/login')
    await askForMail(phone, address)
    await phone.getByRole('textbox', { name: 'Code' }).fill((await readMail(address, 2)).code)
    await phone.getByRole('main').getByRole('button', { name: 'Log in' }).click()
    await phone.getByRole('link', { name: 'Account', exact: true }).click()
    await phone.getByRole('button', { name: 'Log out on all devices' }).click()
    await expect(phone.getByRole('link', { name: 'Log in' })).toBeVisible()

    // Until this browser asks the server, it cannot know
    expect(await kept(page)).toContain('My secret')
    await page.reload()
    await expect(page.getByText('Your session has ended.')).toBeVisible()
    await expect.poll(() => kept(page)).not.toContain('My secret')
    await setOffline(context, true)
    await page.reload()
    await expect(page.getByRole('heading', { name: 'This page could not be loaded' })).toBeVisible()
  })

  test('the service worker does not answer for the server', async ({ page, address }) => {
    await signUp(page, address)
    await isInstalled(page)
    await page.reload()
    await page.goto('/api/health')
    await expect(page.locator('body')).toContainText('{"status":"ok"}')
  })
})

test.describe('A lost answer', () => {
  // In WebKit, requests of a page with a service worker cannot be held up
  test.use({ serviceWorkers: 'block' })

  test('loses nothing and saves nothing twice', async ({ page, context, address }) => {
    await signUp(page, address)
    await context.route('**/api/claims', async route => void (await route.fetch()))
    await page.getByRole('link', { name: 'New', exact: true }).click()
    await page.getByRole('textbox', { name: 'Claim' }).fill('The train will be late')
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(waiting(page)).toContainText('The train will be late') // after 3 seconds
    await page.close()
    await context.unroute('**/api/claims')

    const later = await context.newPage()
    await later.goto('/')
    await later.getByRole('button', { name: 'You', exact: true }).click()
    await expect(later.getByRole('heading', { name: 'Latest' })).toBeVisible()
    await expect(waiting(later)).toHaveCount(0)
    await later.getByRole('link', { name: 'Predictions', exact: true }).click()
    await expect(later.getByRole('link', { name: /The train will be late/ })).toHaveCount(1)
  })
})

test('a page that is older than the server says so and loses nothing', async ({
  page,
  address,
}) => {
  await signUp(page, address)
  // Only until the page is loaded again
  await page.evaluate(() => {
    const send = window.fetch
    window.fetch = (url, init) =>
      send(url, { ...init, headers: { ...init?.headers, 'X-Api-Version': '0' } })
  })
  await page.getByRole('link', { name: 'New', exact: true }).click()
  await page.getByRole('textbox', { name: 'Claim' }).fill('It will snow')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByText('There is a new version of this app.')).toBeVisible()

  await page.getByRole('button', { name: 'Load it' }).click()
  await expect(page.getByText('There is a new version of this app.')).toHaveCount(0)
  await expect(page.getByRole('textbox', { name: 'Claim' })).toHaveValue('It will snow')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('It will snow')
})
