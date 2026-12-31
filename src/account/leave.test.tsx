import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  openMore,
  choose,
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
}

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
    await visit('/wagers/RAIN?view=details')
    await choose('Leave the wager')
    expect(await dialog()).toHaveTextContent('What you bet stays valid')
    expect(await dialog()).toHaveTextContent('still asked whether you agree to a result')
    await userEvent.click(within(await dialog()).getByRole('button', { name: 'Leave' }))

    expect(await screen.findByText('You have left the wager.')).toBeVisible()
    expect(sent(LEAVE)).toEqual([{ version: 3 }])
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    expect(screen.getByText(/You have left this wager/)).toBeVisible()
    await openMore()
    expect(button('Leave the wager')).toBeNull()

    await click('Come back')
    expect(await screen.findByText('You are back in the wager.')).toBeVisible()
    expect(screen.queryByText(/You have left this wager/)).toBeNull()
    await openMore()
    expect(button('Leave the wager')).toBeVisible()
  })

  it('shows the present state if the wager has changed', async () => {
    await visit('/wagers/RAIN?view=details')
    await choose('Leave the wager')
    server[LEAVE] = refused(409, 'conflict', 'It has changed.')
    server[CLAIM] = ok({ ...WAGER, version: 9 })
    await userEvent.click(within(await dialog()).getByRole('button', { name: 'Leave' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('decide again')
    await openMore()
    expect(button('Leave the wager')).toBeVisible()
  })

  it('still lets the user answer a question, from the whole wager', async () => {
    const VOTE = 'PUT /api/claims/RAIN/proposals/1/vote'
    const proposal: Claim['proposals'][number] = {
      ...{ id: 1, kind: 'result', proposer: 7, createdAt: STARTED, madeAt: null },
      ...{ round: null, change: null, share: null, link: null, endsAt: null },
      voters: [
        { participant: 5, agrees: null, silentUntil: null },
        { participant: 7, agrees: true, silentUntil: null },
      ],
      result: { outcome: 1, knownOn: '2026-12-01', knownAt: STARTED, allRounds: false },
    }
    server[CLAIM] = ok({ ...LEFT, proposals: [proposal] })
    server[VOTE] = ok({ ...LEFT, version: 6 })
    await visit('/wagers/RAIN')
    expect(await screen.findByText(/You have left this wager/)).toBeVisible()
    await click('Answer the question')
    await click('Agree')
    expect(sent(VOTE)).toHaveLength(1)
  })

  it('tells the others', async () => {
    server[CLAIM] = ok(WITHOUT_CHAU)
    await visit('/wagers/RAIN?view=details')
    expect(await screen.findByText('Has left the wager')).toBeVisible()
  })
})

describe('the list', () => {
  const summary = (text: string, left: boolean) => ({
    ...{ id: text.replace(' ', '-'), text, expectedOn: null, others: ['Chau'], usernames: [null] },
    ...{
      invited: [],
      outcomes: WAGER.outcomes,
      probabilities: [7000, 3000],
      updatedAt: 1,
      result: null,
    },
    ...{ stakes: 'eur', payout: null, score: null, waiting: false, hasBet: true, bets: [] },
    ...{ shared: true, left, proposals: [] },
  })

  it('has those that the user has left only where they look for them', async () => {
    server['GET /api/claims?kind=wagers'] = ok({
      claims: [summary('It rains', true), summary('It snows', false)],
    })
    await visit('/wagers')
    expect(await screen.findByRole('link', { name: /It snows/ })).toBeVisible()
    await click('All')
    expect(screen.queryByRole('link', { name: /It rains/ })).toBeNull()
    await click('More filters')
    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Whose' }),
      'those that I have left'
    )
    expect(screen.getByRole('link', { name: /It rains/ })).toBeVisible()
    expect(screen.queryByRole('link', { name: /It snows/ })).toBeNull()
  })
})
