import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  logIn,
  ok,
  refused,
  sent,
  server,
  startFakeServer,
  UNCHANGED,
  visit,
} from '../test/fakeServer'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'
import type { Claim } from './claims'

/** Leaving a wager, and coming back */

const STARTED = Date.parse('2026-10-10T12:00:00Z') / 1000
const entry = (id: number, participant: number, round: number | null, yes: number) => ({
  ...{ id, participant, round, note: '', createdAt: STARTED + id, madeAt: null, mayDelete: false },
  probabilities: [yes, 10_000 - yes],
})

const WAGER: Claim = {
  ...NOT_SHARED,
  ...{ id: 'RAIN', text: 'It rains', details: '', expectedOn: null, createdAt: STARTED },
  ...UNCHANGED,
  version: 3,
  stakes: 'eur',
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [
    { id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null },
    { id: 7, kind: 'account', name: 'Chau', username: 'chau', leftAt: null },
  ],
  entries: [entry(1, 5, null, 7000), entry(2, 5, 1, 8000), entry(3, 7, 1, 3000)],
  rounds: [
    {
      ...{ number: 1, createdAt: STARTED, revealedAt: STARTED, counts: true },
      ...{ cancelledAt: null, mayCancel: true },
      participants: [5, 7].map(participant => ({
        ...{ participant, maxBet: 1000, brier: null, payout: null },
      })),
    },
  ],
  atRisk: 1000,
  ...{ waiting: null, result: null, score: null, settlements: [], proposals: [] },
  may: {
    ...{ ...NO_ROUND_WAITS, leave: true, addEntry: true, addRound: false, edit: false },
    ...{ changeOutcomes: false, setResult: false, proposeResult: true, delete: false },
    ...{ changeText: false, proposeChange: true },
  },
}

const leftAt = STARTED + 100
const LEFT: Claim = {
  ...WAGER,
  version: 4,
  participants: [{ ...WAGER.participants[0], leftAt }, WAGER.participants[1]],
  may: { ...WAGER.may, leave: false },
}
/** Chau has left */
const WITHOUT_CHAU: Claim = {
  ...WAGER,
  participants: [WAGER.participants[0], { ...WAGER.participants[1], leftAt }],
  may: { ...WAGER.may, proposeRound: true },
}
const inRound = (mine: 'waiting' | 'out', proposer: number): Claim => ({
  ...WAGER,
  waiting: {
    ...{ number: 2, createdAt: STARTED + 50, proposer },
    people: [
      { participant: 5, state: mine, maxBet: null },
      { participant: 7, state: 'ready', maxBet: null },
    ],
    ...{ invitations: [], startsAfter: null },
  },
})

const CLAIM = 'GET /api/claims/RAIN'
const LEAVE = 'POST /api/claims/RAIN/leave'
const BACK = 'DELETE /api/claims/RAIN/leave'

const button = (name: string) => screen.queryByRole('button', { name })
const click = async (name: string) => userEvent.click(await screen.findByRole('button', { name }))
const dialog = () => screen.findByRole('dialog')

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server[CLAIM] = ok(WAGER)
  return stop
})

describe('leaving a wager', () => {
  it('says what it means, and has a way back', async () => {
    server[LEAVE] = ok(LEFT)
    server[BACK] = ok({ ...WAGER, version: 5 })
    await visit('/claims/RAIN#details')
    await click('Leave the wager')
    expect(await dialog()).toHaveTextContent('you are not asked to join new rounds')
    expect(await dialog()).toHaveTextContent('still asked whether you agree to a result')
    expect(await dialog()).not.toHaveTextContent('the round that waits')
    await userEvent.click(within(await dialog()).getByRole('button', { name: 'Leave' }))

    expect(await screen.findByText('You have left the wager.')).toBeVisible()
    expect(sent(LEAVE)).toEqual([{ version: 3 }])
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    expect(screen.getByText(/You have left this wager/)).toBeVisible()
    expect(screen.getByRole('link', { name: 'My wagers' })).toHaveAttribute(
      'href',
      expect.stringMatching(/#left$/)
    )
    expect(button('Leave the wager')).toBeNull()

    await click('Come back')
    expect(await screen.findByText('You are back in the wager.')).toBeVisible()
    expect(screen.queryByText(/You have left this wager/)).toBeNull()
    expect(button('Leave the wager')).toBeVisible()
  })

  it('says what becomes of a round that waits', async () => {
    server[CLAIM] = ok(inRound('waiting', 7))
    await visit('/claims/RAIN#details')
    await click('Leave the wager')
    expect(await dialog()).toHaveTextContent('You do not take part in the round that waits.')
    expect(await dialog()).toHaveTextContent('Too few people are left then, so the round ends.')
  })

  it('says nothing about a round that the user has declined', async () => {
    server[CLAIM] = ok(inRound('out', 7))
    await visit('/claims/RAIN#details')
    await click('Leave the wager')
    expect(await dialog()).not.toHaveTextContent('the round that waits')
  })

  it('says why it is not possible now', async () => {
    const own = inRound('waiting', 5)
    server[CLAIM] = ok({ ...own, may: { ...own.may, leave: false, manageRound: true } })
    await visit('/claims/RAIN#details')
    expect(await screen.findByText(/first start the round that waits/)).toBeVisible()
    expect(button('Leave the wager')).toBeNull()
  })

  it('shows the present state if the wager has changed', async () => {
    await visit('/claims/RAIN#details')
    await click('Leave the wager')
    server[LEAVE] = refused(409, 'conflict', 'It has changed.')
    server[CLAIM] = ok({ ...inRound('waiting', 7), version: 9 })
    await userEvent.click(within(await dialog()).getByRole('button', { name: 'Leave' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('decide again')
    expect(button('Leave the wager')).toBeVisible()
  })

  it('tells the others, and does not count on that person for a new round', async () => {
    server[CLAIM] = ok(WITHOUT_CHAU)
    await visit('/claims/RAIN#details')
    expect(await screen.findByText('Has left the wager')).toBeVisible()
    await click('More')
    await click('New round')
    expect(screen.getByText(/Chau left the wager, and will not be asked/)).toBeVisible()
    expect(screen.queryByText(/asked to take part/)).toBeNull()
  })
})

describe('the list', () => {
  const summary = (text: string, left: boolean) => ({
    ...{ id: text.replace(' ', '-'), text, expectedOn: null, others: ['Chau'], usernames: [null] },
    ...{ outcomes: WAGER.outcomes, probabilities: [7000, 3000], updatedAt: 1, result: null },
    ...{ stakes: 'eur', payout: null, score: null, waiting: false, asked: false, hasBet: true },
    ...{ mayWithdraw: false, shared: true, left, proposals: [] },
  })

  it('has those that the user has left only under "Left"', async () => {
    server['GET /api/claims?kind=wagers'] = ok({
      claims: [summary('It rains', true), summary('It snows', false)],
    })
    await visit('/claims?kind=wagers')
    expect(await screen.findByRole('link', { name: /It snows/ })).toBeVisible()
    await click('All')
    expect(screen.queryByRole('link', { name: /It rains/ })).toBeNull()
    await click('Left')
    expect(screen.getByRole('link', { name: /It rains/ })).toBeVisible()
    expect(screen.queryByRole('link', { name: /It snows/ })).toBeNull()
  })

  it('has no such view for predictions', async () => {
    server['GET /api/claims?kind=predictions'] = ok({ claims: [] })
    await visit('/claims#left')
    expect(await screen.findByText(/no open predictions/)).toBeVisible()
    expect(button('Left')).toBeNull()
  })
})
