import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { choose, expect, openPart, predict, signUp, test } from './helpers/test'
import { answer } from './helpers/vote'
import { commonWager } from './helpers/wager'

/** A link with which people without an account can read a prediction or wager. */

const PHONE = { width: 390, height: 844 }
test.use({ viewport: PHONE })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const main = (page: Page) => page.getByRole('main')
const confirm = (page: Page, name: string) =>
  page.getByRole('dialog').getByRole('button', { name, exact: true }).click()

/** What the button copies. Not all browsers let a test read the clipboard. */
async function catchCopies(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const keep = (text: string) => {
      ;(window as unknown as { copied: string }).copied = text
    }
    navigator.clipboard.writeText = text => Promise.resolve(keep(text))
    navigator.clipboard.write = async ([item]) =>
      keep(await (await item.getType('text/plain')).text())
  })
}
const copied = (page: Page) => page.evaluate(() => (window as unknown as { copied: string }).copied)
async function copyLink(page: Page): Promise<string> {
  await openPart(page, 'Details')
  await button(page, 'Copy public link').click()
  await expect(page.getByText('Copied.', { exact: true })).toBeVisible()
  return copied(page)
}

test('the family follows a prediction with a link', async ({ page, address, openDevice }) => {
  await catchCopies(page)
  const username = await signUp(page, address)
  await predict(page, 'It snows', '71', 'My knee hurts')
  await openPart(page, 'Details')
  await choose(page, 'Make a public link')
  await expect(title(page)).toHaveText('Make a public link')
  await button(page, 'Make the link').click()
  await expect(page.getByText(/There is a public link now/)).toBeVisible()
  await expect(page.getByText('The public link is copied.')).toBeVisible()
  const link = await copied(page)
  expect(await copyLink(page)).toBe(link)

  // The start page and the form for the text remind of it
  await choose(page, 'Edit')
  await expect(main(page)).toContainText('Anybody with the public link sees the text')
  await button(page, 'Cancel').click()
  await page.goto('/')
  await expect(page.getByRole('link', { name: /It snows/ })).toContainText(
    'Anybody with the link sees it'
  )
  await page.goBack()
  await expect(title(page)).toHaveText('It snows')

  const family = await openDevice()
  await family.setViewportSize(PHONE)
  const loaded = await family.goto(link)
  expect(loaded!.headers()['x-robots-tag']).toBe('noindex')
  // What a chat shows of the link
  const preview = await loaded!.text()
  expect(preview).toContain('og:title" content="It snows"')
  expect(preview).toMatch(/og:description"\s+content="Prediction · Person 1: Yes 71% · Open"/)
  expect(preview).toContain(`og:url" content="${link}"`)
  const picture = new URL(/og:image" content="([^"]*)"/.exec(preview)![1]).pathname
  expect(picture).toBe('/og-public.png')
  const answer = await family.request.get(new URL(picture, link).href)
  expect(answer.headers()['content-type']).toBe('image/png')
  await expect(title(family)).toHaveText('It snows')
  await expect(main(family)).toContainText('71%')
  await expect(main(family)).not.toContainText(username)
  await expect(family.locator('body')).not.toContainText('My knee hurts')
  expect((await new AxeBuilder({ page: family }).analyze()).violations).toEqual([])

  // It is always up to date
  await button(page, 'Resolve').click()
  await button(page, 'Yes').click()
  await expect(page.getByRole('region', { name: 'Result' })).toBeVisible()
  await family.reload()
  await expect(main(family)).toContainText('prediction: Yes')

  await openPart(page, 'Details')
  await button(page, 'End the link').click()
  await confirm(page, 'End it')
  await expect(page.getByText('The public link does not work any more.')).toBeVisible()
  await family.reload()
  await expect(title(family)).toHaveText('This link does not work any more')
})

test('a wager gets a link only if all agree, and each can replace it', async ({
  page,
  address,
  openDevice,
}) => {
  const other = await openDevice()
  await other.setViewportSize(PHONE)
  await catchCopies(page)
  await catchCopies(other)
  const { omar, bob } = await commonWager(page, other, address, 'It snows', 'Paul')
  await openPart(page, 'Details')
  await choose(page, 'Make a public link')
  await expect(main(page)).toContainText('Silence is no yes')
  await button(page, 'Propose').click()
  await expect(main(page)).toContainText('You propose a public link to this wager')

  await other.goto('/')
  await other.getByRole('region', { name: 'Do you agree?' }).getByRole('link').click()
  await answer(other, 'Agree')
  await expect(other.getByText(/There is a public link now/)).toBeVisible()
  await page.reload()
  const link = await copyLink(page)

  const paul = await openDevice()
  await paul.setViewportSize(PHONE)
  await paul.goto(link)
  await expect(title(paul)).toHaveText('It snows')
  await expect(main(paul)).toContainText('Paul')
  await expect(main(paul)).toContainText('99%')
  await openPart(paul, 'Log')
  await paul.reload()
  await expect(paul.getByRole('region', { name: 'Log' })).toBeVisible()
  for (const name of [omar, bob]) await expect(paul.locator('body')).not.toContainText(name)

  await openPart(other, 'Details')
  await button(other, 'Replace the link').click()
  await confirm(other, 'Replace')
  await expect(other.getByText(/The public link is a new one now/)).toBeVisible()
  await paul.reload()
  await expect(title(paul)).toHaveText('This link does not work any more')
  await paul.goto('about:blank')
  await paul.goto(await copyLink(other))
  await expect(title(paul)).toHaveText('It snows')
})
