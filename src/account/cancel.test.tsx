import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  openMore,
  choose,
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
import { newsOf, settlementsOf, settlementsWithoutBet } from './proposals'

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
  entries: [entry(11, 5, 1, 9000), entry(12, 7, 1, 2000)],
  rounds: [round(1, [5, 7], 500)],
  atRisk: 500,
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
      ...{ result: null, round: 1, change: null, share: null, link: null, endsAt: LATER },
    },
  ],
})

const CANCELLED: Claim = {
  ...WAGER,
  version: 5,
  atRisk: 0,
  rounds: [{ ...WAGER.rounds[0], counts: false, cancelledAt: STARTED + 100, mayCancel: false }],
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
const openRounds = async () => userEvent.click(await screen.findByRole('button', { name: 'Log' }))
const comeBack = () => act(() => void document.dispatchEvent(new Event('visibilitychange')))

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server[CLAIM] = ok(WAGER)
  return stop
})

describe('proposing to cancel a round', () => {
  it('starts from the round and says who has to agree and what is left', async () => {
    await visit('/wagers/RAIN')
    await openRounds()
    await choose('Cancel the wager')
    const question = await dialog()
    expect(question).toHaveTextContent('Cancel the wager?')
    expect(question).toHaveTextContent('needs a yes of Chau within 7 days')
    expect(question).toHaveTextContent('You and Chau bet up to 5.00 € each.')
    server[PROPOSE] = ok(toCancel(true, 5))
    await confirm('Propose it')
    expect(await screen.findByText(/^You propose to cancel the wager\./)).toBeVisible()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    expect(sent(PROPOSE)).toMatchObject([{ kind: 'cancel', round: 1, version: 3 }])
    await openMore()
    expect(await screen.findByText(/First all have to decide whether to cancel/)).toBeVisible()
  })

  it('happens at once if nobody else in the round has an account', async () => {
    const guest = { ...WAGER.participants[1], kind: 'guest' as const, username: null }
    const claim = {
      ...WAGER,
      participants: [WAGER.participants[0], guest],
    }
    server[CLAIM] = ok(claim)
    await visit('/wagers/RAIN')
    await openRounds()
    await choose('Cancel the wager')
    expect(await dialog()).toHaveTextContent('It is cancelled at once')
    server[PROPOSE] = ok({
      ...claim,
      version: 4,
      atRisk: 0,
      rounds: [{ ...claim.rounds[0], counts: false, cancelledAt: LATER, mayCancel: false }],
    })
    await confirm('Cancel it for good')
    expect(await screen.findByText('The wager is cancelled.')).toBeVisible()
    expect(screen.queryByRole('button', { name: /^Cancel the wager/ })).toBeNull()
  })

  it('names what goes and who pays then after the result', async () => {
    const finished = {
      ...WAGER,
      result: { outcome: 1, knownOn: '2026-12-01', knownAt: LATER, setAt: LATER, madeAt: null },
      rounds: [
        {
          ...WAGER.rounds[0],
          participants: [
            { participant: 5, maxBet: 500, brier: 200, payout: 300 },
            { participant: 7, maxBet: 500, brier: 12800, payout: -300 },
          ],
        },
      ],
      settlements: [{ ...OPEN, id: 1, from: 7, to: 5, amount: 300 }],
    }
    server[CLAIM] = ok(finished)
    await visit('/wagers/RAIN')
    await openRounds()
    await choose('Cancel the wager')
    const list = within(await dialog()).getByRole('list', { name: 'What goes' })
    expect(list).toHaveTextContent('You win 3.00 €Chau loses 3.00 €')
    expect(await dialog()).toHaveTextContent('After that:Nobody has to pay.')
    expect(settlementsWithoutBet(finished)).toEqual([])
  })

  it('shows how the wager is now if it has changed, and sends nothing again', async () => {
    await visit('/wagers/RAIN')
    await openRounds()
    await choose('Cancel the wager')
    server[PROPOSE] = refused(409, 'conflict')
    server[CLAIM] = ok(toCancel(null))
    await confirm('Propose it')
    expect(await screen.findByRole('alert')).toHaveTextContent('decide again')
    expect((await screen.findAllByText(/^Chau proposes to cancel the wager/))[0]).toBeVisible()
    expect(sent(PROPOSE)).toHaveLength(1)
  })

  it('needs a connection', async () => {
    const { unmount } = await visit('/wagers/RAIN')
    await openRounds()
    await openMore()
    await screen.findByRole('button', { name: 'Cancel the wager' })
    unmount()
    connect(false)
    await visit('/wagers/RAIN')
    await openRounds()
    await screen.findByText(/^Wager ·/)
    await openMore()
    expect(screen.queryByRole('button', { name: /^Cancel the wager/ })).toBeNull()
  })
})

describe('a round that somebody wants to cancel', () => {
  it('can be cancelled by the last one, who sees what goes', async () => {
    server[CLAIM] = ok(toCancel(null))
    await visit('/wagers/RAIN')
    const proposal = await card('Chau proposes to cancel the wager')
    expect(proposal).toHaveTextContent('Silence does not count')
    expect(proposal).toHaveTextContent('is cancelled at once, and you cannot undo this')
    server[VOTE] = ok(CANCELLED)
    await click('Agree')
    expect(await screen.findByText('The wager is cancelled.')).toBeVisible()
    expect(sent(VOTE)).toMatchObject([{ agree: true }])
  })

  it('stays after one no', async () => {
    server[CLAIM] = ok(toCancel(null))
    await visit('/wagers/RAIN')
    expect(await card('Chau proposes to cancel the wager')).toHaveTextContent(
      'If you do not agree, everything stays as it is.'
    )
    server[VOTE] = ok({ ...WAGER, version: 5 })
    await click('I do not agree')
    expect(
      await screen.findByText('The wager is not cancelled: the proposal is over.')
    ).toBeVisible()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('counts if somebody proposes a result, which the form says', async () => {
    server[CLAIM] = ok(toCancel(null))
    await visit('/wagers/RAIN')
    await click('See the whole wager')
    await click('Resolve')
    expect(await screen.findByText(/That ends with your proposal: the wager counts/)).toBeVisible()
  })

  it('is news on an open page', async () => {
    await visit('/wagers/RAIN')
    await screen.findByRole('button', { name: 'Log' })
    server[CLAIM] = ok(toCancel(null))
    comeBack()
    expect(await screen.findByText('Chau proposes to cancel the wager.')).toBeVisible()
    expect(newsOf(toCancel(true, 5), CANCELLED)).toBe('The wager is cancelled.')
    expect(newsOf(CANCELLED, CANCELLED)).toBeNull()
  })
})

describe('a cancelled round', () => {
  it('is there with its numbers, and nobody pays for it', async () => {
    server[CLAIM] = ok(CANCELLED)
    await visit('/wagers/RAIN')
    expect(await screen.findByText(/Nobody pays anything for it/)).toBeVisible()
    expect(screen.getAllByText(/90%/).length).toBeGreaterThan(0)
    expect(screen.queryByText(/Only you see it/)).toBeNull()
    await openRounds()
    expect(await screen.findByText(/^Wager ·/)).toHaveTextContent('cancelled')
    await openMore()
    expect(screen.queryByRole('button', { name: 'Cancel the wager' })).toBeNull()
  })

  it('pays nothing, whatever happens', () => {
    const yes = { outcome: 1, knownOn: '2026-12-01', knownAt: LATER, allRounds: false }
    expect(settlementsOf(CANCELLED, yes)).toEqual([])
    expect(settlementsOf(WAGER, yes)).toHaveLength(1)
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
      invited: [],
    },
    ...{ probabilities: [9000, 1000], updatedAt: STARTED, result: null, stakes: 'eur' },
    ...{
      payout: null,
      score: null,
      waiting: false,

      hasBet: true,
      bets: [],

      shared: true,
      left: false,
      seenBy: null,
    },
    proposals: [{ kind: 'cancel', disputed: false, voted }],
  })

  it('asks those who have not answered', async () => {
    server['GET /api/tasks'] = ok({
      ...{
        invitations: [],
        groupInvitations: [],
        notices: [],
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
    const waits = await card('Open')
    expect(waits).toHaveTextContent('It snows')
    expect(waits).toHaveTextContent('Cancelling proposed')
  })
})
