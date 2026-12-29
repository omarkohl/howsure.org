import AxeBuilder from '@axe-core/playwright'
import { adminAddress } from './helpers/addresses'
import { readMail } from './helpers/mail'
import { askForMail, expect, goByMenu, signUp, test } from './helpers/test'

test('an admin of the site helps somebody who has lost their mailbox', async ({
  page,
  address,
  openDevice,
}, testInfo) => {
  const lost = await openDevice()
  const name = await signUp(lost, address)

  const own = adminAddress('page', testInfo.retry, testInfo.project.name)
  await signUp(page, own)
  await goByMenu(page, 'Site admin')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Site admin')
  await expect(page.getByRole('row', { name: /^In total/ })).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

  const next = `new.${address}`
  await page.getByRole('textbox', { name: 'Username', exact: true }).fill(name)
  await page.getByRole('textbox', { name: 'New email address' }).fill(next)
  await page.keyboard.press('Enter')
  await expect(page.getByText(`We sent a mail to ${own}`)).toBeVisible()
  await page.getByRole('textbox', { name: 'Code' }).fill((await readMail(own, 2)).code)
  await page.keyboard.press('Enter')
  await expect(page.getByText(`${name} logs in with ${next} now`)).toBeVisible()
  expect((await readMail(address, 2)).text).toContain('has changed the email address')

  await lost.reload()
  await expect(lost.getByRole('link', { name: 'Log in' }).first()).toBeVisible()
  await lost.goto('/login')
  await askForMail(lost, next)
  await lost.getByRole('textbox', { name: 'Code' }).fill((await readMail(next)).code)
  await lost.getByRole('main').getByRole('button', { name: 'Log in' }).click()
  await expect(lost.getByRole('heading', { level: 1 })).toHaveText(`Hello, ${name}`)
})
