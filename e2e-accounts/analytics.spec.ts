import { readMail } from './helpers/mail'
import { askForMail, expect, test } from './helpers/test'

// Behind a service worker, WebKit hides the requests from the test
test.use({ serviceWorkers: 'block' })

test('analytics never get the login link or an id', async ({ page, address, analytics }) => {
  await page.goto('/login')
  await askForMail(page, address)
  await page.goto('/claims/k3jxsecretid')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.goto((await readMail(address)).link)
  await expect(page.getByText('You opened the link from your mail.')).toBeVisible()
  await expect
    .poll(() => analytics)
    .toEqual([
      { path: '/login', title: '/login' },
      { path: '/claims', title: '/claims' },
      { path: '/login', title: '/login' },
    ])
})
