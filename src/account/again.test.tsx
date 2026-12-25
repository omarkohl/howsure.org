import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BAANI,
  connect,
  heading,
  inAnotherTab,
  logIn,
  NOT_LOGGED_IN,
  ok,
  OMAR,
  refused,
  remember,
  sent,
  server,
  startFakeServer,
  UNCHANGED,
  visit,
} from '../test/fakeServer'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'
import type { Claim } from './claims'

/** The same bet or prediction once more, after its result */

const STARTED = Date.parse('2026-10-10T12:00:00Z') / 1000
const people = [5, 6, 7, 8]

const WAGER: Claim = {
  ...NOT_SHARED,
  ...{ id: 'SNOW', text: 'It snows on 24 December 2026', details: 'In Berlin' },
  ...{ expectedOn: '2026-12-24', createdAt: STARTED },
  ...UNCHANGED,
  askAgain: [6, 7],
  stakes: 'hugs',
  outcomes: ['A lot', 'A bit', 'No'].map((label, i) => ({ id: i + 1, label })),
  participants: [
    { id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null },
    { id: 6, kind: 'guest', name: 'Baani', username: null, leftAt: null },
    { id: 7, kind: 'account', name: 'Chau', username: 'chau_1', leftAt: null },
    { id: 8, kind: 'account', name: 'devi', username: 'devi', leftAt: STARTED + 9 },
    { id: 9, kind: 'deleted', name: null, username: null, leftAt: null },
  ],
  entries: people.map(participant => ({
    ...{ id: participant, participant, round: 1, note: 'Clouds', createdAt: STARTED },
    ...{ madeAt: null, mayDelete: false, probabilities: [8100, 900, 1000] },
  })),
  rounds: [
    {
      ...{ number: 1, createdAt: STARTED, revealedAt: STARTED, counts: true },
      ...{ cancelledAt: null, mayCancel: false },
      participants: people.map(participant => ({
        ...{ participant, maxBet: 1000, brier: 0.1, payout: 0 },
      })),
    },
  ],
  result: { outcome: 1, knownOn: '2026-12-24', knownAt: STARTED + 99, setAt: 1, madeAt: null },
  ...{ waiting: null, score: 0.1, settlements: [], proposals: [] },
  may: {
    ...{ ...NO_ROUND_WAITS, addEntry: false, addRound: false, edit: true, changeText: false },
    ...{ changeOutcomes: false, setResult: false, proposeResult: true, delete: false },
  },
}

const PREDICTION: Claim = {
  ...WAGER,
  ...{ id: 'RAIN', text: 'It rains', details: '', stakes: null, rounds: [], askAgain: [] },
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: WAGER.participants.slice(0, 1),
  entries: [{ ...WAGER.entries[0], round: null, probabilities: [8100, 1900] }],
  may: { ...WAGER.may, setResult: true, proposeResult: false, delete: true },
}

/** What the server makes of a new prediction */
const saved = (body: unknown): Claim => {
  const { text, details, outcomes, probabilities, note, expectedOn } = body as {
    [key in 'text' | 'details' | 'note']: string
  } & { outcomes: string[]; probabilities: number[]; expectedOn: string | null }
  return {
    ...PREDICTION,
    ...{ id: 'NEXT', text, details, expectedOn, askAgain: null, result: null },
    outcomes: outcomes.map((label, i) => ({ id: 11 + i, label })),
    entries: [{ ...PREDICTION.entries[0], probabilities, note }],
    may: { ...PREDICTION.may, addEntry: true, addRound: true },
  }
}

const CREATE = 'POST /api/claims'
const ROUNDS = 'POST /api/claims/NEXT/rounds'
const field = (name: string) => screen.findByRole('textbox', { name })
const button = (name: string) => screen.getByRole('button', { name })
const click = async (name: string) => userEvent.click(await screen.findByRole('button', { name }))
const number = (name: string) => screen.getByRole('spinbutton', { name })

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server['GET /api/claims/SNOW'] = ok(WAGER)
  server['GET /api/claims/RAIN'] = ok(PREDICTION)
  server['GET /api/people'] = ok({ people: [] })
  server[CREATE] = body => {
    const claim = saved(body)
    server['GET /api/claims/NEXT'] = ok(claim)
    return ok(claim)
  }
  return stop
})

describe('betting again', () => {
  it('starts with the text, the people and the unit, and saves nothing before that is asked for', async () => {
    await visit('/claims/SNOW')
    await click('Bet again')
    const claim = await field('Claim')
    expect(claim).toHaveValue('It snows on 24 December 2026')
    expect(claim).toHaveFocus()
    expect(screen.getByText(/^Filled in with an earlier wager/)).toBeVisible()
    expect(await field('Details (optional)')).toHaveValue('In Berlin')
    expect(await field('Details (optional)')).toBeVisible()
    expect(await field('Why? (optional)')).toHaveValue('')
    expect(screen.getByLabelText(/^When do you expect the result/)).toHaveValue('')
    expect(number('Your probability for A lot')).not.toHaveValue(81)
    expect(screen.getByText(/with Baani, Chau \(chau_1\) filled in/)).toBeVisible()
    expect(screen.getByText(/Not filled in: devi\. /)).toBeVisible()
    expect(sent(CREATE)).toEqual([])
    expect(JSON.stringify(localStorage)).not.toContain('It snows on')

    await userEvent.clear(claim)
    await userEvent.type(claim, 'It snows on 24 December 2027')
    await click('Save and bet')
    await heading('What do the others think?')
    expect(sent(CREATE)).toMatchObject([
      {
        text: 'It snows on 24 December 2027',
        ...{ details: 'In Berlin', outcomes: ['A lot', 'A bit', 'No'], expectedOn: null, note: '' },
      },
    ])
    expect(await heading('What do the others think?')).toHaveFocus()
    expect(await field('Name of the other person')).toHaveValue('Baani')
    expect(await field('Username')).toHaveValue('chau_1')
    expect(screen.getByRole('button', { name: /Hugs$/ })).toBeVisible()
    expect(number('You and your guests bet at most')).toHaveValue(0)
    expect(sent(ROUNDS)).toEqual([])

    await click('Remove Baani')
    await userEvent.type(number('You bet at most'), '5')
    server[ROUNDS] = ok({ ...WAGER, id: 'NEXT', askAgain: null, result: null })
    await click('Send invitations')
    await screen.findByText('The wager has started.')
    expect(sent(ROUNDS)).toMatchObject([
      { stakes: 'hugs', guests: [], invitations: [{ kind: 'username', text: 'chau_1' }] },
    ])
  })

  it('has the people also if the user first only saves it', async () => {
    await visit('/new#again=SNOW')
    await field('Claim')
    await click('Save')
    await heading('It snows on 24 December 2026')
    await click('Make it a wager')
    expect(await field('Name of the other person')).toHaveValue('Baani')
    // Each of them can go, also the last one
    await click('Remove Baani')
    await click('Remove chau_1')
    expect(await field('Name of the other person')).toHaveValue('')
    expect(await field('Name of the other person')).toHaveFocus()
    expect(screen.queryByRole('textbox', { name: 'Username' })).toBeNull()
  })

  it('lets go of each guest, also of the last one with the numbers that were typed', async () => {
    const guests = [6, 7].map(id => ({
      ...{ id, kind: 'guest' as const, name: id === 6 ? 'Baani' : 'Chau' },
      ...{ username: null, leftAt: null },
    }))
    server['GET /api/claims/SNOW'] = ok({
      ...WAGER,
      participants: [WAGER.participants[0], ...guests],
    })
    await visit('/new#again=SNOW')
    await field('Claim')
    await click('Save and bet')
    await click('Remove Baani')
    const chaus = number('Chau’s probability for A lot')
    await userEvent.clear(chaus)
    await userEvent.type(chaus, '77')
    await click('Remove Chau')
    expect(await field('Name of the other person')).toHaveValue('')
    expect(await field('Name of the other person')).toHaveFocus()
    expect(number('Person 1’s probability for A lot')).not.toHaveValue(77)
    // Who is typed here is changed instead
    await userEvent.type(await field('Name of the other person'), 'Eve')
    expect(screen.queryByRole('button', { name: 'Remove Eve' })).toBeNull()
  })

  it('starts without people if nobody can be asked', async () => {
    server['GET /api/claims/SNOW'] = ok({ ...WAGER, askAgain: [] })
    await visit('/new#again=SNOW')
    expect(await screen.findByText(/Not filled in: Baani, Chau \(chau_1\), devi/)).toBeVisible()
    await click('Save and bet')
    expect(await field('Name of the other person')).toHaveValue('')
    expect(screen.getByRole('button', { name: /Hugs$/ })).toBeVisible()
  })

  it('is possible after "No valid result", and for whoever has left', async () => {
    server['GET /api/claims/SNOW'] = ok({
      ...WAGER,
      result: { ...WAGER.result!, outcome: null },
      participants: WAGER.participants.map(p => (p.id === 5 ? { ...p, leftAt: STARTED } : p)),
      may: { ...WAGER.may, proposeResult: false },
    })
    await visit('/claims/SNOW')
    expect(await screen.findByRole('button', { name: 'Bet again' })).toBeVisible()
  })

  it('is not possible before the result', async () => {
    server['GET /api/claims/SNOW'] = ok({ ...WAGER, result: null, askAgain: null })
    await visit('/claims/SNOW')
    await screen.findByRole('button', { name: 'Propose the result' })
    expect(screen.queryByRole('button', { name: 'Bet again' })).toBeNull()
    cleanup()
    await visit('/new#again=SNOW')
    expect(await screen.findByRole('alert')).toHaveTextContent('This has no result any more.')
    await userEvent.click(screen.getByRole('link', { name: 'start with an empty form' }))
    expect(await field('Claim')).toHaveValue('')
  })
})

it('predicts again, without people', async () => {
  await visit('/claims/RAIN')
  await click('Predict again')
  expect(await field('Claim')).toHaveValue('It rains')
  expect(screen.getByText(/^Filled in with an earlier prediction/)).toBeVisible()
  expect(number('Your probability for Yes')).toHaveValue(50)
  await userEvent.type(await field('Claim'), ' again{Enter}{Enter}')
  await heading('It rains again')
  await click('Make it a wager')
  expect(await field('Name of the other person')).toHaveValue('')
})

describe('a form that is filled in', () => {
  it('survives a reload and the end of the session, and is empty again after saving', async () => {
    await visit('/new#again=SNOW')
    await userEvent.type(await field('Claim'), '!')
    cleanup()
    // What the user has changed needs no server
    server['GET /api/claims/SNOW'] = refused(500, 'internal')
    server[CREATE] = NOT_LOGGED_IN
    await visit('/new#again=SNOW')
    expect(await field('Claim')).toHaveValue('It snows on 24 December 2026!')
    server['GET /api/me'] = NOT_LOGGED_IN
    await click('Save and bet')
    const login = await screen.findByRole('link', { name: 'Log in again' })
    expect(await field('Claim')).toHaveValue('It snows on 24 December 2026!')
    await userEvent.click(login)
    expect(window.history.state).toMatchObject({ returnTo: '/new#again=SNOW' })
    cleanup()

    logIn()
    server[CREATE] = body => {
      server['GET /api/claims/NEXT'] = ok(saved(body))
      return ok(saved(body))
    }
    await visit('/new#again=SNOW')
    expect(await field('Claim')).toHaveValue('It snows on 24 December 2026!')
    await click('Save and bet')
    expect(await field('Username')).toHaveValue('chau_1')
    cleanup()

    server['GET /api/claims/SNOW'] = ok(WAGER)
    await visit('/new#again=SNOW')
    expect(await field('Claim')).toHaveValue('It snows on 24 December 2026')
    const keys = sent(CREATE).map(body => (body as { key: string }).key)
    expect(new Set(keys).size).toBe(1) // of all tries: the first can have been saved
  })

  it('shows nothing to somebody else', async () => {
    await visit('/new#again=SNOW')
    await userEvent.type(await field('Claim'), '!')
    server['GET /api/claims/SNOW'] = refused(404, 'not_found', 'There is no such claim.')
    inAnotherTab(BAANI)
    expect(await screen.findByText('There is no such claim.')).toBeVisible()
    expect(screen.queryByRole('textbox', { name: 'Claim' })).toBeNull()
    remember(OMAR)
  })

  it('works without a connection, and has the people once it is sent', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await visit('/claims/SNOW')
    await screen.findByRole('button', { name: 'Bet again' })
    connect(false)
    cleanup()
    await visit('/claims/SNOW')
    await click('Bet again')
    expect(await field('Claim')).toHaveValue('It snows on 24 December 2026')
    await click('Save and bet')
    await heading('Hello, omar')
    expect(sent(CREATE)).toEqual([])
    connect(true)
    await vi.waitFor(() => expect(sent(CREATE)).toHaveLength(1))
    cleanup()
    await visit('/claims/NEXT')
    await click('Make it a wager')
    const invited = await screen.findByRole('group', { name: 'Invited person 1' })
    expect(within(invited).getByRole('textbox', { name: 'Username' })).toHaveValue('chau_1')
    expect(button('Send invitations')).toBeVisible()
  })
})
