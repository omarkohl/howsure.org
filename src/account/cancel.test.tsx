import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  connect,
  logIn,
  ok,
  refused,
  sent,
  server,
  startFakeServer,
  UNCHANGED,
  visit,
} from '../test/fakeServer'
import { NO_ROUND_WAITS, NOT_SHARED, OPEN } from '../test/noRound'
import type { Claim } from './claims'
import { newsOf, settlementsOf, settlementsWithout } from './proposals'

/** To cancel a round, all with an account in it have to agree */

const STARTED = Date.parse('2026-10-10T12:00:00Z') / 1000
const LATER = 4_000_000_000
const entry = (id: number, participant: number, round: number, yes: number) => ({
  ...{ id, participant, round, note: '', createdAt: STARTED, madeAt: null, mayDelete: false },
  probabilities: [yes, 10_000 - yes],
})
const round = (number: number, people: number[], maxBet: number): Claim['rounds'][number] => ({
  ...{ number, createdAt: STARTED, revealedAt: STARTED, counts: true },
  ...{ cancelledAt: null, mayCancel: true },
  participants: people.map(participant => ({ participant, maxBet, brier: null, payout: null })),
})

/** Omar, Chau and Devi in the first round, Omar and Chau in the second */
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
    { id: 8, kind: 'account', name: 'Devi', username: 'devi', leftAt: null },
  ],
  entries: [
    ...[entry(11, 5, 1, 8000), entry(12, 7, 1, 3000), entry(13, 8, 1, 5000)],
    ...[entry(14, 5, 2, 9000), entry(15, 7, 2, 2000)],
  ],
  rounds: [round(1, [5, 7, 8], 1000), round(2, [5, 7], 500)],
  atRisk: 1500,
  ...{ waiting: null, result: null, score: null, settlements: [], proposals: [] },
  may: {
    ...{ ...NO_ROUND_WAITS, addEntry: true, addRound: false, edit: true, changeOutcomes: false },
    ...{ setResult: false, proposeResult: true, delete: false },
  },
}

/** `agrees`: of Omar */
const toCancel = (agrees: boolean | null, proposer = 7): Claim => ({
  ...WAGER,
  version: 4,
  rounds: WAGER.rounds.map(r => ({ ...r, mayCancel: false })),
  proposals: [
    {
      ...{ id: 1, kind: 'cancel', proposer, createdAt: STARTED, madeAt: null },
      voters: [
        { participant: 5, agrees, silentUntil: null },
        { participant: 7, agrees: proposer === 7 ? true : null, silentUntil: null },
      ],
      ...{ result: null, round: 2, change: null, share: null, endsAt: LATER },
    },
  ],
})

const CANCELLED: Claim = {
  ...WAGER,
  version: 5,
  atRisk: 1000,
  rounds: [
    WAGER.rounds[0],
    { ...WAGER.rounds[1], counts: false, cancelledAt: STARTED + 100, mayCancel: false },
  ],
}

const CLAIM = 'GET /api/claims/RAIN'
const PROPOSE = 'POST /api/claims/RAIN/proposals'
const VOTE = 'PUT /api/claims/RAIN/proposals/1/vote'

const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }))
const dialog = () => screen.findByRole('dialog')
const confirm = async (name: string) =>
  userEvent.click(within(await dialog()).getByRole('button', { name }))
const card = (name: string) => screen.findByRole('region', { name })
const openRounds = async () => userEvent.click(await screen.findByRole('tab', { name: 'Rounds' }))
const comeBack = () => act(() => void document.dispatchEvent(new Event('visibilitychange')))

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server[CLAIM] = ok(WAGER)
  return stop
})

describe('proposing to cancel a round', () => {
  it('starts from the round and says who has to agree and what is left', async () => {
    await visit('/claims/RAIN')
    await openRounds()
    await click('Cancel round 2')
    const question = await dialog()
    expect(question).toHaveTextContent('Cancel round 2?')
    expect(question).toHaveTextContent('needs a yes of Chau within 7 days')
    expect(question).toHaveTextContent('In round 2, you and Chau bet up to 5.00 € each.')
    expect(question).toHaveTextContent('You risk at most 10.00 € in this wager then')
    server[PROPOSE] = ok(toCancel(true, 5))
    await confirm('Propose it')
    expect(await screen.findByText(/^You propose to cancel round 2\./)).toBeVisible()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    expect(sent(PROPOSE)).toMatchObject([{ kind: 'cancel', round: 2, version: 3 }])
    expect(await screen.findByText(/It is proposed to cancel this round/)).toBeVisible()
    expect(screen.getByText(/First all have to decide whether to cancel round 2/)).toBeVisible()
  })

  it('happens at once if nobody else in the round has an account', async () => {
    const guest = { ...WAGER.participants[1], kind: 'guest' as const, username: null }
    const [first] = WAGER.rounds
    const claim = {
      ...WAGER,
      participants: [WAGER.participants[0], guest],
      entries: WAGER.entries.slice(0, 2),
      rounds: [{ ...first, participants: first.participants.slice(0, 2) }],
      atRisk: 1000,
    }
    server[CLAIM] = ok(claim)
    await visit('/claims/RAIN')
    await openRounds()
    await click('Cancel round 1')
    expect(await dialog()).toHaveTextContent('It is cancelled at once')
    expect(await dialog()).toHaveTextContent('You risk nothing in this wager then.')
    server[PROPOSE] = ok({
      ...claim,
      version: 4,
      atRisk: 0,
      rounds: [{ ...claim.rounds[0], counts: false, cancelledAt: LATER, mayCancel: false }],
    })
    await confirm('Cancel it for good')
    expect(await screen.findByText('The bet is cancelled.')).toBeVisible()
    expect(screen.queryByRole('button', { name: /^Cancel round/ })).toBeNull()
  })

  it('names what goes and who pays then after the result', async () => {
    const finished = {
      ...WAGER,
      result: { outcome: 1, knownOn: '2026-12-01', knownAt: LATER, setAt: LATER, madeAt: null },
      rounds: [
        {
          ...WAGER.rounds[0],
          participants: [
            { participant: 5, maxBet: 1000, brier: 800, payout: 500 },
            { participant: 7, maxBet: 1000, brier: 9800, payout: -400 },
            { participant: 8, maxBet: 1000, brier: 5000, payout: -100 },
          ],
        },
        {
          ...WAGER.rounds[1],
          participants: [
            { participant: 5, maxBet: 500, brier: 200, payout: 300 },
            { participant: 7, maxBet: 500, brier: 12800, payout: -300 },
          ],
        },
      ],
      settlements: [
        { ...OPEN, id: 1, from: 7, to: 5, amount: 700 },
        { ...OPEN, id: 2, from: 8, to: 5, amount: 100 },
      ],
    }
    server[CLAIM] = ok(finished)
    await visit('/claims/RAIN')
    await openRounds()
    await click('Cancel round 2')
    const list = within(await dialog()).getByRole('list', { name: 'What goes' })
    expect(list).toHaveTextContent('You win 3.00 €Chau loses 3.00 €')
    const pays = within(await dialog()).getByRole('list', { name: 'Who would have to pay' })
    expect(pays).toHaveTextContent('Chau pays you 4.00 €Devi pays you 1.00 €')
    expect(settlementsWithout(finished, finished.rounds[0])).toEqual([
      { from: 7, to: 5, amount: 300 },
    ])
  })

  it('shows how the wager is now if it has changed, and sends nothing again', async () => {
    await visit('/claims/RAIN')
    await openRounds()
    await click('Cancel round 1')
    server[PROPOSE] = refused(409, 'conflict')
    server[CLAIM] = ok(toCancel(null))
    await confirm('Propose it')
    expect(await screen.findByRole('alert')).toHaveTextContent('decide again')
    expect(await screen.findByText(/^Chau proposes to cancel round 2/)).toBeVisible()
    expect(sent(PROPOSE)).toHaveLength(1)
  })

  it('needs a connection', async () => {
    const { unmount } = await visit('/claims/RAIN')
    await openRounds()
    await screen.findByRole('button', { name: 'Cancel round 2' })
    unmount()
    connect(false)
    await visit('/claims/RAIN')
    await openRounds()
    await screen.findByText(/^Round 2/)
    expect(screen.queryByRole('button', { name: /^Cancel round/ })).toBeNull()
  })
})

describe('a round that somebody wants to cancel', () => {
  it('can be cancelled by the last one, who sees what goes', async () => {
    server[CLAIM] = ok(toCancel(null))
    await visit('/claims/RAIN')
    const proposal = await card('Chau proposes to cancel round 2')
    expect(proposal).toHaveTextContent('You: no answer yet')
    expect(proposal).toHaveTextContent('Silence does not count')
    await click('Agree')
    expect(await dialog()).toHaveTextContent('so it is cancelled at once. You cannot undo this.')
    expect(await dialog()).toHaveTextContent('You risk at most 10.00 € in this wager then')
    server[VOTE] = ok(CANCELLED)
    await confirm('Agree')
    expect(await screen.findByText('Round 2 is cancelled.')).toBeVisible()
    expect(sent(VOTE)).toMatchObject([{ agree: true }])
  })

  it('stays after one no', async () => {
    server[CLAIM] = ok(toCancel(null))
    await visit('/claims/RAIN')
    await click('I do not agree')
    expect(await dialog()).toHaveTextContent('Your no ends the proposal, and round 2 counts')
    server[VOTE] = ok({ ...WAGER, version: 5 })
    await confirm('I do not agree')
    expect(await screen.findByText('Round 2 is not cancelled: the proposal is over.')).toBeVisible()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('is not up to somebody who is not in it', async () => {
    const claim = toCancel(null)
    claim.proposals[0].voters[0].participant = 8
    server[CLAIM] = ok(claim)
    await visit('/claims/RAIN')
    expect(await card('Chau proposes to cancel round 2')).toHaveTextContent(
      'Only those in the round decide.'
    )
    expect(screen.queryByRole('button', { name: 'Agree' })).toBeNull()
  })

  it('counts if somebody proposes a result, which the form says', async () => {
    server[CLAIM] = ok(toCancel(null))
    await visit('/claims/RAIN')
    await click('Propose the result')
    expect(await screen.findByText(/That ends with your proposal: round 2 counts/)).toBeVisible()
  })

  it('is news on an open page', async () => {
    await visit('/claims/RAIN')
    await screen.findByRole('tab', { name: 'Rounds' })
    server[CLAIM] = ok(toCancel(null))
    comeBack()
    expect(await screen.findByText('Chau proposes to cancel round 2.')).toBeVisible()
    expect(newsOf(toCancel(true, 5), CANCELLED)).toBe('Round 2 is cancelled.')
    expect(newsOf(CANCELLED, CANCELLED)).toBeNull()
  })
})

describe('a cancelled round', () => {
  it('is there with its numbers, and nobody pays for it', async () => {
    server[CLAIM] = ok(CANCELLED)
    await visit('/claims/RAIN')
    expect(await screen.findByText(/Round 2 is cancelled: nobody pays/)).toBeVisible()
    // The numbers of the round that counts
    expect(screen.getAllByText(/80%/).length).toBeGreaterThan(0)
    expect(screen.queryByText(/Only you see it/)).toBeNull()
    await openRounds()
    expect(await screen.findByText(/^Round 2/)).toHaveTextContent('cancelled')
    expect(screen.getByRole('button', { name: 'Cancel round 1' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Cancel round 2' })).toBeNull()
  })

  it('pays nothing, whatever happens', () => {
    const yes = { outcome: 1, knownOn: '2026-12-01', knownAt: LATER, allRounds: false }
    const first = { ...WAGER, rounds: WAGER.rounds.slice(0, 1) }
    expect(settlementsOf(CANCELLED, yes)).toEqual(settlementsOf(first, yes))
    expect(settlementsOf(CANCELLED, yes)).not.toEqual(settlementsOf(WAGER, yes))
  })
})

describe('the start page', () => {
  const summary = (id: string, text: string, voted: boolean) => ({
    ...{
      id,
      text,
      expectedOn: null,
      outcomes: WAGER.outcomes,
      others: ['Chau'],
      usernames: [null],
    },
    ...{ probabilities: [9000, 1000], updatedAt: STARTED, result: null, stakes: 'eur' },
    ...{
      payout: null,
      score: null,
      waiting: false,
      asked: false,
      hasBet: true,
      mayWithdraw: false,
      shared: true,
      left: false,
    },
    proposals: [{ kind: 'cancel', disputed: false, voted }],
  })

  it('asks those who have not answered', async () => {
    server['GET /api/tasks'] = ok({
      ...{
        invitations: [],
        rounds: [],
        results: [],
        latest: [],
        payments: { toGet: 0, toPay: 0, forOthers: 0 },
        hasClaims: true,
      },
      proposals: [summary('RAIN', 'It rains', false), summary('SNOW', 'It snows', true)],
    })
    await visit('/')
    const asked = await card('Do you agree?')
    expect(asked).toHaveTextContent('It rains')
    expect(asked).toHaveTextContent('Your answer is missing')
    const waits = await card('Waiting for others to agree')
    expect(waits).toHaveTextContent('It snows')
    expect(waits).toHaveTextContent('Cancelling proposed')
  })
})
