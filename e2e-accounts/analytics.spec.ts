import { readMail } from './helpers/mail'
import { askForMail, expect, signUp, test, goByMenu } from './helpers/test'

// Behind a service worker, WebKit hides the requests from the test
test.use({ serviceWorkers: 'block' })

test('analytics never get the login link or an id', async ({ page, address, analytics }) => {
  await page.goto('/login')
  await askForMail(page, address)
  await page.goto('/claims/k3jxsecretid')
  await expect(page.getByText('You are not logged in.')).toBeVisible()
  await page.goto((await readMail(address)).link)
  await expect(page.getByText('You opened the link from your mail.')).toBeVisible()
  await page.goto('/groups/SECRETID')
  await expect(page.getByText('You are not logged in.')).toBeVisible()
  await page.goto('/groups/join#SECRETTOKEN')
  await expect(page.getByRole('heading', { name: /does not work any more/ })).toBeVisible()
  await expect
    .poll(() => analytics)
    .toEqual([
      { path: '/login', title: '/login' },
      { path: '/claims', title: '/claims' },
      { path: '/login', title: '/login' },
      { path: '/groups', title: '/groups' },
      { path: '/groups/join', title: '/groups/join' },
    ])
})

test('analytics never get a claim', async ({ page, address, analytics }) => {
  await signUp(page, address)
  await goByMenu(page, 'New bet')
  await page.getByRole('textbox', { name: 'Claim' }).fill('Our secret')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page).toHaveTitle(/^Our secret/)
  await page.getByRole('tab', { name: 'Log' }).click()
  await goByMenu(page, 'Wagers and predictions')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wagers and predictions')
  await expect
    .poll(() => analytics.map(({ path, title }) => [path, title]))
    .toEqual(['/login', '/', '/new', '/claims'].map(path => [path, path]))
})
