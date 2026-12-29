import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }))

/** Somebody who has no seat at the table yet */
async function add(typed: string, way: RegExp, name = '') {
  await click('Somebody else')
  const search = await screen.findByRole('textbox', { name: /^Search/ })
  await userEvent.clear(search)
  await userEvent.type(search, typed)
  await click(way)
  if (name) {
    const field = await screen.findByRole('textbox', { name: /^What do you call/ })
    await userEvent.type(field, `${name}{Enter}`)
  }
  await click('Done')
}

export const addGuest = (name: string) => add(name, /^Add .* as a guest/)
export const inviteUser = (username: string) => add(username, /^Invite the user/)
export const inviteByLink = (name: string) => add(name, /^Invite .* with a link/)
export const inviteByMail = (address: string, name: string) =>
  add(address, /^Invite .* by mail/, name)
