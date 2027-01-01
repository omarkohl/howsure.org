import { pick } from '../../test/choose'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  heading,
  logIn,
  ok,
  refused,
  sent,
  server,
  startFakeServer,
  turnOnShortcuts,
  visit,
} from '../../test/fakeServer'
import type { ClaimSummary } from '../claims'

/** The table with the friends, on the start page and in the form for something new */

const wager = (text: string, people: (string | null)[], more = {}): ClaimSummary => ({
  ...{ id: text, text, expectedOn: null, result: null, stakes: 'eur', payout: null, score: null },
  others: people.map((username, i) => (username === null ? `Guest ${i + 1}` : username)),
  usernames: people,
  invited: [],
  ...{ waiting: false, hasBet: true, shared: false, left: false, seenBy: null },
  proposals: [],
  bets: [],
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  ...{ probabilities: [7000, 3000], updatedAt: 1_790_000_000 },
  ...more,
})
const KNOWN = { outcome: 1, knownOn: '2026-09-24', knownAt: 1, setAt: 1, madeAt: null }

const member = (username: string, me = false) => ({
  ...{ username, displayName: null, admin: me, you: me, invitedBy: null, joinedAt: 1 },
})
const FLAT = { id: 'FLAT', name: 'Flat', members: 3, admin: true }
const CREW = { id: 'CREW', name: 'Crew', members: 2, admin: false }

const button = (name: string | RegExp) => screen.findByRole('button', { name })
const click = async (name: string | RegExp) => userEvent.click(await button(name))
const table = () => within(screen.getByRole('group', { name: 'The table' }))
const rows = (name: string) =>
  within(screen.getByRole('region', { name }))
    .getAllByRole('link')
    .map(link => link.textContent)

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server['GET /api/claims?kind=wagers'] = ok({
    claims: [
      wager('It rains', ['bob']),
      wager('It snows', ['bob', 'tom']),
      wager('It hails', [null]),
      wager('It froze', ['bob'], { result: KNOWN, payout: 120 }),
      wager('It thawed', ['bob'], { result: KNOWN, payout: -50 }),
    ],
  })
  server['GET /api/groups'] = ok({
    groups: [
      { ...FLAT, usernames: ['bob', 'tom'], names: ['bob', 'tom'], invited: [], lastWagerAt: 5 },
      { ...CREW, usernames: ['bob'], names: ['bob'], invited: [], lastWagerAt: 1 },
    ],
  })
  server['GET /api/groups/FLAT'] = ok({
    ...{ id: 'FLAT', name: 'Flat', description: '', rankings: false, invitations: [] },
    members: [member('omar', true), member('bob'), member('tom')],
    shared: [
      {
        ...{ id: 'LATE', text: 'The bus is late', logs: [], sharedAt: 1, expectedOn: null },
        ...{ outcomes: [{ id: 1, label: 'Yes' }], result: null },
        wager: {
          people: ['bob', 'tom'].map(name => ({ kind: 'account', name, username: name })),
          ...{ waiting: false, disputed: false },
        },
      },
    ],
    invited: [],
    withdrawn: [],
  })
  return stop
})

describe('the start page', () => {
  it('shows what is open and over with whoever one taps, also without the user', async () => {
    await visit('/')
    await click('bob')
    expect(table().getByText('2')).toBeVisible()
    expect(table().getByText('open with bob')).toBeVisible()
    expect(rows('Open')).toEqual([
      expect.stringContaining('It rains'),
      expect.stringContaining('It snows'),
      expect.stringMatching(/The bus is late.*Without you/),
    ])
    expect(rows('Results')).toHaveLength(2)
    expect(screen.getByText(/closer to the truth in 1 of 2 wagers/)).toBeVisible()
    // Nobody should think that this is all
    expect(screen.getByRole('region', { name: 'Open' })).toHaveTextContent(
      /1 more is hidden, as it is not with bob\./
    )

    await click('tom')
    expect(await button('Wager with bob and tom')).toBeVisible()
    expect(rows('Open')).toEqual([
      expect.stringContaining('It snows'),
      expect.stringContaining('The bus is late'),
    ])
  })

  it('has only members at the table of a group, and guests at that of everyone', async () => {
    await visit('/')
    await button('tom')
    expect(screen.queryByRole('button', { name: /Guest 1/ })).toBeNull()
    await click('Everyone')
    await click('Guest 1 guest')
    expect(screen.getByText(/A guest has no account/)).toBeVisible()
    expect(rows('Open')).toEqual([expect.stringContaining('It hails')])
  })

  it('does not make somebody from outside look like a member of the group', async () => {
    await visit('/')
    await button('tom')
    await click('Somebody else')
    await userEvent.type(await screen.findByRole('textbox', { name: /^Search/ }), 'Nora')
    await click(/^Add Nora as a guest/)
    await click('Done')
    expect(table().queryByRole('button', { name: /Nora/ })).toBeNull()
    const outside = within(await screen.findByRole('region', { name: 'Not in this group' }))
    await userEvent.click(outside.getByRole('button', { name: /Nora/ }))
    expect(screen.queryByRole('region', { name: 'Not in this group' })).toBeNull()
  })

  it('lets one type at once with a keyboard, but not on a phone, where that covers the list', async () => {
    const search = () => screen.findByRole('textbox', { name: /^Search/ })
    const { unmount } = await visit('/')
    await button('tom')
    await click('Somebody else')
    const field = await search()
    await waitFor(() => expect(field).toHaveFocus())
    unmount()
    const real = window.matchMedia
    vi.stubGlobal('matchMedia', (query: string) => ({
      ...real(query),
      ...(query === '(pointer: coarse)' && { matches: true }),
    }))
    await visit('/')
    await button('tom')
    await click('Somebody else')
    expect(await search()).not.toHaveFocus()
  })

  it('gives a guest a link to get an account', async () => {
    server['POST /api/guests/link'] = ok({ token: 'SECRET', expiresAt: 1_800_000_000 })
    await visit('/')
    await click('Everyone')
    await click('Guest 1 guest')
    await click('Link Guest 1 to an account')
    expect(await screen.findByText(/Send this link to Guest 1 only/)).toBeVisible()
    expect(sent('POST /api/guests/link')).toEqual([{ name: 'Guest 1', fresh: false }])
    const user = userEvent.setup() // with a clipboard
    await user.click(await button('Copy guest link for Guest 1'))
    expect(await navigator.clipboard.readText()).toBe(`${window.location.origin}/guest#SECRET`)
  })
})

describe('who is chosen', () => {
  const you = () => button('You')

  it('has the user in from the start, and only a prediction without others', async () => {
    await visit('/')
    expect(await you()).toHaveAttribute('aria-pressed', 'true')
    expect(await button('New prediction')).toBeVisible()
    await click('bob')
    expect(await you()).toHaveAttribute('aria-pressed', 'true')
    expect(await button('Wager with bob')).toBeVisible()
    await click('bob')
    await click('New prediction')
    await heading('What do you think will happen?')
    expect(await you()).toHaveAttribute('aria-pressed', 'true')
    expect(await button('Save')).toBeVisible()
  })

  it('can be others without the user, who see their wagers but bet on their own', async () => {
    await visit('/')
    await button('bob')
    await click('You')
    expect(screen.getByText(/^Nobody is chosen/)).toBeVisible()
    await click('bob')
    await click('tom')
    expect(await screen.findByRole('heading', { level: 2, name: 'bob and tom' })).toBeVisible()
    expect(rows('Open')).toContainEqual(expect.stringContaining('The bus is late'))
    expect(screen.getByText(/^bob and tom have accounts/)).toBeVisible()
    expect(screen.queryByRole('button', { name: /^Wager/ })).toBeNull()
  })

  it('can be two guests, whose bet the user writes down', async () => {
    server['POST /api/wagers'] = ok({ id: 'NEW' })
    server['GET /api/claims/NEW'] = { status: 500, body: { error: { code: 'x', message: 'x' } } }
    await visit('/')
    await click('Everyone')
    await click('Guest 1 guest')
    await click('You')
    expect(screen.getByText(/^A wager needs two people/)).toBeVisible()
    await click('Somebody else')
    await userEvent.type(await screen.findByRole('textbox', { name: /^Search/ }), 'Nora')
    await click(/^Add Nora as a guest/)
    await click('Done')
    await click('Wager between Guest 1 and Nora')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'It snows')
    expect(screen.queryByText('How likely is it?')).toBeNull()
    await click('Next')
    await heading('What does Guest 1 say?')
    await click('5')
    await click('Next person')
    await heading('What does Nora say?')
    await click('2')
    await click('Save wager')
    await waitFor(() => expect(sent('POST /api/wagers')).toHaveLength(1))
    expect(sent('POST /api/wagers')).toMatchObject([
      {
        text: 'It snows',
        participants: [
          { name: 'Guest 1', probabilities: [5000, 5000], maxBet: 500 },
          { name: 'Nora', probabilities: [5000, 5000], maxBet: 200 },
        ],
      },
    ])
  })

  it('lists a wager of guests as one of others', async () => {
    server['GET /api/claims?kind=wagers'] = ok({
      claims: [wager('It fogs', [null, null], { hasBet: false, probabilities: [] })],
    })
    await visit('/')
    await click('Everyone')
    await click('Guest 1 guest')
    expect(rows('Open')).toEqual([
      expect.stringMatching(/Without you.*It fogs.*Between Guest 1, Guest 2$/),
    ])
  })
})

describe('a new wager', () => {
  const CREATE = 'POST /api/claims'
  const type = async (text: string) =>
    userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), text)
  const group = (name: string) => screen.queryByRole('checkbox', { name })

  it('starts with the friends of the table, and shows it to their usual group only', async () => {
    await visit('/')
    await click('bob')
    await click('Wager with bob')
    await heading('What do you think will happen?')
    expect(await button('bob')).toHaveAttribute('aria-pressed', 'true')
    expect(group('Flat')).toBeChecked()
    expect(group('Crew')).not.toBeChecked() // both are in it, but the user has not asked for it
    await click('tom')
    expect(group('Flat')).toBeChecked()
    expect(group('Crew')).toBeNull()
  })

  it('is shown to no group once somebody from outside takes part, unless the user wants that', async () => {
    await visit('/')
    await click('bob')
    await click('Wager with bob')
    expect(await screen.findByRole('checkbox', { name: 'Flat' })).toBeChecked()
    await click('Guest 1 guest')
    expect(group('Flat')).not.toBeChecked()
    expect(
      screen.getByText(/^Only the people in the wager see it.*Guest 1 is not in your group/)
    ).toBeVisible()
    await userEvent.click(group('Flat')!)
    expect(group('Flat')).toBeChecked()
  })

  it('finds people by their group', async () => {
    await visit('/new')
    await click('Somebody else')
    const dialog = within(await screen.findByRole('dialog', { name: 'Who bets with you?' }))
    expect(dialog.getByRole('button', { name: /Guest 1/ })).toBeVisible()
    await pick(dialog.getByRole('button', { name: /^Show people from( |$)/ }), 'Crew')
    expect(dialog.queryByRole('button', { name: /Guest 1|tom/ })).toBeNull()
    expect(dialog.getByRole('button', { name: /bob/ })).toBeVisible()
  })

  it('sends the number of a guest too, whom one gives the device', async () => {
    window.localStorage.setItem('howsure.stakes', 'usd') // to have an amount of 10 to tap
    const round = 'POST /api/claims/NEW/rounds'
    server[CREATE] = ok({
      ...{ id: 'NEW', text: 'It snows', outcomes: wager('', []).outcomes },
      participants: [{ id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null }],
      ...{ details: '', expectedOn: null, rounds: [], stakes: null },
      entries: [{ participant: 5, round: null, probabilities: [5000, 5000], note: '' }],
    })
    server[round] = ok({ id: 'NEW' })
    server['GET /api/claims/NEW'] = { status: 500, body: { error: { code: 'x', message: 'x' } } }
    await visit('/new')
    await type('It snows')
    await click('Guest 1 guest')
    await click('10')
    await click('Next')
    await heading('What does Guest 1 say?')
    const number = screen.getByRole('spinbutton', { name: /probability for Yes$/ })
    expect(number).toHaveValue(50) // not that of the user
    await userEvent.clear(number)
    await userEvent.type(number, '20')
    // The amount of the user is hidden too
    const amount = () => screen.getByRole('spinbutton', { name: 'You bet at most' })
    expect(amount()).toHaveValue(0)
    await click('Save wager')
    expect(screen.getByRole('alert')).toHaveTextContent('Say how much is at stake.')
    expect(screen.getAllByText('Say how much is at stake.')).toHaveLength(2) // at the field too
    expect(sent(CREATE)).toEqual([])
    await click('2')
    expect(amount()).toHaveValue(2)
    await click('Save wager')
    await waitFor(() => expect(sent(round)).toHaveLength(1))
    expect(sent(CREATE)).toMatchObject([{ text: 'It snows', probabilities: [5000, 5000] }])
    expect(sent(round)).toMatchObject([
      {
        own: { maxBet: 1000 },
        guests: [{ name: 'Guest 1', probabilities: [2000, 8000], maxBet: 200 }],
      },
    ])
  })

  it('has a field for people beside the table for whoever uses the keyboard', async () => {
    const { unmount } = await visit('/new')
    await button('Save')
    expect(screen.queryByRole('combobox', { name: /^Who bets with you/ })).toBeNull()
    unmount()
    turnOnShortcuts()
    await visit('/new')
    const field = await screen.findByRole('combobox', { name: /^Who bets with you/ })
    await userEvent.type(field, 'bo{Enter}')
    await userEvent.type(field, 'Nora{Enter}')
    // Both show the same
    expect(await button('bob')).toHaveAttribute('aria-pressed', 'true')
    expect(await button(/^Nora/)).toHaveAttribute('aria-pressed', 'true')
    await click('bob')
    expect(screen.queryByRole('button', { name: /^Remove bob/ })).toBeNull()
  })

  it('is with a user whom one has never met, from the start page', async () => {
    const LOOKUP = 'POST /api/people/lookup'
    server[LOOKUP] = refused(400, 'invalid_input', 'Nobody has the username tom32.')
    await visit('/')
    await button(/^bob/)
    await click('Somebody else')
    const dialog = within(await screen.findByRole('dialog', { name: 'Your friends' }))
    const type = async (name: string) => {
      await userEvent.clear(dialog.getByRole('textbox'))
      await userEvent.type(dialog.getByRole('textbox'), name)
    }
    await type('Tom32')
    await userEvent.click(dialog.getByRole('button', { name: 'Invite the user tom32' }))
    expect(await dialog.findByText('Nobody has the username tom32.')).toBeVisible()
    await type('tom23')
    expect(dialog.queryByText(/^Nobody has/)).toBeNull()
    server[LOOKUP] = { status: 204 }
    await userEvent.click(dialog.getByRole('button', { name: 'Invite the user tom23' }))
    expect(await dialog.findByRole('button', { name: /^tom23.*chosen/ })).toBeVisible()
    // Nobody is offered twice
    await type('bob')
    expect(dialog.queryByRole('button', { name: 'Invite the user bob' })).toBeNull()
    await type('zoe@example.org')
    await userEvent.click(dialog.getByRole('button', { name: 'Invite zoe@example.org by mail' }))
    await userEvent.type(dialog.getByRole('textbox', { name: /^What do you call zoe@/ }), 'Zoe')
    await userEvent.click(dialog.getByRole('button', { name: 'Add' }))
    await click('Done')
    await click('Wager with tom23 and Zoe')
    await heading('What do you think will happen?')
    expect(await button(/^tom23/)).toHaveAttribute('aria-pressed', 'true')
    expect(await button(/^Zoe/)).toHaveAttribute('aria-pressed', 'true')
  })

  it('can be with somebody new', async () => {
    await visit('/new')
    await click('Somebody else')
    const dialog = within(await screen.findByRole('dialog', { name: 'Who bets with you?' }))
    await userEvent.type(dialog.getByRole('textbox'), 'Zoe')
    expect(dialog.getByRole('button', { name: /Add Zoe as a guest/ })).toBeVisible()
    await userEvent.click(dialog.getByRole('button', { name: 'Invite Zoe with a link' }))
    // It stays open: one may want to add more people, or choose some
    expect(dialog.getByRole('button', { name: /^Zoe chosen/ })).toBeVisible()
    await userEvent.type(dialog.getByRole('textbox'), 'Nora')
    await userEvent.click(dialog.getByRole('button', { name: /Add Nora as a guest/ }))
    await userEvent.click(dialog.getByRole('button', { name: /^bob/ }))
    for (const name of [/^Zoe/, /^Nora/, /^bob/]) {
      expect(dialog.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true')
    }
    expect(dialog.getByRole('textbox')).toHaveValue('')
    await click('Done')
    expect(screen.getByRole('button', { name: /^Zoe/ })).toBeVisible()
    expect(await button('Next')).toBeVisible() // for the numbers of Nora
    expect(group('Flat')).not.toBeChecked() // Nobody knows whether Zoe is in it
  })

  it('is only a prediction without anybody', async () => {
    await visit('/new')
    expect(await button('Save')).toBeVisible()
    expect(screen.getByText(/a prediction just for you/)).toBeVisible()
    expect(screen.queryByText('What is at stake?')).toBeNull()
  })
})
