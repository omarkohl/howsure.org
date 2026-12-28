import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  connect,
  heading,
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
import { newsOf, settlementsOf } from './proposals'

/** The result of a wager on which others have a say */

const LATER = 4_000_000_000
const STARTED = Date.parse('2026-10-10T12:00:00Z') / 1000
const entry = (id: number, participant: number, round: number, yes: number) => ({
  ...{ id, participant, round, note: '', createdAt: STARTED, madeAt: null, mayDelete: false },
  probabilities: [yes, 10_000 - yes],
})

/** Omar says 80%, Chau 30%, each bets 10 €. */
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
  entries: [entry(11, 5, 1, 8000), entry(12, 7, 1, 3000)],
  rounds: [
    {
      ...{
        number: 1,
        createdAt: STARTED,
        revealedAt: STARTED,
        counts: true,
        cancelledAt: null,
        mayCancel: false,
      },
      participants: [5, 7].map(participant => ({
        ...{ participant, maxBet: 1000, brier: null, payout: null },
      })),
    },
  ],
  ...{ waiting: null, result: null, score: null, settlements: [], proposals: [] },
  may: {
    ...{ ...NO_ROUND_WAITS, addEntry: true, addRound: false, edit: true, changeOutcomes: false },
    ...{ setResult: false, proposeResult: true, delete: false },
  },
}

type Vote = [agrees: boolean | null, silentUntil?: number | null]
/** `votes`: of Omar and of Chau */
const proposed = (
  votes: [Vote, Vote],
  {
    by = 7,
    id = 1,
    rest = {},
    of = WAGER,
  }: Partial<Record<'by' | 'id', number>> & {
    rest?: Partial<Claim['proposals'][number]['result']>
    of?: Claim
  } = {}
): Claim => ({
  ...of,
  version: of.version + 1,
  proposals: [
    {
      ...{ id, kind: 'result', proposer: by, createdAt: STARTED, madeAt: null },
      ...{ round: null, change: null, share: null, endsAt: null },
      voters: votes.map(([agrees, silentUntil = null], i) => ({
        ...{ participant: [5, 7][i], agrees, silentUntil },
      })),
      result: { outcome: 1, knownOn: '2026-12-01', knownAt: LATER, allRounds: false, ...rest },
    },
  ],
  may: { ...of.may, proposeResult: votes.some(([agrees]) => agrees === false) },
})

/** Yes: Chau pays Omar. 0.98 - 0.08 = 0.9, of which one half counts */
const FINISHED: Claim = {
  ...WAGER,
  version: 9,
  rounds: [
    {
      ...WAGER.rounds[0],
      participants: [
        { participant: 5, maxBet: 1000, brier: 800, payout: 450 },
        { participant: 7, maxBet: 1000, brier: 9800, payout: -450 },
      ],
    },
  ],
  result: { ...{ outcome: 1, knownOn: '2026-12-01', knownAt: LATER, setAt: LATER }, madeAt: null },
  settlements: [{ ...OPEN, id: 1, from: 7, to: 5, amount: 450 }],
}

const CLAIM = 'GET /api/claims/RAIN'
const PROPOSE = 'POST /api/claims/RAIN/proposals'
const VOTE = 'PUT /api/claims/RAIN/proposals/1/vote'
const WITHDRAW = 'DELETE /api/claims/RAIN/proposals/1'

const button = (name: string | RegExp) => screen.queryByRole('button', { name })
const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }))
const dialog = () => screen.findByRole('dialog')
const confirm = async (name: string) =>
  userEvent.click(within(await dialog()).getByRole('button', { name }))
const card = (name: string) => screen.findByRole('region', { name })
const says = (text: string | RegExp) => screen.findByText(text)
const follows = () => screen.findByRole('region', { name: 'What follows' })
/** Back in the app: the page looks again. */
const comeBack = () => act(() => void document.dispatchEvent(new Event('visibilitychange')))

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server[CLAIM] = ok(WAGER)
  return stop
})

describe('what follows from a result', () => {
  const yes = { outcome: 1, knownOn: '2026-12-01' }

  it('is what the rounds pay together, without the late ones', () => {
    const second = { ...WAGER.rounds[0], number: 2, revealedAt: STARTED + 1000 }
    const claim = {
      ...WAGER,
      rounds: [WAGER.rounds[0], second],
      // The other way round, for the same amount
      entries: [...WAGER.entries, entry(13, 5, 2, 3000), entry(14, 7, 2, 8000)],
    }
    const settled = (knownAt: number, allRounds: boolean) =>
      settlementsOf(claim, { ...yes, knownAt, allRounds })
    expect(settled(LATER, false)).toEqual([])
    expect(settled(STARTED, false)).toEqual([{ from: 7, to: 5, amount: 450 }])
    expect(settled(STARTED, true)).toEqual([])
    expect(settled(STARTED - 1, false)).toEqual([])
  })

  it('is nothing without a valid result', () => {
    expect(settlementsOf(WAGER, { ...yes, outcome: null, allRounds: true })).toEqual([])
  })
})

describe('proposing', () => {
  it('shows who pays whom before anything is sent', async () => {
    server[PROPOSE] = ok(proposed([[true], [null, LATER]], { by: 5 }))
    await visit('/claims/RAIN')
    await click('Resolve')
    await heading('Resolve')
    await click('Propose')
    expect(await screen.findByRole('alert')).toHaveTextContent('Choose what happened.')
    await click('Yes')
    expect(await follows()).toHaveTextContent('Chau pays you 4.50 €')
    await click('No')
    expect(await follows()).toHaveTextContent('You pay Chau 5.50 €')
    await click('No valid result')
    expect(await follows()).toHaveTextContent('Nobody has to pay')
    await click('Yes')
    expect(screen.getByText(/does not answer for 7 days agrees too/)).toBeVisible()
    expect(sent(PROPOSE)).toEqual([])
    await click('Propose')
    expect(await card('You propose a result')).toBeVisible()
    const [body] = sent(PROPOSE) as { version: number; result: object }[]
    expect(body.version).toBe(3)
    expect(body.result).toMatchObject({ outcome: 1, allRounds: false })
    expect(body.result).not.toHaveProperty('knownAt')
    expect(await says(new RegExp('You propose the result “Yes”'))).toBeVisible()
    expect(await heading('It rains')).toHaveFocus()
  })

  it('leaves the choice about a wager that started after the result was known', async () => {
    server[PROPOSE] = ok(proposed([[true], [null]], { by: 5 }))
    await visit('/claims/RAIN#propose')
    await click('Yes')
    await click('Another day')
    const day = screen.getByLabelText('Known since')
    await userEvent.clear(day)
    await userEvent.type(day, '2026-10-01')
    expect(await follows()).toHaveTextContent(/started on 10 Oct 2026.*it would not count/)
    expect(await follows()).toHaveTextContent('Nobody has to pay')
    expect(screen.getByText(/does not answer for 7 days agrees too/)).toBeVisible()
    await click('Count it all the same')
    expect(screen.getByText(/silence does not count, as the wager would count/)).toBeVisible()
    expect(await follows()).toHaveTextContent('Chau pays you 4.50 €')
    expect(await follows()).toHaveTextContent('It would count all the same')
    await click('Propose')
    await card('You propose a result')
    expect(sent(PROPOSE)).toMatchObject([
      { result: { outcome: 1, knownOn: '2026-10-01', allRounds: true } },
    ])
  })

  it('keeps the choice without a connection, after a reload too, and sends nothing later', async () => {
    const { unmount } = await visit('/claims/RAIN#propose')
    await click('Yes')
    server[PROPOSE] = 'offline'
    await click('Propose')
    expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
    expect(localStorage.length).toBe(1) // the account
    unmount()
    await visit('/claims/RAIN#propose')
    expect(await screen.findByRole('button', { name: 'Yes' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  it('takes the same key again, and another one for something else', async () => {
    server[PROPOSE] = refused(500, 'internal')
    await visit('/claims/RAIN#propose')
    await click('Yes')
    await click('Propose')
    await screen.findByRole('alert')
    await click('Propose')
    await waitFor(() => expect(sent(PROPOSE)).toHaveLength(2))
    await click('No')
    await click('Propose')
    await waitFor(() => expect(sent(PROPOSE)).toHaveLength(3))
    const keys = (sent(PROPOSE) as { key: string }[]).map(({ key }) => key)
    expect(keys[0]).toBe(keys[1])
    expect(keys[2]).not.toBe(keys[0])
  })

  it('gives way to somebody who was faster, and says that nothing was sent', async () => {
    await visit('/claims/RAIN#propose')
    await click('Yes')
    server[PROPOSE] = refused(409, 'result_proposed')
    server[CLAIM] = ok(proposed([[null, LATER], [true]], { rest: { outcome: 2 } }))
    await click('Propose')
    expect(await card('Chau proposes a result')).toHaveTextContent('You pay Chau')
    expect(
      await says(
        new RegExp('Chau proposes the result “No”. What you have chosen in the form is not sent.')
      )
    ).toBeVisible()
    expect(sent(PROPOSE)).toHaveLength(1)
  })

  it('shows another disputed proposal in the form before it takes its place', async () => {
    server[CLAIM] = ok(proposed([[false], [true]]))
    await visit('/claims/RAIN')
    await click('Propose something else')
    expect(await screen.findByText(/Chau proposes “Yes”, and not all agree/)).toBeVisible()
    await click('No valid result')
    server[PROPOSE] = refused(409, 'conflict')
    server[CLAIM] = ok(proposed([[true], [false]], { by: 5, id: 2, rest: { outcome: 2 } }))
    await click('Propose')
    expect(await screen.findByRole('alert')).toHaveTextContent('has changed in the meantime')
    expect(screen.getByText(/You propose “No”, and not all agree/)).toBeVisible()
    expect(button('No valid result')).toHaveAttribute('aria-pressed', 'true')
    expect(sent(PROPOSE)).toHaveLength(1)
  })
})

describe('a proposal of somebody else', () => {
  it('says only what follows, until when silence counts, and takes the answer at once', async () => {
    server[CLAIM] = ok(proposed([[null, LATER], [true]]))
    server[VOTE] = ok(FINISHED)
    await visit('/claims/RAIN')
    const proposal = await card('Chau proposes a result')
    expect(proposal).toHaveTextContent('Chau pays you 4.50 €')
    expect(proposal).toHaveTextContent(/If you do not answer.*counts as a yes after .* 2096/)
    expect(proposal).toHaveTextContent('with your yes, it counts at once')
    expect(button('Resolve')).toBeNull()
    expect(button('Log')).toBeNull()
    expect(sent(VOTE)).toEqual([])
    await click('Agree')
    expect(await card('Result')).toHaveTextContent('Chau pays you 4.50 €')
    expect(sent(VOTE)).toEqual([{ key: expect.any(String), agree: true }])
    expect(await says(new RegExp('The result counts now: Yes.'))).toBeVisible()
    expect(await heading('It rains')).toHaveFocus()
  })

  it('shows the whole wager on request, and asks there before the yes', async () => {
    server[CLAIM] = ok(proposed([[null, LATER], [true]]))
    server[VOTE] = ok(FINISHED)
    await visit('/claims/RAIN')
    await click('See the whole wager')
    expect(await heading('It rains')).toHaveFocus()
    const proposal = await card('Chau proposes a result')
    expect(proposal).toHaveTextContent('Chau: agrees')
    expect(proposal).toHaveTextContent(/You: no answer yet.*counts as a yes after .* 2096/)
    expect(screen.getByText('Your answer is missing')).toBeVisible()
    await click('Agree')
    expect(await dialog()).toHaveTextContent('Agree to “Yes”?')
    expect(await dialog()).toHaveTextContent('it counts at once')
    await confirm('Agree')
    await card('Result')
    expect(sent(VOTE)).toHaveLength(1)
  })

  it('does not put a new question under the finger of the user', async () => {
    server[CLAIM] = ok(proposed([[null, LATER], [true]]))
    await visit('/claims/RAIN')
    await card('Chau proposes a result')
    const other = proposed([[null, LATER], [true]], { id: 2, rest: { outcome: 2 } })
    server[CLAIM] = ok({ ...other, version: 5 })
    comeBack()
    expect(await heading('It rains')).toBeVisible()
    await click('Agree')
    expect(await dialog()).toHaveTextContent('Agree to “No”?')
    expect(sent(VOTE)).toEqual([])
  })

  it('needs an answer if silence does not count', async () => {
    server[CLAIM] = ok(proposed([[null], [true]]))
    await visit('/claims/RAIN')
    expect(await card('Chau proposes a result')).toHaveTextContent('It needs your answer')
  })

  it('can be disputed, and the vote can change', async () => {
    server[CLAIM] = ok(proposed([[null, LATER], [true]]))
    server[VOTE] = ok(proposed([[false], [true]]))
    await visit('/claims/RAIN')
    await click('See the whole wager')
    await click('I do not agree')
    expect(await dialog()).toHaveTextContent('everybody in it sees that you do not agree')
    await confirm('I do not agree')
    const proposal = await card('Chau proposes a result')
    await waitFor(() => expect(proposal).toHaveTextContent('Disputed.'))
    expect(screen.getByText('Result disputed')).toBeVisible()
    expect(proposal).toHaveTextContent('You: do not agree')
    expect(button('Propose something else')).toBeVisible()
    server[VOTE] = ok(FINISHED)
    await click('I agree now')
    await confirm('Agree')
    await card('Result')
    expect(sent(VOTE)).toMatchObject([{ agree: false }, { agree: true }])
  })

  it('is not agreed to if another one has taken its place under the open question', async () => {
    server[CLAIM] = ok(proposed([[null, LATER], [true]]))
    server[VOTE] = refused(410, 'proposal_over')
    await visit('/claims/RAIN')
    await click('See the whole wager')
    await click('Agree')
    const other = proposed([[null, LATER], [true]], { id: 2, rest: { outcome: 2 } })
    server[CLAIM] = ok(other)
    comeBack()
    await waitFor(() => expect(sent(CLAIM)).toHaveLength(2))
    // The question is still about what was seen
    expect(await dialog()).toHaveTextContent('Agree to “Yes”?')
    await confirm('Agree')
    expect(await screen.findByRole('alert')).toHaveTextContent('decide again')
    expect(sent(VOTE)).toHaveLength(1)
    expect(await card('Chau proposes a result')).toHaveTextContent('You pay Chau')
    expect(button('Agree')).toBeVisible()
  })

  it('shows the news without a reload', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    server[CLAIM] = ok(proposed([[true], [null, LATER]], { by: 5 }))
    await visit('/claims/RAIN')
    await card('You propose a result')
    server[CLAIM] = ok(proposed([[true], [false]], { by: 5 }))
    await act(() => vi.advanceTimersByTimeAsync(20_000))
    expect(await screen.findByText('Chau does not agree.')).toBeVisible()
  })

  it('is answered anew after the answer has changed in another tab', async () => {
    const keys = () => (sent(VOTE) as { key: string }[]).map(({ key }) => key)
    server[CLAIM] = ok(proposed([[null, LATER], [true]]))
    server[VOTE] = ok(proposed([[false], [true]]))
    await visit('/claims/RAIN')
    await click('See the whole wager')
    await click('I do not agree')
    await confirm('I do not agree')
    await says('You do not agree.')
    server[CLAIM] = ok({ ...proposed([[true], [true]]), version: 5 })
    comeBack()
    await says('You agree.')
    await click('I do not agree any more')
    await confirm('I do not agree')
    await waitFor(() => expect(sent(VOTE)).toHaveLength(2))
    expect(new Set(keys()).size).toBe(2)
  })

  it('takes the same key after a lost answer, but not if the claim has changed since', async () => {
    const keys = () => (sent(VOTE) as { key: string }[]).map(({ key }) => key)
    server[CLAIM] = ok(proposed([[null, LATER], [true]]))
    server[VOTE] = 'offline'
    await visit('/claims/RAIN')
    await click('See the whole wager')
    for (const n of [1, 2]) {
      await click('I do not agree')
      await confirm('I do not agree')
      await waitFor(() => expect(sent(VOTE)).toHaveLength(n))
      expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
    }
    expect(keys()[0]).toBe(keys()[1])
    server[CLAIM] = ok({ ...proposed([[null, LATER], [true]]), version: 7 })
    comeBack()
    // What has failed is over: the page shows the present state
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    await click('I do not agree')
    await confirm('I do not agree')
    await waitFor(() => expect(sent(VOTE)).toHaveLength(3))
    expect(keys()[2]).not.toBe(keys()[0])
  })

  it('says so if the answer did not count, as the first try had arrived', async () => {
    server[CLAIM] = ok(proposed([[null, LATER], [true]]))
    server[VOTE] = ok(proposed([[true], [false]])) // changed in another tab since then
    await visit('/claims/RAIN')
    await click('See the whole wager')
    await click('I do not agree')
    await confirm('I do not agree')
    expect(await screen.findByRole('alert')).toHaveTextContent('decide again')
    expect(await card('Chau proposes a result')).toHaveTextContent('You: agree')
  })

  it('has no buttons without a connection', async () => {
    server[CLAIM] = ok(proposed([[null, LATER], [true]]))
    const { unmount } = await visit('/claims/RAIN')
    await card('Chau proposes a result')
    unmount()
    connect(false)
    await visit('/claims/RAIN')
    await card('Chau proposes a result')
    expect(button('Agree')).toBeNull()
    expect(screen.getByText(/need one to propose something/)).toBeVisible()
  })

  it('says why if the connection is gone, and sends nothing later', async () => {
    server[CLAIM] = ok(proposed([[null, LATER], [true]]))
    server[VOTE] = 'offline'
    await visit('/claims/RAIN')
    await click('See the whole wager')
    await click('Agree')
    await confirm('Agree')
    expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
    server[VOTE] = ok(FINISHED)
    comeBack()
    await waitFor(() => expect(sent(CLAIM).length).toBeGreaterThan(1))
    expect(sent(VOTE)).toHaveLength(1)
  })
})

it('withdraws an own proposal after a question', async () => {
  server[CLAIM] = ok(proposed([[true], [null, LATER]], { by: 5 }))
  server[WITHDRAW] = ok(WAGER)
  await visit('/claims/RAIN')
  await click('Withdraw the proposal')
  await confirm('Withdraw')
  expect(await screen.findByText('The proposal is withdrawn.')).toBeVisible()
  expect(button('Resolve')).toBeVisible()
})

describe('a confirmed result', () => {
  it('goes on counting until all agree to a correction', async () => {
    server[CLAIM] = ok(FINISHED)
    server[PROPOSE] = ok(proposed([[true], [null]], { of: FINISHED, by: 5, rest: { outcome: 2 } }))
    await visit('/claims/RAIN')
    await click('More')
    await click('Correct the result')
    expect(await screen.findByText(/The present result is “Yes”/)).toBeVisible()
    expect(screen.getByText(/silence does not count, as this changes a result/)).toBeVisible()
    await click('No')
    await click('Propose')
    expect(await card('You propose another result')).toHaveTextContent('You pay Chau 5.50 €')
    expect(await card('You propose another result')).toHaveTextContent('present result below')
    expect(await card('Result')).toHaveTextContent('Chau pays you 4.50 €')
  })

  it('says why a wager does not count', async () => {
    const [round] = WAGER.rounds
    server[CLAIM] = ok({
      ...{ ...FINISHED, settlements: [], rounds: [{ ...round, counts: false }] },
    })
    await visit('/claims/RAIN')
    expect(await screen.findByText(/10\.00 € each does not count: it started on/)).toBeVisible()
    expect(screen.queryByRole('table')).toBeNull()
  })
})

describe('the news between two states of the page', () => {
  it('names what others have done', () => {
    const open = proposed([[null, LATER], [true]])
    expect(newsOf(WAGER, open)).toBe('Chau proposes the result “Yes”.')
    expect(newsOf(open, open)).toBeNull()
    expect(newsOf(open, WAGER)).toBe('The proposal is withdrawn.')
    expect(newsOf(open, FINISHED)).toBe('The result counts now: Yes.')
    expect(newsOf(WAGER, FINISHED)).toBe('The result counts now: Yes.')
  })
})
