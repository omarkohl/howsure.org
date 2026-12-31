import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  heading,
  logIn,
  NOT_LOGGED_IN,
  ok,
  refused,
  sent,
  server,
  startFakeServer,
  visit,
} from '../test/fakeServer'

const LOOKUP = 'POST /api/guests/lookup'
const DECLINE = 'POST /api/guests/decline'
const ACCEPT = 'POST /api/guests/accept'
const TOKEN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const OFFER = {
  inviter: { name: 'Baani K.', username: 'baani' },
  accepted: false,
  guest: {
    name: 'Omi',
    wagers: [
      {
        ...{ text: 'It snows', createdAt: 1_800_000_000, madeAt: null, stakes: 'eur', maxBet: 500 },
        ...{ outcomes: ['Yes', 'No'], probabilities: [4000, 6000] },
        others: [
          { name: 'Baani K.', username: 'baani' },
          { name: 'Tom', username: null },
        ],
      },
      {
        ...{
          text: 'It rains',
          createdAt: 1_790_000_000,
          madeAt: null,
          stakes: 'cookies',
          maxBet: 200,
        },
        ...{ outcomes: ['Yes', 'No'], probabilities: [9000, 1000], others: [] },
      },
    ],
  },
}
const click = async (name: string) => userEvent.click(await screen.findByRole('button', { name }))

beforeEach(() => {
  const cleanUp = startFakeServer()
  logIn()
  return cleanUp
})

describe('the link for a guest', () => {
  it('says before the login only who has sent it, and leads back after it', async () => {
    localStorage.clear()
    server['GET /api/me'] = NOT_LOGGED_IN
    server[LOOKUP] = ok({ ...OFFER, guest: null })
    await visit(`/guest#${TOKEN}`)
    await heading('Your wagers with Baani K. (baani)')
    await userEvent.click(screen.getByRole('link', { name: 'Log in or create an account' }))
    await heading('Log in')
    expect(window.history.state).toMatchObject({ returnTo: `/guest#${TOKEN}` })
  })

  it('shows the wagers before the user takes them', async () => {
    server[LOOKUP] = ok(OFFER)
    server[ACCEPT] = { status: 204 }
    await visit(`/guest#${TOKEN}`)
    await heading('Are you Omi?')
    const wagers = within(screen.getByRole('list', { name: '2 wagers' })).getAllByRole('listitem')
    expect(wagers.map(w => w.textContent)).toEqual([
      expect.stringMatching(/It snows.*With Baani K. \(baani\) and Tom.*2027.*Yes 40%.*5/),
      expect.stringMatching(/It rains.*Yes 90%.*2 cookies/),
    ])
    expect(sent(ACCEPT)).toEqual([])
    await click('Yes, these are mine')
    await heading('These wagers are yours now')
    expect(sent(ACCEPT)).toEqual([{ token: TOKEN }])
  })

  it('ends if they are those of somebody else', async () => {
    server[LOOKUP] = ok(OFFER)
    server[DECLINE] = { status: 204 }
    await visit(`/guest#${TOKEN}`)
    await click('These are not mine')
    expect(sent(DECLINE)).toEqual([])
    const dialog = within(await screen.findByRole('dialog'))
    await userEvent.click(dialog.getByRole('button', { name: 'These are not mine' }))
    await heading('You have taken over nothing')
    expect(sent(DECLINE)).toEqual([{ token: TOKEN }])
    expect(sent(ACCEPT)).toEqual([])
  })

  it('says it if they are taken already, or if there is nothing to take', async () => {
    server[LOOKUP] = ok({ ...OFFER, accepted: true, guest: { name: 'Omi', wagers: [] } })
    const { unmount } = await visit(`/guest#${TOKEN}`)
    await heading('These wagers are yours now')
    unmount()
    server[LOOKUP] = ok({ ...OFFER, guest: { name: 'Omi', wagers: [] } })
    await visit(`/guest#${TOKEN}`)
    expect(await screen.findByText(/take part in all of these/)).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Yes, these are mine' })).toBeNull()
  })

  it('says it if the link is over', async () => {
    server[LOOKUP] = ok(OFFER)
    server[ACCEPT] = refused(410, 'invitation_over', 'Over.')
    await visit(`/guest#${TOKEN}`)
    await click('Yes, these are mine')
    await heading('This link does not work any more')
  })
})
