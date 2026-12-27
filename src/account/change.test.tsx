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
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'
import type { Claim } from './claims'
import { newsOf } from './proposals'
import { rebased } from './rebase'

/** Once somebody else has bet on a text, all have to agree to another one */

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
    ...{
      setResult: false,
      proposeResult: true,
      delete: false,
      changeText: false,
      proposeChange: true,
    },
  },
}

const NEW = {
  text: 'It rains in Berlin',
  details: 'More than a drop',
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'Dry' },
  ],
}

/** `agrees`: of Omar */
const toChange = (agrees: boolean | null, proposer: number | null = 7): Claim => ({
  ...WAGER,
  version: 4,
  rounds: WAGER.rounds.map(r => ({ ...r, mayCancel: false })),
  may: { ...WAGER.may, proposeChange: false },
  proposals: [
    {
      ...{ id: 1, kind: 'change', proposer, createdAt: STARTED, madeAt: null },
      voters: [
        { participant: 5, agrees, silentUntil: agrees === null ? LATER : null },
        { participant: 7, agrees: proposer === 7 ? true : null, silentUntil: null },
      ],
      ...{ result: null, round: null, change: NEW, share: null, endsAt: null },
    },
  ],
})

const CHANGED: Claim = {
  ...WAGER,
  ...NEW,
  version: 5,
  editedAt: STARTED + 100,
  versions: [{ text: 'It rains', details: '', outcomes: ['Yes', 'No'], replacedAt: STARTED + 100 }],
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
const openTab = async (name: string) => userEvent.click(await screen.findByRole('tab', { name }))
const comeBack = () => act(() => void document.dispatchEvent(new Event('visibilitychange')))

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server[CLAIM] = ok(WAGER)
  return stop
})

const type = async (label: string, text: string) => {
  const field = await screen.findByRole('textbox', { name: label })
  await userEvent.clear(field)
  await userEvent.type(field, text)
}

describe('proposing another text', () => {
  it('starts from the details and shows what changes', async () => {
    await visit('/claims/RAIN')
    await openTab('Details')
    await click('Propose a change')
    expect(await screen.findByRole('heading', { name: 'Propose a change' })).toHaveFocus()
    expect(screen.queryByRole('button', { name: /Add outcome/ })).toBeNull()
    expect(screen.queryByRole('region', { name: 'What changes' })).toBeNull()
    await type('Claim', NEW.text)
    await type('Details (optional)', NEW.details)
    const outcome = screen.getByDisplayValue('No')
    await userEvent.clear(outcome)
    await userEvent.type(outcome, ' Dry ')
    const changes = await card('What changes')
    expect(changes).toHaveTextContent('ClaimNow: It rainsProposed: It rains in Berlin')
    expect(changes).toHaveTextContent('DetailsNow: NoneProposed: More than a drop')
    expect(changes).toHaveTextContent('Outcome 2Now: NoProposed: Dry')
    expect(changes).not.toHaveTextContent('Outcome 1')
    expect(
      screen.getByText(/Chau and Devi are asked\. Whoever does not answer for 7 days agrees too/)
    ).toBeVisible()

    server[PROPOSE] = ok(toChange(true, 5))
    await click('Propose')
    expect(await screen.findByText(/^You propose to change the text\./)).toBeVisible()
    expect(sent(PROPOSE)).toMatchObject([{ kind: 'change', version: 3, change: NEW }])
    await openTab('Details')
    expect(await screen.findByText(/It is proposed to change the text: see “Now”/)).toBeVisible()
    await openTab('Rounds')
    expect(
      (await screen.findAllByText(/First all have to decide whether to change the text/))[0]
    ).toBeVisible()
  })

  it('needs something that is different', async () => {
    await visit('/claims/RAIN#change')
    await screen.findByRole('textbox', { name: 'Claim' })
    await click('Propose')
    expect(await screen.findByRole('alert')).toHaveTextContent('Nothing is different yet.')
    expect(sent(PROPOSE)).toHaveLength(0)
  })

  it('keeps what is typed if others have changed something else', async () => {
    await visit('/claims/RAIN#change')
    await type('Claim', 'It snows')
    server[PROPOSE] = refused(409, 'conflict')
    server[CLAIM] = ok({ ...WAGER, version: 4, details: 'In Berlin' })
    await click('Propose')
    expect(await screen.findByRole('alert')).toHaveTextContent('decide again')
    expect(screen.getByRole('textbox', { name: 'Claim' })).toHaveValue('It snows')
    // Their details are not undone
    expect(screen.getByRole('textbox', { name: 'Details (optional)' })).toHaveValue('In Berlin')
  })

  it('stops if somebody else was faster', async () => {
    await visit('/claims/RAIN#change')
    await type('Claim', 'It snows')
    server[PROPOSE] = refused(409, 'change_proposed')
    server[CLAIM] = ok(toChange(null))
    await click('Propose')
    expect(await card('Chau proposes to change the text')).toBeVisible()
    expect(screen.getByText(/Your change is not sent\./)).toBeVisible()
  })

  it('is not there while something else is proposed that the user does not see', async () => {
    server[CLAIM] = ok({ ...WAGER, may: { ...WAGER.may, proposeChange: false } })
    await visit('/claims/RAIN')
    await openTab('Details')
    expect(
      await screen.findByText('At the moment, nobody can propose a change. Try again later.')
    ).toBeVisible()
  })

  it('is not there for the owner alone, or without a connection', async () => {
    server[CLAIM] = ok({ ...WAGER, may: { ...WAGER.may, changeText: true, proposeChange: false } })
    const { unmount } = await visit('/claims/RAIN')
    await openTab('Details')
    await screen.findByRole('button', { name: 'Edit' })
    expect(screen.queryByRole('button', { name: 'Propose a change' })).toBeNull()
    unmount()
    server[CLAIM] = ok(WAGER)
    const again = await visit('/claims/RAIN')
    await openTab('Details')
    await screen.findByRole('button', { name: 'Propose a change' })
    again.unmount()
    connect(false)
    await visit('/claims/RAIN')
    await openTab('Details')
    await screen.findByRole('button', { name: 'Edit' })
    expect(screen.queryByRole('button', { name: 'Propose a change' })).toBeNull()
    expect(screen.queryByText(/At the moment, nobody/)).toBeNull()
  })
})

describe('a change that somebody proposes', () => {
  it('shows both texts and changes with the last yes', async () => {
    server[CLAIM] = ok(toChange(null))
    await visit('/claims/RAIN')
    const proposal = await card('Chau proposes to change the text')
    expect(proposal).toHaveTextContent('ClaimNow: It rainsProposed: It rains in Berlin')
    expect(proposal).toHaveTextContent('You: no answer yet')
    expect(proposal).toHaveTextContent(
      /If you do not answer, that counts as a yes.*One no ends the proposal/
    )
    expect(proposal).toHaveTextContent('The numbers and amounts of all stay as they are.')
    await click('Agree')
    expect(await dialog()).toHaveTextContent('so the text changes at once')
    expect(await dialog()).toHaveTextContent('Proposed: It rains in Berlin')
    server[VOTE] = ok(CHANGED)
    await confirm('Agree')
    expect(await screen.findByText('The text is changed.')).toBeVisible()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('It rains in Berlin')
    await openTab('Details')
    const versions = await screen.findByRole('list', { name: 'Earlier texts' })
    expect(versions).toHaveTextContent('ClaimIt rainsDetailsNoneOutcomesYes, No')
    expect(versions).toHaveTextContent('Until 10 Oct 2026')
  })

  it('leaves the text after one no', async () => {
    server[CLAIM] = ok(toChange(null))
    await visit('/claims/RAIN')
    await click('I do not agree')
    expect(await dialog()).toHaveTextContent('Your no ends the proposal, and the text stays')
    server[VOTE] = ok({ ...WAGER, version: 5 })
    await confirm('I do not agree')
    expect(await screen.findByText('The text stays as it is: the proposal is over.')).toBeVisible()
  })

  it('says what a result does to it', async () => {
    server[CLAIM] = ok(toChange(null))
    await visit('/claims/RAIN')
    await click('Resolve')
    expect(await screen.findByText(/That ends with your proposal: the present text/)).toBeVisible()
  })

  it('is news on an open page', async () => {
    await visit('/claims/RAIN')
    await screen.findByRole('tab', { name: 'Rounds' })
    server[CLAIM] = ok(toChange(null))
    comeBack()
    expect(await screen.findByText('Chau proposes to change the text.')).toBeVisible()
    expect(newsOf(toChange(true, 5), CHANGED)).toBe('The text is changed.')
    expect(newsOf(CHANGED, CHANGED)).toBeNull()
    expect(newsOf(WAGER, toChange(null, null))).toBe(
      'Somebody who has left proposes to change the text.'
    )
  })
})

describe('a new name for an outcome', () => {
  const named = (labels: string[], claim = WAGER): Claim => ({
    ...toChange(null),
    ...{ result: claim.result, settlements: claim.settlements },
    proposals: [
      {
        ...toChange(null).proposals[0],
        change: {
          ...{ text: WAGER.text, details: WAGER.details },
          outcomes: labels.map((label, i) => ({ id: i + 1, label })),
        },
      },
    ],
  })
  const result = { outcome: 1, knownOn: '2026-12-01', knownAt: LATER, setAt: LATER, madeAt: null }

  it('says which own numbers it is for', async () => {
    server[CLAIM] = ok(named(['Rain', 'No']))
    await visit('/claims/RAIN')
    const proposal = await card('Chau proposes to change the text')
    expect(proposal).toHaveTextContent('Your numbers for “Yes” then count for “Rain”.')
    expect(proposal).not.toHaveTextContent('Careful')
    expect(proposal).not.toHaveTextContent('%')
  })

  it('warns if two of them swap, also before a yes', async () => {
    const paid = WAGER.rounds[0].participants.map(p => ({ ...p, brier: 800, payout: 0 }))
    const first = { ...WAGER.rounds[0], participants: paid }
    server[CLAIM] = ok({
      ...named(['No', 'Yes'], { ...WAGER, result }),
      ...{ rounds: [first], entries: WAGER.entries.slice(0, 3) },
    })
    await visit('/claims/RAIN')
    const warns = (place: HTMLElement) => {
      expect(place).toHaveTextContent(
        'Careful: “No” and “Yes” are the names of other outcomes now.'
      )
      expect(place).toHaveTextContent('Your 80% for “Yes” then counts for “No”.')
      expect(place).toHaveTextContent('Your 20% for “No” then counts for “Yes”.')
      expect(place).toHaveTextContent('The result “Yes” then reads “No”.')
      expect(place).not.toHaveTextContent('stay as they are')
      expect(place).not.toHaveTextContent(/30|50/) // of the others
    }
    warns(await card('Chau proposes to change the text'))
    await click('Agree')
    warns(await dialog())
  })

  it('does not leave a chosen result under the other name', async () => {
    const first = await visit('/claims/RAIN#propose')
    await click('Yes')
    first.unmount()
    server[CLAIM] = ok({
      ...WAGER,
      version: 9,
      outcomes: named(['No', 'Yes']).proposals[0].change!.outcomes,
    })
    await visit('/claims/RAIN#propose')
    await screen.findByRole('button', { name: 'No' })
    expect(screen.queryByRole('button', { pressed: true })).toBeNull()
  })

  it('does not leave typed numbers under the other name', async () => {
    const first = await visit('/claims/RAIN#update')
    await type('What has changed? (optional)', 'Clouds')
    first.unmount()
    const again = await visit('/claims/RAIN#update')
    expect(await screen.findByDisplayValue('Clouds')).toBeVisible()
    again.unmount()
    server[CLAIM] = ok({
      ...WAGER,
      outcomes: named(['No', 'Yes']).proposals[0].change!.outcomes,
    })
    await visit('/claims/RAIN#update')
    await screen.findByRole('textbox', { name: 'What has changed? (optional)' })
    expect(screen.queryByDisplayValue('Clouds')).toBeNull()
  })
})

describe('an edit that waits for a connection while others agree to a change', () => {
  const edit = (body: object) =>
    rebased(
      {
        kind: 'edit',
        claim: WAGER,
        body: {
          ...{ text: 'It rains', details: '', expectedOn: null, outcomes: WAGER.outcomes },
          ...body,
        },
      },
      CHANGED
    )

  it('keeps the day, and never undoes the text', () => {
    expect(edit({ expectedOn: '2030-01-01' })?.body).toEqual({ ...NEW, expectedOn: '2030-01-01' })
    expect(edit({ text: 'It hails' })).toBeNull()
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
    ...{ payout: null, score: null, waiting: false, asked: false, hasBet: true },
    ...{ mayWithdraw: false, shared: true },
    proposals: [{ kind: 'change', disputed: false, voted }],
  })

  it('asks those who have not answered', async () => {
    server['GET /api/tasks'] = ok({
      ...{ invitations: [], rounds: [], results: [], latest: [], hasClaims: true },
      payments: { toGet: 0, toPay: 0, forOthers: 0 },
      proposals: [summary('RAIN', 'It rains', false), summary('SNOW', 'It snows', true)],
    })
    await visit('/')
    const asked = await card('Do you agree?')
    expect(asked).toHaveTextContent('It rains')
    expect(asked).toHaveTextContent('Your answer is missing')
    const waits = await card('Waiting for others to agree')
    expect(waits).toHaveTextContent('It snows')
    expect(waits).toHaveTextContent('Change proposed')
  })
})
