import { test as base, expect, type BrowserContext, type Page } from '@playwright/test'
import { problemsWith } from './openapi'
import { readMail } from './mail'

export { expect }

interface Fixtures {
  /** What analytics was sent, as the paths and titles it counts */
  analytics: { path: string; title: string }[]
  /** An address that no other test uses */
  address: string
  /** Another device of the same or another person: nothing shared with `page` */
  openDevice: () => Promise<Page>
  /** For tests that break the Content-Security-Policy on purpose */
  cspViolations: string[]
}

let clients = 0

/** Every test is a client of its own for the limits of the server. */
function clientAddress(worker: number): string {
  clients++
  return `10.${worker % 256}.${clients >> 8}.${clients % 256}`
}

/**
 * Replaces the script of GoatCounter, which counts nothing on localhost. This one sends what it is
 * given to the real address, where the test catches it.
 */
const COUNT_SCRIPT = `
  window.goatcounter.count = vars => {
    new Image().src =
      'https://e2e.goatcounter.com/count?data=' + encodeURIComponent(JSON.stringify(vars))
  }
  trackPage()
`

export const test = base.extend<Fixtures & { watched: void }>({
  // eslint-disable-next-line no-empty-pattern
  address: async ({}, provide, testInfo) => {
    const name = testInfo.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 30)
    await provide(`${name}-${testInfo.testId.slice(-8)}-${testInfo.retry}@example.org`)
  },

  // eslint-disable-next-line no-empty-pattern
  analytics: async ({}, provide) => {
    await provide([])
  },

  // eslint-disable-next-line no-empty-pattern
  cspViolations: async ({}, provide) => {
    await provide([])
  },

  /** Checks for every page of every test: the answers of the server and the policy. */
  watched: [
    async ({ context, analytics, cspViolations }, provide, testInfo) => {
      const problems: Promise<string | null>[] = []
      await watch(context, testInfo.workerIndex, analytics, cspViolations, problems)
      await provide()
      expect(cspViolations, 'violations of the Content-Security-Policy').toEqual([])
      expect((await Promise.all(problems)).filter(p => p !== null)).toEqual([])
    },
    { auto: true },
  ],

  openDevice: async ({ browser, analytics, cspViolations }, provide, testInfo) => {
    const contexts: BrowserContext[] = []
    const problems: Promise<string | null>[] = []
    await provide(async () => {
      const context = await browser.newContext()
      contexts.push(context)
      await watch(context, testInfo.workerIndex, analytics, cspViolations, problems)
      return context.newPage()
    })
    expect((await Promise.all(problems)).filter(p => p !== null)).toEqual([])
    await Promise.all(contexts.map(context => context.close()))
  },
})

async function watch(
  context: BrowserContext,
  worker: number,
  analytics: Fixtures['analytics'],
  cspViolations: string[],
  problems: Promise<string | null>[]
) {
  await context.setExtraHTTPHeaders({ 'X-Forwarded-For': clientAddress(worker) })

  await context.route(/\/count\.js$/, route =>
    route.fulfill({ contentType: 'text/javascript', body: COUNT_SCRIPT })
  )
  await context.route(/^https:\/\/e2e\.goatcounter\.com\//, async route => {
    analytics.push(JSON.parse(new URL(route.request().url()).searchParams.get('data')!))
    await route.fulfill({ status: 204 })
  })

  // Most tests are about money, which is not what a new user starts with
  await context.addInitScript(() => {
    if (!localStorage.getItem('howsure.stakes')) localStorage.setItem('howsure.stakes', 'usd')
  })

  await context.exposeFunction('reportViolation', (violation: string) => {
    cspViolations.push(violation)
  })
  await context.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', event => {
      const { reportViolation } = window as unknown as { reportViolation: (v: string) => void }
      reportViolation(`${event.violatedDirective}: ${event.blockedURI} on ${event.documentURI}`)
    })
  })

  context.on('response', response => {
    if (!new URL(response.url()).pathname.startsWith('/api/')) return
    problems.push(
      response.text().then(
        body =>
          // In WebKit, the text is empty if the page was left before the test could read it
          !body && response.status() !== 204 && response.headers()['content-length'] !== '0'
            ? null
            : problemsWith(response.request().method(), response.url(), response.status(), body),
        () => null // the same in the other browsers
      )
    )
  })
}

/** Asks for a login mail on the login page. */
export async function askForMail(page: Page, address: string): Promise<void> {
  await page.getByRole('textbox', { name: 'Email address' }).fill(address)
  await page.getByRole('button', { name: 'Send mail' }).click()
  await expect(page.getByRole('heading', { name: 'Look into your mail' })).toBeVisible()
}

/** Without digits, as tests look for numbers in the whole page */
export const newUsername = () =>
  Array.from({ length: 12 }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join(
    ''
  )

/** Creates an account and logs in, up to the start page. Returns the username. */
export async function signUp(page: Page, address: string): Promise<string> {
  const username = newUsername()
  await page.goto('/login')
  await askForMail(page, address)
  const { code } = await readMail(address)
  await page.getByRole('textbox', { name: 'Code' }).fill(code)
  await page.getByRole('main').getByRole('button', { name: 'Log in' }).click()
  await page.getByRole('textbox', { name: 'Username' }).fill(username)
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByRole('heading', { name: `Hello, ${username}` })).toBeVisible()
  return username
}

/** Fills the form of a new prediction with two outcomes and saves it. */
export async function predict(page: Page, claim: string, yes: string, note = ''): Promise<void> {
  await goByMenu(page, 'New wager')
  await page.getByRole('textbox', { name: 'Claim' }).fill(claim)
  await page.keyboard.press('Enter') // to the number
  await page.keyboard.type(yes)
  await page.getByRole('textbox', { name: 'Why do you think so? (optional)' }).fill(note)
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: claim })).toBeFocused()
}

/** The menu is behind the own face. The start page has an icon in the bar only, which the open menu covers. */
export async function goByMenu(page: Page, name: string): Promise<void> {
  if (name !== 'Home') await page.getByRole('button', { name: /^Menu/ }).click()
  const bar = page.getByRole('navigation', { name: 'Main' })
  await bar.getByRole('link', { name, exact: true }).last().click()
}

/** Opens the log or the details of a claim. A click on what is open would close it. */
export async function openPart(page: Page, name: 'Log' | 'Details'): Promise<void> {
  const part = page.getByRole('button', { name, exact: true })
  if ((await part.getAttribute('aria-expanded')) === 'false') await part.click()
  await expect(part).toHaveAttribute('aria-expanded', 'true')
}

/** Chooses something that one needs now and then, from the list "More" of a claim. */
export async function choose(page: Page, name: string): Promise<void> {
  await openMore(page)
  await page.getByRole('button', { name, exact: true }).click()
}

export async function openMore(page: Page): Promise<void> {
  const more = page.getByRole('button', { name: 'More', exact: true })
  if ((await more.getAttribute('aria-expanded')) !== 'true') await more.click()
}
