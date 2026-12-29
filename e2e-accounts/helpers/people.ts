import type { Page } from '@playwright/test'
import { expect } from './test'

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })

async function add(page: Page, typed: string, way: RegExp, name = ''): Promise<void> {
  await button(page, /^(\+\d+ )?(Somebody else|More)$/).click()
  await page.getByRole('textbox', { name: /^Search/ }).fill(typed)
  await button(page, way).click()
  if (name) {
    await page.getByRole('textbox', { name: /^What do you call/ }).fill(name)
    await button(page, 'Add').click()
  }
  await button(page, 'Done').click()
}

/** Somebody who has no seat at the table yet */
export const addGuest = (page: Page, name: string) => add(page, name, /^Add .* as a guest/)
export const inviteUser = (page: Page, username: string) => add(page, username, /^Invite the user/)
export const inviteByLink = (page: Page, name: string) => add(page, name, /^Invite .* with a link/)
export const inviteByMail = (page: Page, address: string, name: string) =>
  add(page, address, /^Invite .* by mail/, name)

/** The device goes from hand to hand. `numbers` are those for some outcomes of each guest. */
export async function passDevice(
  page: Page,
  amount: string,
  guests: Record<string, Record<string, string>>
): Promise<void> {
  await button(page, 'Next').click()
  const names = Object.keys(guests)
  for (const [i, name] of names.entries()) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`What does ${name} say?`)
    for (const [outcome, number] of Object.entries(guests[name])) {
      await page
        .getByRole('spinbutton', { name: `${name}’s probability for ${outcome}` })
        .fill(number)
    }
    await page.getByRole('spinbutton', { name: 'You bet at most' }).fill(amount)
    await button(page, i < names.length - 1 ? 'Next person' : 'Save wager').click()
  }
}
