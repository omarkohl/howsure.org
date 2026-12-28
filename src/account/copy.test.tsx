import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  logIn,
  ok,
  OMAR,
  refused,
  sent,
  server,
  startFakeServer,
  UNCHANGED,
  visit,
} from '../test/fakeServer'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'
import type { Claim } from './claims'
import { putWaiting } from './outbox'

/** An own copy of a wager, to which the log of the user moves */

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
    ...{ ...NO_ROUND_WAITS, copy: true, addEntry: true, addRound: false, edit: false },
    ...{ changeOutcomes: false, setResult: false, proposeResult: true, delete: false },
    ...{ changeText: false, proposeChange: true },
  },
}

const COPIED: Claim = {
  ...WAGER,
  logMovedTo: 'MINE',
  entries: WAGER.entries.slice(1),
  may: { ...WAGER.may, copy: false, addEntry: false },
}

const MINE: Claim = {
  ...WAGER,
  ...{ id: 'MINE', stakes: null, rounds: [], atRisk: 0, copyOf: 'RAIN' },
  participants: WAGER.participants.slice(0, 1),
  entries: [entry(4, 5, null, 7000), entry(5, 5, null, 8000)],
  may: {
    ...{ ...WAGER.may, copy: false, addRound: true, edit: true, setResult: true, delete: true },
    ...{ proposeResult: false, proposeChange: false, changeText: true },
  },
}

/** The bet in a copy that has become a wager */
const BET = {
  stakes: 'eur',
  participants: WAGER.participants,
  rounds: WAGER.rounds,
  entries: [...MINE.entries, ...WAGER.entries.slice(1)],
}

const CLAIM = 'GET /api/claims/RAIN'
const COPY = 'POST /api/claims/RAIN/copy'

const click = async (name: string) => userEvent.click(await screen.findByRole('button', { name }))
const dialog = () => screen.findByRole('dialog')
const confirm = async (name: string) =>
  userEvent.click(within(await dialog()).getByRole('button', { name }))

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server[CLAIM] = ok(WAGER)
  server['GET /api/claims/MINE'] = ok(MINE)
  return stop
})

describe('making a copy', () => {
  it('says what it means, and opens it', async () => {
    server[COPY] = ok({ id: 'MINE' })
    await visit('/claims/RAIN#details')
    await click('Make my own copy')
    expect(await dialog()).toHaveTextContent('Your numbers and notes go along')
    expect(await dialog()).toHaveTextContent('The wager stays here')
    await confirm('Make a copy')
    expect(await screen.findByText('This is your own copy. Only you see it.')).toBeVisible()
    expect(window.location.pathname).toBe('/claims/MINE')
    expect(screen.getByRole('link', { name: 'Open the wager' })).toHaveAttribute(
      'href',
      '/claims/RAIN'
    )
  })

  it('makes only one if the answer is lost', async () => {
    server[COPY] = refused(500, 'internal', 'Something went wrong on the server.')
    await visit('/claims/RAIN#details')
    await click('Make my own copy')
    await confirm('Make a copy')
    expect(await screen.findByText(/Something went wrong/)).toBeVisible()
    server[COPY] = ok({ id: 'MINE' })
    await click('Make my own copy')
    await confirm('Make a copy')
    await screen.findByText('This is your own copy. Only you see it.')
    const keys = sent(COPY).map(body => (body as { key: string }).key)
    expect(keys).toHaveLength(2)
    expect(keys[0]).toBe(keys[1])
  })

  it('shows the copy of another device', async () => {
    server[COPY] = refused(409, 'log_moved', 'You have made a copy of this.')
    await visit('/claims/RAIN#details')
    await click('Make my own copy')
    server[CLAIM] = ok(COPIED)
    await confirm('Make a copy')
    expect(await screen.findByRole('link', { name: 'Open my copy' })).toHaveAttribute(
      'href',
      '/claims/MINE'
    )
    expect(screen.queryByRole('button', { name: 'Make my own copy' })).toBeNull()
  })

  it('waits for what is not sent yet', async () => {
    putWaiting({
      ...{ key: 'k', owner: OMAR.key, madeAt: Date.now() },
      change: { kind: 'numbers', claim: WAGER, body: { probabilities: [6000, 4000], note: '' } },
      problem: { code: 'conflict', message: 'Changed' },
    })
    await visit('/claims/RAIN#details')
    await screen.findByRole('button', { name: 'Propose a change' })
    expect(screen.queryByRole('button', { name: 'Make my own copy' })).toBeNull()
  })
})

describe('after that', () => {
  it('leads from the wager to the copy, and takes no private numbers', async () => {
    server[CLAIM] = ok(COPIED)
    await visit('/claims/RAIN')
    expect(await screen.findByText(/only the copy counts for your score/)).toBeVisible()
    expect(screen.getByRole('button', { name: 'Resolve' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Add a private entry' })).toBeNull()
  })

  it('says where the score is', async () => {
    const rounds = COPIED.rounds.map(r => ({
      ...r,
      participants: r.participants.map(p => ({ ...p, brier: 0.5, payout: 0 })),
    }))
    server[CLAIM] = ok({
      ...{ ...COPIED, rounds },
      result: { outcome: 1, knownOn: '2026-10-12', knownAt: STARTED + 99, setAt: 0, madeAt: null },
    })
    await visit('/claims/RAIN')
    expect(
      await screen.findByText('Your score is in your own copy, once that has a result.')
    ).toBeVisible()
  })

  const BACK = /What you did not enter here goes back to the wager/
  const messageOnDelete = async (claim: Claim, kind: string) => {
    server['GET /api/claims/MINE'] = ok(claim)
    await visit('/claims/MINE#details')
    await click(`Delete ${kind}`)
    return dialog()
  }

  it('says what becomes of the numbers before the copy is deleted', async () => {
    expect(await messageOnDelete(MINE, 'prediction')).toHaveTextContent(BACK)
  })

  it('says it also if the copy is a wager by now', async () => {
    const message = await messageOnDelete({ ...MINE, ...BET }, 'wager')
    expect(message).toHaveTextContent('who pays whom will be gone')
    expect(message).toHaveTextContent(BACK)
  })

  it('says that nothing goes back if there is a further copy', async () => {
    const message = await messageOnDelete({ ...MINE, ...BET, logMovedTo: 'NEXT' }, 'wager')
    expect(message).toHaveTextContent('Your own numbers and notes stay in the copy')
    expect(message).not.toHaveTextContent(BACK)
  })
})
