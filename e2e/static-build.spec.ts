import { expect, test } from '@playwright/test'

/** The build without accounts, for a server that only holds files. */
test('has no login and asks no server', async ({ page, baseURL }) => {
  const requested = new Set<string>()
  page.on('request', request => {
    const { pathname, origin } = new URL(request.url())
    if (origin === baseURL) requested.add(pathname)
  })

  for (const path of ['/', '/wager', '/elicit']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText(/log in/i)).toHaveCount(0)
  }
  for (const path of ['/login', '/account', '/claims/abc']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  }

  const paths = [...requested]
  expect(paths.filter(path => path.startsWith('/api'))).toEqual([])
  let code = ''
  for (const path of paths.filter(path => path.endsWith('.js'))) {
    code += await (await page.request.get(path)).text()
  }
  expect(code).toContain('Wager Calculator')
  for (const text of [
    '/api',
    'Log in',
    'howsure.account',
    'my account',
    'Not saved',
    'howsure.runs',
    'save it',
    'howsure.answers',
    'howsure.unsaved',
    'X-Api-Version',
    'No connection',
    'Reminders are off',
    'Do you know the result',
    'Accounts and privacy',
    'in an account',
  ]) {
    expect(code.includes(text), `"${text}" in the scripts`).toBe(false)
  }
})
