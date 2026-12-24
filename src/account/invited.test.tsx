import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  connect,
  heading,
  logIn,
  OMAR,
  ok,
  refused,
  sent,
  server,
  setWidth,
  startFakeServer,
  visit,
} from '../test/fakeServer'
import type { ClaimSummary } from './claims'
import { WHEN_IT_STARTS } from './startRule'

/** What is around the page of a wager with others: the start page, the lists, blocked people */

const LATER = 4_000_000_000
const invitation = (id: number, username: string, name = username, expiresAt = LATER) => ({
  ...{ id, inviter: { name, username }, createdAt: 1_790_000_000, expiresAt },
})
const wager = (text: string, rest: Partial<ClaimSummary> = {}): ClaimSummary => ({
  ...{ id: text, text, expectedOn: null, others: [], result: null, stakes: 'eur' },
  ...{ payout: null, score: null, waiting: true, shared: false, proposals: [] },
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  probabilities: [7000, 3000],
  updatedAt: 1_790_000_000,
  ...rest,
})
const OFFER = {
  inviter: { name: 'Baani K.', username: 'baani' },
  joined: null,
  claim: {
    ...{ text: 'It rains', details: '', expectedOn: null, stakes: 'eur', terms: 'TERMS1' },
    ...{ outcomes: ['Yes', 'No'], people: [], invited: [] },
  },
}

const TASKS = 'GET /api/tasks'
const tasks = (some: object) =>
  ok({
    invitations: [],
    rounds: [],
    proposals: [],
    results: [],
    latest: [],
    hasClaims: true,
    ...some,
  })
const LOOKUP = 'POST /api/invitations/lookup'
const BLOCK = 'PUT /api/blocks/baani'

const click = async (role: 'button' | 'link', name: string | RegExp) =>
  userEvent.click(await screen.findByRole(role, { name }))
const confirm = async (name: string) =>
  userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name }))
const region = (name: string) => screen.queryByRole('region', { name })
const invitations = async () =>
  within(await screen.findByRole('region', { name: 'Invitations' })).getAllByRole('listitem')

beforeEach(() => {
  const cleanUp = startFakeServer()
  logIn()
  return cleanUp
})

describe('an invitation on the start page', () => {
  it('says who invites, also to a new account, and leads to the numbers', async () => {
    server[TASKS] = tasks({
      invitations: [invitation(7, 'baani', 'Baani K.'), invitation(8, 'tom')],
      hasClaims: false,
    })
    server[LOOKUP] = ok(OFFER)
    await visit('/')
    const all = await invitations()
    expect(all).toHaveLength(2)
    expect(all[0]).toHaveTextContent(/^Baani K\. \(baani\) invites you to a wager.*Until /)
    expect(all[1]).toHaveTextContent(/^tom invites you/)
    await click('link', 'Look at the invitation of baani')
    await heading('Baani K. (baani) invites you to a wager')
    expect(sent(LOOKUP)).toEqual([{ invitation: 7 }])
    expect(await screen.findByRole('heading', { name: 'It rains' })).toBeVisible()
  })

  it('is something that waits', async () => {
    server[TASKS] = tasks({ invitations: [invitation(7, 'baani')] })
    await visit('/')
    await invitations()
    expect(screen.queryByText(/Nothing waits/)).toBeNull()
  })

  it('goes when its time is over, also in a copy', async () => {
    server[TASKS] = tasks({ invitations: [invitation(7, 'baani', 'Baani', 1_790_000_000)] })
    await visit('/')
    expect(await screen.findByText(/^Nothing waits/)).toBeVisible()
    expect(region('Invitations')).toBeNull()
  })

  it('can be declined, only with the login that it is for', async () => {
    server[LOOKUP] = ok(OFFER)
    server['POST /api/invitations/decline'] = { status: 204 }
    await visit('/join#invitation=7')
    await click('button', 'Do not take part')
    expect(await screen.findByRole('dialog')).toHaveTextContent('The invitation ends.')
    await confirm('Do not take part')
    await heading('You do not take part')
    expect(sent('POST /api/invitations/decline')).toEqual([{ invitation: 7 }])
  })

  it('says what has happened if it is over', async () => {
    server[LOOKUP] = refused(410, 'invitation_over')
    await visit('/join#invitation=7')
    await heading('This invitation does not work any more')
    expect(screen.getByText(/^You have answered it/)).toBeVisible()
    expect(screen.queryByText(/part of the link/)).toBeNull()
  })

  it('goes with whoever is blocked', async () => {
    server[TASKS] = tasks({
      invitations: [invitation(7, 'baani'), invitation(8, 'tom'), invitation(9, 'baani')],
    })
    server[BLOCK] = ok({ people: [{ name: 'baani', username: 'baani' }] })
    await visit('/')
    await invitations()
    await userEvent.click(screen.getAllByRole('button', { name: 'Block baani' })[0])
    expect(await screen.findByRole('dialog')).toHaveTextContent(
      /open invitations go.*do not notice.*have together go on.*link that they send you still works/
    )
    await confirm('Cancel')
    expect(sent(BLOCK)).toEqual([])
    await userEvent.click(screen.getAllByRole('button', { name: 'Block baani' })[0])
    await confirm('Block')
    const message = await screen.findByText('baani is blocked.')
    await waitFor(() => expect(message).toHaveFocus())
    expect(await invitations()).toHaveLength(1)
  })

  it('stays if blocking fails', async () => {
    server[TASKS] = tasks({ invitations: [invitation(7, 'baani')] })
    server[BLOCK] = 'offline'
    await visit('/')
    await click('button', 'Block baani')
    await confirm('Block')
    expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
    expect(await invitations()).toHaveLength(1)
  })
})

it('lets the user block whoever invites, before they answer', async () => {
  server[LOOKUP] = ok(OFFER)
  server[BLOCK] = ok({ people: [{ name: 'Baani K.', username: 'baani' }] })
  await visit('/join#TOKENTOKEN')
  await click('button', 'Block baani')
  await confirm('Block')
  await heading('baani is blocked')
  expect(sent(BLOCK)).toHaveLength(1)
})

describe('a round that waits', () => {
  const CLAIMS = [
    wager('It rains'),
    wager('It snows', { others: ['Tom'], shared: true, proposals: [] }),
  ]

  it('is on the start page', async () => {
    server[TASKS] = tasks({ rounds: CLAIMS })
    await visit('/')
    const rows = within(
      await screen.findByRole('region', { name: 'Waiting for others' })
    ).getAllByRole('listitem')
    expect(rows[0]).toHaveTextContent('Waiting for others to answer')
    expect(rows[0]).not.toHaveTextContent('With')
    expect(rows[1]).toHaveTextContent('With Tom')
    expect(region('Waiting for others')).toHaveTextContent(WHEN_IT_STARTS)
  })

  it('is in the list, and not due', async () => {
    const all = CLAIMS.map(claim => ({ ...claim, expectedOn: '2020-01-01' }))
    server['GET /api/claims?kind=wagers'] = ok({ claims: all })
    await visit('/claims?kind=wagers')
    expect(await screen.findAllByText('Waiting for others to answer')).toHaveLength(2)
    await click('button', /due/i)
    expect(screen.queryByText('It rains')).toBeNull()
  })

  it('says so in the table too', async () => {
    setWidth(1280)
    server['GET /api/claims?kind=wagers'] = ok({ claims: CLAIMS })
    await visit('/claims?kind=wagers')
    const [, first, second] = await screen.findAllByRole('row')
    expect(first).toHaveTextContent('Waiting for others to answer')
    expect(second).toHaveTextContent('TomWaiting for others to answer')
  })
})

it('does not promise a result for a wager that others have a say in', async () => {
  const due = (shared: boolean) =>
    tasks({ results: [wager('It rains', { waiting: false, expectedOn: '2020-01-01', shared })] })
  server[TASKS] = due(true)
  const { unmount } = await visit('/')
  expect(await screen.findByText(/cannot get a result yet/)).toBeVisible()
  unmount()
  server[TASKS] = due(false)
  await visit('/')
  expect(await screen.findByText(/Say what happened/)).not.toHaveTextContent('cannot get')
})

describe('the account page', () => {
  const field = () => screen.getByRole('textbox', { name: 'Username to block' })
  const blocked = () =>
    within(screen.getByRole('list', { name: 'Blocked' }))
      .getAllByRole('listitem')
      .map(item => item.textContent)

  it('turns the mails about invitations off', async () => {
    server['PATCH /api/me'] = body => ok({ ...OMAR, ...(body as object) })
    await visit('/account')
    const setting = await screen.findByRole('checkbox', { name: /invites me/ })
    expect(setting).toBeChecked()
    await userEvent.click(setting)
    expect(await screen.findByText(/^You get no mails about invitations any more/)).toBeVisible()
    expect(setting).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: /expect a result/ })).toBeChecked()
    expect(sent('PATCH /api/me')).toEqual([{ mailInvitation: false }])
  })

  it('blocks and unblocks', async () => {
    const people = [{ name: 'Tom Z.', username: 'tom' }]
    server['GET /api/blocks'] = ok({ people })
    server[BLOCK] = ok({ people: [...people, { name: 'baani', username: 'baani' }] })
    server['DELETE /api/blocks/tom'] = ok({ people: [{ name: 'baani', username: 'baani' }] })
    await visit('/account')
    await screen.findByText('Tom Z. (tom)')
    await userEvent.type(field(), ' Baani {Enter}')
    expect(await screen.findByText('baani is blocked.')).toBeVisible()
    expect(field()).toHaveValue('')
    expect(blocked()).toEqual(['Tom Z. (tom)Unblock', 'baaniUnblock'])
    await click('button', 'Unblock tom')
    expect(await screen.findByText('tom is not blocked any more.')).toBeVisible()
    expect(blocked()).toEqual(['baaniUnblock'])
    expect(screen.getByRole('heading', { name: 'Blocked people' })).toHaveFocus()
  })

  it('keeps a name that does not exist', async () => {
    server['PUT /api/blocks/nobody'] = refused(404, 'not_found', 'Nobody has this username.')
    await visit('/account')
    expect(await screen.findByText('You have blocked nobody.')).toBeVisible()
    await click('button', 'Block')
    expect(await screen.findByRole('alert')).toHaveTextContent('Say whom')
    await userEvent.type(field(), 'nobody{Enter}')
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Nobody has this'))
    expect(field()).toHaveValue('nobody')
  })
})

describe('the link that turns the mails off', () => {
  const OFF = 'POST /api/invitations/off'

  it('works after a click', async () => {
    server['GET /api/me'] = refused(401, 'not_logged_in')
    localStorage.clear()
    server[OFF] = { status: 204 }
    await visit('/invitations#TOKEN')
    await heading('Turn off mails about invitations?')
    await waitFor(() => expect(document.title).toBe('Invitations – HowSure Tools'))
    expect(sent(OFF)).toEqual([])
    await click('button', 'Turn off')
    expect(await heading('Mails about invitations are off')).toHaveFocus()
    expect(sent(OFF)).toEqual([{ token: 'TOKEN' }])
  })

  it('says what else one can do if it is too old', async () => {
    server[OFF] = refused(410, 'link_expired', 'This link is too old.')
    await visit('/invitations#TOKEN')
    await click('button', 'Turn off')
    expect(await screen.findByRole('alert')).toHaveTextContent('too old')
    expect(screen.getByRole('link', { name: 'account page' })).toBeVisible()
  })
})

it('shows the start page as it was without a connection', async () => {
  server[TASKS] = tasks({ invitations: [invitation(7, 'baani')], rounds: [wager('It rains')] })
  const { unmount } = await visit('/')
  await invitations()
  unmount()
  connect(false)
  server[TASKS] = 'offline'
  await visit('/')
  expect(await invitations()).toHaveLength(1)
  expect(region('Waiting for others')).toBeVisible()
})
