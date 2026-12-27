import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  connect,
  delayed,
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

/** Another round of a wager, which Chau has proposed */

const STARTED = 1_790_000_000
const entry = (id: number, participant: number, round: number, yes: number) => ({
  ...{ id, participant, round, note: '', createdAt: STARTED, madeAt: null, mayDelete: false },
  probabilities: [yes, 10_000 - yes],
})

const ASKED: Claim = {
  ...NOT_SHARED,
  ...{ id: 'RAIN', text: 'It rains', details: '', expectedOn: null, createdAt: STARTED },
  ...UNCHANGED,
  version: 4,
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

const own = { probabilities: [9000, 1000], note: '', maxBet: 500 }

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
    await click('Take part')
    expect(await screen.findByRole('button', { name: 'Change my numbers' })).toBeVisible()
    expect(sent(ANSWER)).toMatchObject([
      { version: 4, own: { probabilities: [8000, 2000], maxBet: 500 }, guests: [] },
    ])
  })

  describe('answered without a connection', () => {
    const answer = async (open: string, yes: string) => {
      await click(open)
      const number = await screen.findByRole('spinbutton', { name: 'Your probability for Yes' })
      await userEvent.type(number, `{Control>}a{/Control}${yes}`)
      const amount = screen.getByLabelText('You bet at most')
      await userEvent.type(amount, '{Control>}a{/Control}5')
      await click('Take part')
    }
    const waiting = () => screen.findByRole('region', { name: 'Waiting to be sent' })
    const HAS_STARTED: Claim = {
      ...OVER,
      ...{ version: 6, rounds: [...OVER.rounds, { ...OVER.rounds[0], number: 2 }] },
      entries: [...OVER.entries, ...[5, 7, 8].map(p => entry(20 + p, p, 2, 5000))],
    }

    it('sends only the last answer, which starts from the one before', async () => {
      await visit('/claims/RAIN')
      await screen.findByRole('button', { name: 'Take part in this round' })
      connect(false)
      await answer('Take part in this round', '90')
      expect(await waiting()).toHaveTextContent('Yes 90%')
      await click('Take part in this round')
      expect(
        await screen.findByRole('spinbutton', { name: 'Your probability for Yes' })
      ).toHaveValue(90)
      expect(screen.getByLabelText('You bet at most')).toHaveValue(5)
      await click('Cancel')
      await answer('Take part in this round', '10')
      expect(await waiting()).toHaveTextContent('Yes 10%')
      expect(await waiting()).not.toHaveTextContent('Yes 90%')
      server[ANSWER] = ok(HAS_STARTED)
      connect(true)
      await expect
        .poll(() => screen.queryByRole('region', { name: 'Waiting to be sent' }))
        .toBeNull()
      expect(sent(ANSWER)).toMatchObject([{ version: 4, own: { probabilities: [1000, 9000] } }])
    })

    it('says that an answer is too late if the one on its way has started the round', async () => {
      const first = delayed(HAS_STARTED)
      await visit('/claims/RAIN')
      await screen.findByRole('button', { name: 'Take part in this round' })
      connect(false)
      await answer('Take part in this round', '90')
      server[ANSWER] = first.answer
      connect(true)
      await expect.poll(() => sent(ANSWER)).toHaveLength(1)
      await answer('Take part in this round', '10')
      server[CLAIM] = ok(HAS_STARTED)
      await first.arrive()
      const refusal = await screen.findByRole('region', { name: 'Not saved' })
      expect(refusal).toHaveTextContent('Yes 10%')
      expect(refusal).toHaveTextContent('The round has started or ended')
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

  it('counts the guests of the owner, for whom others do not speak', async () => {
    const guest = { id: 9, kind: 'guest' as const, name: 'Baani', username: null, leftAt: null }
    const people = [
      { participant: 5, state: 'waiting' as const, maxBet: null },
      { participant: 7, state: 'out' as const, maxBet: null },
      { participant: 9, state: 'ready' as const, maxBet: null },
      { participant: 8, state: 'ready' as const, maxBet: null },
    ]
    server[CLAIM] = ok({
      ...ASKED,
      participants: [...ASKED.participants, guest],
      waiting: { ...ASKED.waiting!, invitations: [], people },
      may: { ...ASKED.may, addGuests: false },
    })
    await visit('/claims/RAIN')
    await click('Do not take part')
    expect(await dialog()).toHaveTextContent('the round starts at once')
  })

  it('says what is at risk with it, also after only one round', async () => {
    server[CLAIM] = ok({ ...answered(ASKED), atRisk: 1500 })
    await visit('/claims/RAIN')
    expect(await screen.findByText(/With the round that waits, it is at most/)).toHaveTextContent(
      '15.00 €'
    )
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
    await screen.findByRole('button', { name: 'Resolve' })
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
          ...{ round: null, change: null, share: null, endsAt: null },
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
      participants: [
        ...mine.participants,
        { id: 9, kind: 'guest', name: 'Baani', username: null, leftAt: null },
      ],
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

describe('a new round', () => {
  const PROPOSE = 'POST /api/claims/RAIN/rounds'
  const FREE: Claim = {
    ...OVER,
    ...{ version: 4, atRisk: 1000 },
    entries: [...OVER.entries, entry(15, 5, 1, 9000)].map(e =>
      e.id === 15 ? { ...e, round: null } : e
    ),
  }
  const typeAmount = (amount: string) =>
    userEvent.type(screen.getByLabelText(/bets? at most$/), `{Control>}a{/Control}${amount}`)
  const status = () => screen.getAllByRole('status').map(s => s.textContent)

  beforeEach(() => {
    server[CLAIM] = ok(FREE)
  })

  it('starts from the last numbers, says who is asked and what is at risk in total', async () => {
    server[PROPOSE] = ok({ ...ASKED, waiting: { ...ASKED.waiting!, proposer: 5, invitations: [] } })
    await visit('/claims/RAIN')
    await click('More')
    await click('New round')
    expect(await screen.findByText(/^Chau and Devi are asked to take part/)).toBeVisible()
    expect(screen.getByText(/You risk at most.*already, in earlier rounds/)).toHaveTextContent(
      '10.00 €'
    )
    await click('Propose the round')
    expect(await screen.findByRole('alert')).toHaveTextContent('The amount must be')
    await typeAmount('5')
    expect(screen.getByText(/With this round, you risk at most/)).toHaveTextContent('15.00 €')
    await click('Propose the round')
    await screen.findByRole('region', { name: /^Waiting for/ })
    expect(sent(PROPOSE)).toEqual([
      { version: 4, key: expect.any(String), own, guests: [], invitations: [] },
    ])
  })

  it('offers nobody who takes part already, and keeps the new person when somebody is invited', async () => {
    const people = ['Chau', 'Eve'].map(name => ({ name, username: name.toLowerCase() }))
    server['GET /api/people'] = ok({ people })
    await visit('/claims/RAIN#round')
    await click('+ Another person')
    await click('+ Invite someone')
    expect(await screen.findByRole('button', { name: 'Eve (eve)' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Chau (chau)' })).toBeNull()
    expect(screen.getByLabelText('Name of the new person')).toBeVisible()
  })

  it('does not call it news that a round was cancelled before the user joined', async () => {
    const [you, ...others] = ASKED.participants
    server[CLAIM] = ok(
      answered({ ...ASKED, entries: [], rounds: [], participants: [you, ...others] })
    )
    await visit('/claims/RAIN')
    await screen.findByRole('region', { name: 'Waiting for Bo' })
    server[CLAIM] = ok({
      ...OVER,
      version: 6,
      rounds: [
        { ...OVER.rounds[0], cancelledAt: STARTED + 5 },
        { ...OVER.rounds[0], number: 2 },
      ],
      entries: [...OVER.entries, ...[5, 7, 8].map(p => entry(20 + p, p, 2, 5000))],
    })
    comeBack()
    expect(await screen.findByText('The new round has started.')).toBeVisible()
  })

  it('goes into the answer if somebody else was faster', async () => {
    await visit('/claims/RAIN#round')
    await screen.findByRole('heading', { name: 'New round: round 2' })
    await typeAmount('5')
    await userEvent.type(screen.getByLabelText('Why? (optional)'), 'Clouds')
    server[PROPOSE] = refused(409, 'round_waits')
    server[CLAIM] = ok({ ...ASKED, version: 5, atRisk: 1000 })
    await click('Propose the round')
    expect(await screen.findByText(/There is a round that waits already/)).toBeVisible()
    expect(sent(PROPOSE)).toHaveLength(1)
    await click('Take part in this round')
    expect(await screen.findByText(/^Chau asks you to take part in round 2/)).toBeVisible()
    expect(screen.getByLabelText('Why? (optional)')).toHaveValue('Clouds')
    expect(screen.getByLabelText('You bet at most')).toHaveValue(5)
    expect(screen.getByText(/With this round, you risk at most/)).toHaveTextContent('15.00 €')
    expect(sent(ANSWER)).toEqual([])
  })

  it('finds what an earlier try has made, whose answer was lost', async () => {
    await visit('/claims/RAIN#round')
    await screen.findByRole('heading', { name: 'New round: round 2' })
    await typeAmount('5')
    const mine = answered({ ...ASKED, waiting: { ...ASKED.waiting!, proposer: 5 } })
    server[PROPOSE] = refused(409, 'conflict')
    server[CLAIM] = ok({ ...mine, may: { ...mine.may, manageRound: true } })
    await click('Propose the round')
    expect(await screen.findByRole('region', { name: 'Waiting for Bo' })).toBeVisible()
    expect(status().join()).not.toMatch(/not sent/)
  })

  it('says that another one has started, before the user bets once more', async () => {
    await visit('/claims/RAIN#round')
    await screen.findByRole('heading', { name: 'New round: round 2' })
    await typeAmount('5')
    server[PROPOSE] = refused(409, 'conflict')
    server[CLAIM] = ok({
      ...FREE,
      ...{ version: 8, atRisk: 1400 },
      entries: [...FREE.entries, ...[5, 7, 8].map(p => entry(20 + p, p, 2, 5000))],
      rounds: [...FREE.rounds, { ...FREE.rounds[0], number: 2 }],
    })
    await click('Propose the round')
    expect(await screen.findByRole('alert')).toHaveTextContent(/Round 2 has started since/)
    expect(screen.getByRole('heading', { name: 'New round: round 3' })).toBeVisible()
    expect(screen.getByText(/With this round, you risk at most/)).toHaveTextContent('19.00 €')
    expect(sent(PROPOSE)).toHaveLength(1)
  })

  it('takes the guests who took part last, and new ones, at once', async () => {
    const guest = (id: number, name: string) => ({
      id,
      kind: 'guest' as const,
      name,
      username: null,
      leftAt: null,
    })
    const guestsOnly: Claim = {
      ...FREE,
      participants: [FREE.participants[0], guest(7, 'Baani'), guest(8, 'Devi')],
      rounds: [{ ...FREE.rounds[0], participants: FREE.rounds[0].participants.slice(0, 2) }],
    }
    server[CLAIM] = ok(guestsOnly)
    await visit('/claims/RAIN#round')
    expect(await screen.findByText('Devi does not take part.')).toBeVisible()
    expect(screen.getAllByLabelText('Baani’s probability for Yes')).toHaveLength(2)
    await click('+ Another person')
    const name = screen.getByLabelText('Name of the new person')
    await userEvent.type(name, 'devi')
    await typeAmount('5')
    await click('Start the round')
    expect(await screen.findByRole('alert')).toHaveTextContent('Two people have the same name')
    await userEvent.type(name, ' B.')
    server[PROPOSE] = ok({ ...guestsOnly, version: 5 })
    await click('Start the round')
    expect(await screen.findByText('The new round has started.')).toBeVisible()
    const guests = [
      { participant: 7, probabilities: [3000, 7000], maxBet: 500 },
      { name: 'devi B.', probabilities: [5000, 5000], maxBet: 500 },
    ]
    expect(sent(PROPOSE)).toMatchObject([{ own, guests, invitations: [] }])
  })

  it('needs somebody else', async () => {
    server[CLAIM] = ok({
      ...FREE,
      participants: [
        FREE.participants[0],
        { id: 7, kind: 'guest', name: 'Baani', username: null, leftAt: null },
      ],
      rounds: [{ ...FREE.rounds[0], participants: FREE.rounds[0].participants.slice(0, 2) }],
      entries: FREE.entries.filter(e => e.participant !== 8),
    })
    await visit('/claims/RAIN#round')
    await click('Baani: does not take part')
    await typeAmount('5')
    await click('Start the round')
    expect(await screen.findByRole('alert')).toHaveTextContent('Nobody else takes part')
    expect(sent(PROPOSE)).toEqual([])
  })
})

it('lets only the owner answer for guests, who can stop or begin', async () => {
  const mine = answered(ASKED)
  const guests = [9, 10].map(id => ({
    ...{
      id,
      kind: 'guest' as const,
      name: id === 9 ? 'Baani' : 'Nora',
      username: null,
      leftAt: null,
    },
  }))
  const waiting = { ...mine.waiting!, people: [...mine.waiting!.people] }
  waiting.people.push({ participant: 9, state: 'ready', maxBet: 500 })
  const claim: Claim = {
    ...mine,
    participants: [...mine.participants, ...guests],
    entries: [...mine.entries, entry(14, 10, 1, 7000), entry(21, 9, 2, 1000)],
    waiting,
  }
  server[CLAIM] = ok({ ...claim, may: { ...claim.may, addGuests: false } })
  const { unmount } = await visit('/claims/RAIN#answer')
  await screen.findByRole('heading', { name: 'Change my numbers' })
  expect(screen.queryByRole('group', { name: 'Nora' })).toBeNull()
  unmount()

  server[CLAIM] = ok(claim)
  server[ANSWER] = ok({ ...claim, version: 6 })
  await visit('/claims/RAIN#answer')
  await click('Baani: does not take part')
  await click('Nora: takes part')
  await click('Save')
  expect(await screen.findByText('Saved.')).toBeVisible()
  expect(sent(ANSWER)).toMatchObject([
    { guests: [{ participant: 10, probabilities: [7000, 3000], maxBet: 500 }], without: [9] },
  ])
})

it('shows each round with its bets, and the older ones of many only on demand', async () => {
  const rounds = [1, 2, 3].map(number => ({
    ...OVER.rounds[0],
    number,
    participants: [
      { participant: 5, maxBet: 1000, brier: 0.08, payout: 450 },
      { participant: 7, maxBet: number === 3 ? 2000 : 1000, brier: 0.98, payout: -450 },
    ].map(p => (number === 3 ? { ...p, brier: null, payout: null } : p)),
  }))
  server[CLAIM] = ok({
    ...OVER,
    atRisk: 3000,
    rounds,
    entries: rounds.flatMap(({ number }) =>
      [5, 7].map(p => entry(number * 10 + p, p, number, 8000))
    ),
  })
  await visit('/claims/RAIN')
  expect(await screen.findByText(/You risk at most/)).toHaveTextContent(
    'You risk at most 30.00 € in 3 rounds together.'
  )
  await userEvent.click(screen.getByRole('tab', { name: 'Rounds' }))
  const items = screen.getAllByRole('heading', { level: 2 }).map(h => h.closest('li')!)
  expect(items.map(i => i.querySelector('h2')!.textContent)).toEqual([
    'Round 3 · up to 10.00 € each',
    'Round 2 · up to 10.00 € each',
    'Round 1 · up to 10.00 € each',
  ])
  expect(within(items[0]).getByText(/was ready to bet 20.00 €/)).toBeVisible()
  const older = within(items[1])
  expect(older.getByText(/win 4.50 €/)).not.toBeVisible()
  await userEvent.click(older.getByText('The numbers of 2 people'))
  expect(older.getByText(/win 4.50 €, Brier score 0.08/)).toBeVisible()
  expect(older.getByText(/loses 4.50 €/)).toBeVisible()
})
