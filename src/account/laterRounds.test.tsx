import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { logIn, ok, sent, server, startFakeServer, UNCHANGED, visit } from '../test/fakeServer'
import { NO_ROUND_WAITS } from '../test/noRound'
import type { Claim } from './claims'

/** Another round of a wager, which Chau has proposed */

const STARTED = 1_790_000_000
const entry = (id: number, participant: number, round: number, yes: number) => ({
  ...{ id, participant, round, note: '', createdAt: STARTED, madeAt: null, mayDelete: false },
  probabilities: [yes, 10_000 - yes],
})

const ASKED: Claim = {
  ...{ id: 'RAIN', text: 'It rains', details: '', expectedOn: null, createdAt: STARTED },
  ...UNCHANGED,
  version: 4,
  stakes: 'eur',
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [
    { id: 5, kind: 'you', name: 'omar', username: 'omar' },
    { id: 7, kind: 'account', name: 'Chau', username: 'chau' },
    { id: 8, kind: 'account', name: 'Devi', username: 'devi' },
  ],
  entries: [entry(11, 5, 1, 8000), entry(12, 7, 1, 3000), entry(13, 8, 1, 4000)],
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
      participants: [5, 7, 8].map(participant => ({
        ...{ participant, maxBet: 1000, brier: null, payout: null },
      })),
    },
  ],
  ...{ result: null, score: null, settlements: [], proposals: [] },
  waiting: {
    ...{ number: 2, proposer: 7, createdAt: STARTED + 1000 },
    people: [
      { participant: 5, state: 'waiting', maxBet: null },
      { participant: 7, state: 'ready', maxBet: null },
      { participant: 8, state: 'out', maxBet: null },
    ],
    invitations: [{ id: 1, label: 'Bo', state: 'waiting', token: null, expiresAt: null }],
    startsAfter: null,
  },
  may: {
    ...{ ...NO_ROUND_WAITS, addEntry: true, addRound: false, edit: true, changeOutcomes: false },
    ...{ setResult: false, proposeResult: true, delete: false, answer: true, leaveRound: true },
  },
}
const OVER: Claim = {
  ...ASKED,
  ...{ version: 5, waiting: null },
  may: { ...ASKED.may, answer: false, leaveRound: false, proposeRound: true },
}
const answered = (claim: Claim): Claim => ({
  ...claim,
  version: 5,
  entries: [...claim.entries, entry(20, 5, 2, 9000)],
  waiting: {
    ...claim.waiting!,
    people: claim.waiting!.people.map(p =>
      p.participant === 5 ? { ...p, state: 'ready', maxBet: 500 } : p
    ),
  },
})

const CLAIM = 'GET /api/claims/RAIN'
const ANSWER = 'PUT /api/claims/RAIN/rounds/2/answer'
const LEAVE = 'DELETE /api/claims/RAIN/rounds/2/answer?version=4'

const click = async (name: string) => userEvent.click(await screen.findByRole('button', { name }))
const dialog = () => screen.findByRole('dialog')
const comeBack = () => act(() => void document.dispatchEvent(new Event('visibilitychange')))

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server[CLAIM] = ok(ASKED)
  return stop
})

describe('another round that waits', () => {
  it('tells who has answered, who has not, and who does not take part', async () => {
    await visit('/claims/RAIN')
    const round = await screen.findByRole('region', { name: 'Waiting for you and Bo' })
    const said = within(round)
      .getAllByRole('listitem')
      .map(item => item.textContent)
    expect(said).toEqual([
      'BoNo numbers yet',
      expect.stringMatching(/^You.*No numbers yet$/),
      expect.stringMatching(/^Chau.*Ready, numbers hidden$/),
      expect.stringMatching(/^Devi.*Not taking part$/),
    ])
    expect(within(round).queryByText(/change your own numbers/)).toBeNull()
  })

  it('takes the first answer, starting from the last numbers', async () => {
    await visit('/claims/RAIN')
    await click('Take part in this round')
    expect(
      await screen.findByText(/Who takes part: Chau \(ready\), you, Bo \(no numbers yet\)/)
    ).toBeVisible()
    expect(screen.getByText(/The others see that you take part/)).toBeVisible()
    const amount = screen.getByLabelText('You bet at most')
    await userEvent.clear(amount)
    await userEvent.type(amount, '5')
    server[ANSWER] = ok(answered(ASKED))
    await click('Save')
    expect(await screen.findByRole('button', { name: 'Change my numbers' })).toBeVisible()
    expect(sent(ANSWER)).toMatchObject([
      { version: 4, own: { probabilities: [8000, 2000], maxBet: 500 }, guests: [] },
    ])
  })

  it('goes on without the user, who stays in the wager', async () => {
    await visit('/claims/RAIN')
    await click('Do not take part')
    expect(await dialog()).toHaveTextContent('goes on waiting for the others')
    const people = ASKED.waiting!.people.map(p =>
      p.participant === 5 ? { ...p, state: 'out' as const } : p
    )
    server[LEAVE] = ok({
      ...ASKED,
      version: 5,
      waiting: { ...ASKED.waiting!, people },
      may: { ...ASKED.may, leaveRound: false },
    })
    await userEvent.click(within(await dialog()).getByRole('button', { name: 'Do not take part' }))
    expect(await screen.findByText('You do not take part in this round.')).toBeVisible()
    expect(screen.getByRole('region', { name: 'Waiting for Bo' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Take part in this round' })).toBeVisible()
  })

  it('says that it ends or starts without the user', async () => {
    const people = ASKED.waiting!.people
    const alone = { ...ASKED, waiting: { ...ASKED.waiting!, invitations: [] } }
    server[CLAIM] = ok(alone)
    await visit('/claims/RAIN')
    await click('Do not take part')
    expect(await dialog()).toHaveTextContent('the round ends. Earlier rounds stay as they are.')
    await userEvent.click(within(await dialog()).getByRole('button', { name: 'Cancel' }))

    const two = people.map(p => (p.participant === 8 ? { ...p, state: 'ready' as const } : p))
    server[CLAIM] = ok({ ...alone, version: 5, waiting: { ...alone.waiting, people: two } })
    comeBack()
    await screen.findByRole('region', { name: 'Waiting for you' })
    await expect.poll(() => screen.queryByText('Not taking part')).toBeNull()
    await click('Do not take part')
    expect(await dialog()).toHaveTextContent('the round starts at once')
  })

  it.each([
    [OVER, 'The new round has not started. Earlier rounds stay as they are.'],
    [
      {
        ...OVER,
        entries: [...OVER.entries, ...[5, 7, 8].map(p => entry(20 + p, p, 2, 5000))],
        rounds: [...OVER.rounds, { ...OVER.rounds[0], number: 2 }],
      },
      'The new round has started.',
    ],
  ])('tells what has become of it', async (now, news) => {
    await visit('/claims/RAIN')
    await screen.findByRole('region', { name: 'Waiting for you and Bo' })
    server[CLAIM] = ok(now)
    comeBack()
    expect(await screen.findByText(news)).toBeVisible()
  })

  it('says that somebody has proposed one', async () => {
    server[CLAIM] = ok(OVER)
    await visit('/claims/RAIN')
    await screen.findByRole('button', { name: 'Propose the result' })
    server[CLAIM] = ok({ ...ASKED, version: 6 })
    comeBack()
    expect(await screen.findByText(/^There is a new round\./)).toBeVisible()
  })

  it('does not hide that a result is proposed', async () => {
    server[CLAIM] = ok({
      ...ASKED,
      proposals: [
        {
          ...{ id: 1, kind: 'result', proposer: 7, createdAt: STARTED, madeAt: null },
          ...{ round: null, endsAt: null },
          voters: [
            { participant: 5, agrees: null, silentUntil: null },
            { participant: 7, agrees: true, silentUntil: null },
            { participant: 8, agrees: null, silentUntil: null },
          ],
          result: { outcome: 1, knownOn: '2026-12-01', knownAt: 4_000_000_000, allRounds: false },
        },
      ],
      may: { ...ASKED.may, proposeResult: false, answer: false, leaveRound: false },
    } satisfies Claim)
    await visit('/claims/RAIN')
    expect(await screen.findByRole('button', { name: 'Agree' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Take part in this round' })).toBeNull()
  })

  it('tells whoever joins for it that there were others', async () => {
    const [you, ...others] = ASKED.participants
    const joined = answered({
      ...ASKED,
      ...{ entries: [], rounds: [], participants: [you, ...others] },
    })
    server[CLAIM] = ok({ ...joined, waiting: { ...joined.waiting!, number: 3 } })
    await visit('/claims/RAIN')
    expect(
      await screen.findByText(/There were 2 rounds before this one\. You see them after the start/)
    ).toBeVisible()
  })

  it('does not start for two days after a result was proposed', async () => {
    const waiting = { ...ASKED.waiting!, invitations: [], startsAfter: 4_000_000_000 }
    server[CLAIM] = ok({ ...ASKED, waiting })
    await visit('/claims/RAIN')
    expect(await screen.findByText(/does not start before 2 Oct 2096/)).toBeVisible()
    await click('Do not take part')
    expect(await dialog()).toHaveTextContent('The round goes on waiting.')
  })

  it('can be withdrawn by others only when the server says so', async () => {
    await visit('/claims/RAIN')
    await screen.findByText(/everybody in an earlier round can withdraw it/)
    expect(screen.queryByRole('button', { name: 'Withdraw the round' })).toBeNull()
    server[CLAIM] = ok({ ...ASKED, may: { ...ASKED.may, withdrawRound: true } })
    comeBack()
    await click('Withdraw the round')
    server['DELETE /api/claims/RAIN/rounds/2?version=4'] = ok(OVER)
    await userEvent.click(within(await dialog()).getByRole('button', { name: 'Withdraw' }))
    expect(await screen.findByText(/^The new round has not started/)).toBeVisible()
  })

  it('says that the numbers of the guests go with those of the user', async () => {
    const mine = answered(ASKED)
    server[CLAIM] = ok({
      ...mine,
      version: 4,
      participants: [...mine.participants, { id: 9, kind: 'guest', name: 'Baani', username: null }],
      entries: [...mine.entries, entry(21, 9, 2, 1000)],
      waiting: {
        ...mine.waiting!,
        people: [...mine.waiting!.people, { participant: 9, state: 'ready', maxBet: 500 }],
      },
    })
    await visit('/claims/RAIN')
    await click('Do not take part any more')
    expect(await dialog()).toHaveTextContent(
      'The numbers that you have entered for Baani are deleted'
    )
  })
})
