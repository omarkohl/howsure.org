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
  ...{
    payout: null,
    score: null,
    waiting: true,
    asked: false,
    hasBet: false,
    mayWithdraw: false,
    shared: false,
    left: false,
    proposals: [],
  },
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
    ...{ outcomes: ['Yes', 'No'], people: [], invited: [], earlierRounds: 0, groups: [] },
  },
}

const RESULT = {
  ...{ outcome: 1, knownOn: '2026-12-01', knownAt: 1_790_000_000, setAt: 1_790_000_000 },
  madeAt: null,
}

const TASKS = 'GET /api/tasks'
const tasks = (some: object) =>
  ok({
    invitations: [],
    rounds: [],
    proposals: [],
    results: [],
    latest: [],
    payments: { toGet: 0, toPay: 0, forOthers: 0 },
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
      payments: { toGet: 0, toPay: 0, forOthers: 0 },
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
    wager('It snows', { others: ['Tom'], shared: true, left: false, proposals: [] }),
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

  it('is first if it waits for the user, and says when somebody else can end it', async () => {
    server[TASKS] = tasks({
      rounds: [
        ...CLAIMS,
        wager('It hails', { asked: true, hasBet: true }),
        wager('It thaws', { hasBet: true, mayWithdraw: true }),
      ],
    })
    await visit('/')
    const asked = await screen.findByRole('region', { name: 'Do you take part?' })
    expect(within(asked).getAllByRole('listitem')).toHaveLength(1)
    expect(asked).toHaveTextContent(/It hails.*Waiting for your answer/)
    const others = region('Waiting for others')!
    expect(others).not.toHaveTextContent('It hails')
    expect(others).toHaveTextContent('or earlier if whoever has proposed it starts it')
    expect(others).toHaveTextContent(/It thaws.*for 7 days: you can withdraw the round/)
    expect(asked.compareDocumentPosition(others)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(screen.queryByText(/Nothing waits for you/)).toBeNull()
  })

  it('does not hide that the result of the earlier rounds is due', async () => {
    const again = wager('It hails', { hasBet: true, expectedOn: '2020-01-01' })
    server['GET /api/claims?kind=wagers'] = ok({ claims: [again] })
    await visit('/claims?kind=wagers')
    expect(await screen.findByText('Result due')).toBeVisible()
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

it('says when others have to agree to the result', async () => {
  const due = (shared: boolean) =>
    tasks({ results: [wager('It rains', { waiting: false, expectedOn: '2020-01-01', shared })] })
  server[TASKS] = due(true)
  const { unmount } = await visit('/')
  expect(await screen.findByText(/Others with an account have to agree/)).toBeVisible()
  unmount()
  server[TASKS] = due(false)
  await visit('/')
  expect(await screen.findByText(/Say what happened/)).not.toHaveTextContent('agree')
})

describe('a proposed result', () => {
  const proposed = (text: string, disputed: boolean, voted: boolean, rest = {}) =>
    wager(text, {
      ...{
        waiting: false,
        shared: true,
        left: false,
        others: ['Tom'],
        expectedOn: '2020-01-01',
        ...rest,
      },
      proposals: [{ kind: 'result', disputed, voted }],
    })
  const ASKED = proposed('It rains', false, false)
  const DISPUTED = proposed('It snows', true, true)
  const VOTED = proposed('It hails', false, true)

  it('is on the start page, first what waits for the user, and nothing twice', async () => {
    server[TASKS] = tasks({ proposals: [VOTED, DISPUTED, ASKED] })
    await visit('/')
    await screen.findByRole('region', { name: 'Do you agree?' })
    const parts = screen.getAllByRole('region').filter(part => within(part).queryByRole('listitem'))
    expect(parts.map(part => within(part).getByRole('heading').textContent)).toEqual([
      'Do you agree?',
      'Disputed results',
      'Waiting for others to agree',
    ])
    expect(parts[0]).toHaveTextContent('It rains')
    expect(parts[0]).toHaveTextContent('Your answer is missing')
    expect(parts[1]).toHaveTextContent('It snows')
    expect(parts[1]).toHaveTextContent('Result disputed')
    expect(parts[2]).toHaveTextContent('It hails')
    expect(screen.getAllByText(/^It (rains|snows|hails)$/)).toHaveLength(3)
    expect(screen.queryByText(/Nothing waits/)).toBeNull()
  })

  it('leaves nothing to do if only others are missing', async () => {
    server[TASKS] = tasks({ proposals: [VOTED] })
    await visit('/')
    expect(await screen.findByText(/^Nothing waits for you now/)).toBeVisible()
  })

  it.each([390, 1280])('is in the list in words, %i px wide, and not due', async width => {
    setWidth(width)
    server['GET /api/claims?kind=wagers'] = ok({
      claims: [ASKED, DISPUTED, proposed('It hails', false, true, { result: RESULT })],
    })
    await visit('/claims?kind=wagers')
    expect(await screen.findByText('Your answer is missing')).toBeVisible()
    expect(screen.getByText('Result disputed')).toBeVisible()
    await click('button', 'Finished')
    expect(screen.getByText('Result proposed')).toBeVisible()
    await click('button', /due/i)
    expect(screen.queryByText('It rains')).toBeNull()
  })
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

  it('turns the mails about proposed results off, and says what silence means', async () => {
    server['PATCH /api/me'] = body => ok({ ...OMAR, ...(body as object) })
    await visit('/account')
    await userEvent.click(await screen.findByRole('checkbox', { name: /proposes the result/ }))
    expect(await screen.findByText(/no mails about proposed results.*count as a yes/)).toBeVisible()
    expect(sent('PATCH /api/me')).toEqual([{ mailResult: false }])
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
    await heading('Turn off mails about invitations and new rounds?')
    await waitFor(() => expect(document.title).toBe('Invitations – HowSure Tools'))
    expect(sent(OFF)).toEqual([])
    await click('button', 'Turn off')
    expect(await heading('Mails about invitations and new rounds are off')).toHaveFocus()
    expect(sent(OFF)).toEqual([{ token: 'TOKEN' }])
  })

  it('is another one for proposed results', async () => {
    server['POST /api/results/off'] = { status: 204 }
    await visit('/results#TOKEN')
    await heading('Turn off mails about proposed results?')
    await waitFor(() => expect(document.title).toBe('Results – HowSure Tools'))
    expect(screen.getByText(/can count as a yes/)).toBeVisible()
    await click('button', 'Turn off')
    await heading('Mails about proposed results are off')
    expect(sent('POST /api/results/off')).toEqual([{ token: 'TOKEN' }])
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
