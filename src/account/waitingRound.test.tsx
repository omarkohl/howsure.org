import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  connect,
  delayed,
  logIn,
  ok,
  sent,
  server,
  startFakeServer,
  UNCHANGED,
  visit,
} from '../test/fakeServer'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'
import type { Claim } from './claims'

/** Other numbers for a wager that waits for Bo. Omar has joined it, like Chau and Devi */

const STARTED = 1_790_000_000
const entry = (id: number, participant: number, round: number | null, yes: number) => ({
  ...{ id, participant, round, note: '', createdAt: STARTED, madeAt: null, mayDelete: false },
  probabilities: [yes, 10_000 - yes],
})

const WAITS: Claim = {
  ...NOT_SHARED,
  ...{ id: 'RAIN', text: 'It rains', details: '', expectedOn: null, createdAt: STARTED },
  ...UNCHANGED,
  ...{ version: 4, stakes: 'eur' },
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [
    { id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null },
    { id: 7, kind: 'account', name: 'Chau', username: 'chau', leftAt: null },
    { id: 8, kind: 'account', name: 'Devi', username: 'devi', leftAt: null },
  ],
  entries: [entry(11, 5, 1, 8000)],
  ...{ rounds: [], atRisk: 0, result: null, score: null, settlements: [], proposals: [] },
  waiting: {
    ...{ number: 1, createdAt: STARTED },
    people: [
      { participant: 5, maxBet: 1000 },
      { participant: 7, maxBet: null },
      { participant: 8, maxBet: null },
    ],
    invitations: [
      {
        id: 1,
        label: 'Bo',
        name: 'Bo',
        state: 'waiting',
        byUsername: false,
        token: null,
        expiresAt: null,
      },
    ],
  },
  may: {
    ...{ ...NO_ROUND_WAITS, addEntry: true, addRound: false, edit: false, changeOutcomes: false },
    ...{ setResult: false, delete: false, answer: true, leaveRound: true, addGuests: false },
  },
}
const OVER: Claim = {
  ...WAITS,
  ...{ version: 5, waiting: null },
  may: { ...WAITS.may, answer: false, leaveRound: false, proposeResult: true },
}

const CLAIM = 'GET /api/claims/RAIN'
const ANSWER = 'PUT /api/claims/RAIN/rounds/1/answer'

const click = async (name: string) => userEvent.click(await screen.findByRole('button', { name }))
const own = { probabilities: [9000, 1000], note: '', maxBet: 500 }

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server[CLAIM] = ok(WAITS)
  return stop
})

describe('answered without a connection', () => {
  const answer = async (open: string, yes: string) => {
    await click(open)
    const number = await screen.findByRole('spinbutton', { name: 'Your probability for Yes' })
    await userEvent.type(number, `{Control>}a{/Control}${yes}`)
    const amount = screen.getByLabelText('You bet at most')
    await userEvent.type(amount, '{Control>}a{/Control}5')
    await click('Save')
  }
  const waiting = () => screen.findByRole('region', { name: 'Waiting to be sent' })
  const HAS_STARTED: Claim = {
    ...OVER,
    version: 6,
    rounds: [
      {
        ...{ number: 1, createdAt: STARTED, revealedAt: STARTED, counts: true },
        ...{ cancelledAt: null, mayCancel: false },
        participants: [5, 7, 8].map(participant => ({
          ...{ participant, maxBet: 1000, brier: null, payout: null },
        })),
      },
    ],
    entries: [...OVER.entries, ...[5, 7, 8].map(p => entry(20 + p, p, 1, 5000))],
  }

  it('sends only the last answer, which starts from the one before', async () => {
    await visit('/wagers/RAIN')
    await screen.findByRole('button', { name: 'Change my numbers' })
    connect(false)
    await answer('Change my numbers', '90')
    expect(await waiting()).toHaveTextContent('Yes 90%')
    await click('Change my numbers')
    expect(await screen.findByRole('spinbutton', { name: 'Your probability for Yes' })).toHaveValue(
      90
    )
    expect(screen.getByLabelText('You bet at most')).toHaveValue(5)
    await click('Cancel')
    await answer('Change my numbers', '10')
    expect(await waiting()).toHaveTextContent('Yes 10%')
    expect(await waiting()).not.toHaveTextContent('Yes 90%')
    server[ANSWER] = ok(HAS_STARTED)
    connect(true)
    await expect.poll(() => screen.queryByRole('region', { name: 'Waiting to be sent' })).toBeNull()
    expect(sent(ANSWER)).toMatchObject([{ version: 4, own: { probabilities: [1000, 9000] } }])
  })

  it('says that an answer is too late if the one on its way has started the round', async () => {
    const first = delayed(HAS_STARTED)
    await visit('/wagers/RAIN')
    await screen.findByRole('button', { name: 'Change my numbers' })
    connect(false)
    await answer('Change my numbers', '90')
    server[ANSWER] = first.answer
    connect(true)
    await expect.poll(() => sent(ANSWER)).toHaveLength(1)
    await answer('Change my numbers', '10')
    server[CLAIM] = ok(HAS_STARTED)
    await first.arrive()
    const refusal = await screen.findByRole('region', { name: 'Not saved' })
    expect(refusal).toHaveTextContent('Yes 10%')
    expect(refusal).toHaveTextContent('The wager has started or ended')
    expect(sent(ANSWER)).toHaveLength(1)
  })

  it('does not keep other changes from being sent if one cannot be', async () => {
    const change = { kind: 'answer', claim: OVER, body: { own, guests: [] } }
    const stuck = { key: 'k1', owner: 'key-of-omar', madeAt: 1, change }
    const hail = { kind: 'numbers', claim: { ...OVER, id: 'HAIL' }, body: { note: '' } }
    const broken = { ...stuck, key: 'k2', madeAt: 2, change: hail }
    server['POST /api/claims/HAIL/entries'] = { status: 500, body: null } // not from our server
    const snow = { ...OVER, id: 'SNOW', text: 'It snows' }
    const body = { probabilities: [5000, 5000], note: '' }
    const later = {
      ...stuck,
      key: 'k3',
      madeAt: 3,
      change: { kind: 'numbers', claim: snow, body },
    }
    for (const item of [stuck, broken, later]) {
      localStorage.setItem(`howsure.waiting.${item.key}`, JSON.stringify(item))
    }
    server['POST /api/claims/SNOW/entries'] = ok(snow)
    await visit('/stats')
    await expect.poll(() => sent('POST /api/claims/SNOW/entries')).toHaveLength(1)
    const problem = (key: string) =>
      JSON.parse(localStorage.getItem(`howsure.waiting.${key}`)!).problem
    expect(problem('k1')).toMatchObject({ code: 'round_over' })
    expect(problem('k2')).toBeUndefined() // it is tried again
  })
})

it('lets only the owner answer for guests, who can stop or begin', async () => {
  const guest = (id: number, name: string) => ({
    ...{ id, name, kind: 'guest' as const, username: null, leftAt: null },
  })
  const claim: Claim = {
    ...WAITS,
    participants: [...WAITS.participants, guest(9, 'Baani'), guest(10, 'Nora')],
    entries: [...WAITS.entries, entry(14, 10, null, 7000), entry(21, 9, 1, 1000)],
    waiting: {
      ...WAITS.waiting!,
      people: [...WAITS.waiting!.people, { participant: 9, maxBet: 1000 }],
    },
  }
  server[CLAIM] = ok(claim)
  const { unmount } = await visit('/wagers/RAIN?view=answer')
  await screen.findByRole('heading', { name: 'Change my numbers' })
  expect(screen.queryByRole('group', { name: 'Nora' })).toBeNull()
  unmount()

  server[CLAIM] = ok({ ...claim, may: { ...claim.may, addGuests: true } })
  server[ANSWER] = ok({ ...claim, version: 6 })
  await visit('/wagers/RAIN?view=answer')
  await click('Baani: does not take part')
  await click('Nora: takes part')
  await click('Save')
  expect(await screen.findByText('Saved.')).toBeVisible()
  expect(sent(ANSWER)).toMatchObject([
    { guests: [{ participant: 10, probabilities: [7000, 3000], maxBet: 1000 }], without: [9] },
  ])
})

it('says what has become of it', async () => {
  await visit('/wagers/RAIN')
  await screen.findByRole('region', { name: 'Waiting for Bo' })
  server[CLAIM] = ok(OVER)
  act(() => void document.dispatchEvent(new Event('visibilitychange')))
  expect(await screen.findByText(/^The wager has not started/)).toBeVisible()
})
