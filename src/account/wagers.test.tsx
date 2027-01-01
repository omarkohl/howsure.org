import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { rounding } from './bets'
import type { Claim } from './claims'
import {
  openMore,
  choose,
  heading,
  logIn,
  ok,
  refused,
  sent,
  server,
  startFakeServer,
  visit,
  UNCHANGED,
} from '../test/fakeServer'
import { addGuest } from '../test/people'
import { NO_ROUND_WAITS, NOT_SHARED, OPEN } from '../test/noRound'

const PREDICTION: Claim = {
  ...NOT_SHARED,
  id: 'RAIN',
  text: 'It rains',
  details: '',
  expectedOn: null,
  createdAt: 1_790_000_000,
  ...UNCHANGED,
  stakes: null,
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [{ id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null }],
  entries: [
    {
      id: 11,
      participant: 5,
      round: null,
      createdAt: 1_790_000_000,
      probabilities: [7000, 3000],
      note: 'Clouds',
      madeAt: null,
      mayDelete: false,
    },
  ],
  rounds: [],
  waiting: null,
  result: null,
  score: null,
  settlements: [],
  proposals: [],
  may: {
    ...NO_ROUND_WAITS,
    addEntry: true,
    addRound: true,
    edit: true,
    changeOutcomes: true,
    setResult: true,
    delete: true,
  },
}

const inRound = (id: number, participant: number, yes: number, note = '') => ({
  id,
  participant,
  round: 1,
  createdAt: 1_790_000_100,
  probabilities: [yes, 10_000 - yes],
  note,
  madeAt: null,
  mayDelete: false,
})

const WAGER: Claim = {
  ...PREDICTION,
  stakes: 'eur',
  participants: [
    ...PREDICTION.participants,
    { id: 6, kind: 'guest', name: 'Baani', username: null, leftAt: null },
    { id: 7, kind: 'guest', name: 'Chau', username: null, leftAt: null },
  ],
  entries: [
    { ...PREDICTION.entries[0], mayDelete: true },
    inRound(12, 5, 8000),
    inRound(13, 6, 4000),
    inRound(14, 7, 1000, 'Look at the sky'),
  ],
  rounds: [
    {
      number: 1,
      createdAt: 1_790_000_100,
      revealedAt: 1_790_000_100,
      counts: true,
      cancelledAt: null,
      mayCancel: false,
      participants: [5, 6, 7].map(participant => ({
        participant,
        maxBet: 1000,
        brier: null,
        payout: null,
      })),
    },
  ],
  may: { ...PREDICTION.may, addRound: false, changeOutcomes: false },
}

const FINISHED: Claim = {
  ...WAGER,
  result: { outcome: 1, knownOn: '2026-10-01', knownAt: 1_790_900_000, setAt: 1, madeAt: null },
  score: 0.08,
  rounds: [
    {
      ...WAGER.rounds[0],
      participants: [
        { participant: 5, maxBet: 1000, brier: 0.08, payout: 543 },
        { participant: 6, maxBet: 1000, brier: 0.72, payout: 63 },
        { participant: 7, maxBet: 1000, brier: 1.62, payout: -606 },
      ],
    },
  ],
  settlements: [
    { ...OPEN, id: 1, from: 7, to: 5, amount: 543 },
    { ...OPEN, id: 2, from: 7, to: 6, amount: 63 },
  ],
  may: { ...WAGER.may, addEntry: false },
}

const ROUNDS = 'POST /api/claims/RAIN/rounds'
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const number = (whose: string, outcome = 'Yes') =>
  screen.getByRole('spinbutton', { name: `${whose} probability for ${outcome}` })

async function enter(element: HTMLElement, text: string) {
  await userEvent.clear(element)
  await userEvent.type(element, text)
}

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server['GET /api/claims/RAIN'] = ok(PREDICTION)
  return stop
})

describe('a wager with people who are here', () => {
  const amount = () => screen.getByRole('spinbutton', { name: 'You bet at most' })

  it('is made at the table, and each guest says a number and an amount of their own', async () => {
    server[ROUNDS] = ok(WAGER)
    server['GET /api/people'] = ok({ people: [{ name: 'Bob', username: 'bob778' }] })
    await visit('/wagers/RAIN')
    await userEvent.click(await screen.findByRole('button', { name: 'Make it a wager' }))
    expect(await heading('What do the others think?')).toHaveFocus()
    expect(screen.getByText(/^You say/)).toHaveTextContent('You say Yes 70%.')
    // Nothing to send yet, and those whom the user knows are there
    expect(screen.queryByRole('button', { name: /^(Bet|Invite)/ })).toBeNull()
    expect(screen.getByRole('button', { name: 'You' })).toBeDisabled()
    await userEvent.click(await screen.findByRole('button', { name: 'Bob' }))
    expect(button('Create wager')).toBeVisible()
    await userEvent.click(button('Bob'))

    await addGuest('Baani')
    await enter(amount(), '10.50')
    await userEvent.click(button('Next'))
    await heading('What does Baani say?')
    expect(sent(ROUNDS)).toEqual([])
    await enter(number('Baani’s'), '40')
    await userEvent.click(button('5'))
    await userEvent.click(button('Save wager'))

    expect(await screen.findByText('The wager has started.')).toBeVisible()
    expect(await heading('It rains')).toHaveFocus()
    expect(sent(ROUNDS)).toEqual([
      {
        key: expect.any(String),
        version: 1,
        stakes: 'cookies',
        own: { probabilities: [7000, 3000], note: '', maxBet: 1050 },
        guests: [{ name: 'Baani', probabilities: [4000, 6000], maxBet: 500 }],
      },
    ])
  })

  it('takes other own numbers, and shows what the server says', async () => {
    server[ROUNDS] = refused(400, 'invalid_input', 'Each guest needs a name.')
    await visit('/wagers/RAIN?view=bet')
    await userEvent.click(await screen.findByText('Change my number, or say why'))
    await enter(number('Your'), '80')
    await userEvent.type(screen.getByRole('textbox', { name: /^Why do you think so/ }), 'Dark')
    await addGuest('Baani')
    await userEvent.click(button('Next'))
    await userEvent.click(await screen.findByRole('button', { name: '5' }))
    await userEvent.click(button('Save wager'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Each guest needs a name.')
    expect(sent(ROUNDS)).toMatchObject([
      { own: { probabilities: [8000, 2000], note: 'Dark', maxBet: 500 } },
    ])
  })

  it('remembers the unit, also from the calculator', async () => {
    localStorage.setItem('howsure.stakes', 'cookies')
    await visit('/wagers/RAIN?view=bet')
    await heading('What do the others think?')
    await addGuest('Baani')
    const unit = await screen.findByRole('button', { name: /^Stakes/ })
    expect(unit).toHaveTextContent('Cookies')
    unit.focus()
    await userEvent.keyboard(' ')
    await userEvent.click(await screen.findByRole('option', { name: /Hugs/ }))
    expect(unit).toHaveTextContent('Hugs')
    expect(localStorage.getItem('howsure.stakes')).toBe('hugs')
  })

  it('is still there after a reload, also with newer own numbers', async () => {
    const { unmount } = await visit('/wagers/RAIN?view=bet')
    await heading('What do the others think?')
    await addGuest('Baani')
    await enter(amount(), '10')
    unmount()
    const newer = { ...PREDICTION.entries[0], id: 20, probabilities: [9000, 1000] }
    server['GET /api/claims/RAIN'] = ok({
      ...PREDICTION,
      entries: [...PREDICTION.entries, newer],
    })
    await visit('/wagers/RAIN?view=bet')
    expect(await screen.findByText(/^You say/)).toHaveTextContent('Yes 90%')
    expect(button('Baani guest')).toHaveAttribute('aria-pressed', 'true')
    expect(amount()).toHaveValue(10)
  })

  it('asks for all outcomes if there are more than two', async () => {
    server[ROUNDS] = ok(WAGER)
    server['GET /api/claims/RAIN'] = ok({
      ...PREDICTION,
      outcomes: ['Sun', 'Rain', 'Snow'].map((label, i) => ({ id: i + 1, label })),
      entries: [{ ...PREDICTION.entries[0], probabilities: [5000, 3000, 2000] }],
    })
    await visit('/wagers/RAIN?view=bet')
    expect(await screen.findByText(/^You say/)).toHaveTextContent('Sun 50% · Rain 30% · Snow 20%')
    await addGuest('Baani')
    await userEvent.click(button('Next'))
    await heading('What does Baani say?')
    await enter(number('Baani’s', 'Sun'), '20')
    await enter(number('Baani’s', 'Rain'), '50')
    await enter(number('Baani’s', 'Snow'), '30')
    await userEvent.click(button('5'))
    await userEvent.click(button('Save wager'))
    await waitFor(() => expect(sent(ROUNDS)).toHaveLength(1))
    expect(sent(ROUNDS)[0]).toMatchObject({
      guests: [{ name: 'Baani', probabilities: [2000, 5000, 3000] }],
    })
  })

  it('is not offered for an address that is out of date', async () => {
    server['GET /api/claims/RAIN'] = ok(WAGER)
    await visit('/wagers/RAIN?view=bet')
    expect(await heading('It rains')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Make it a wager' })).toBeNull()
    expect(window.location.search + window.location.hash).toBe('')
  })

  it('says how much rounding can add, by the number of people and the unit', () => {
    expect([2, 3, 4, 5, 8].map(people => rounding(people, 'eur'))).toEqual([
      '',
      ' Rounding can add up to 0.01 €.',
      ' Rounding can add up to 0.01 €.',
      ' Rounding can add up to 0.02 €.',
      ' Rounding can add up to 0.03 €.',
    ])
    expect(rounding(8, 'cookies')).toBe('') // they are paid in whole ones
  })

  it('leaves the own numbers open while the user changes them', async () => {
    await visit('/wagers/RAIN?view=bet')
    const section = (await screen.findByText('Change my number, or say why')).closest('details')!
    expect(section).not.toHaveAttribute('open')
    await userEvent.click(screen.getByText('Change my number, or say why'))
    section.open = true // jsdom does not do it
    await userEvent.type(within(section).getByRole('textbox', { name: /^Why/ }), 'a{Backspace}')
    expect(section).toHaveAttribute('open')
  })
})

describe('the page of a wager', () => {
  it('shows what everybody says and risks', async () => {
    server['GET /api/claims/RAIN'] = ok(WAGER)
    await visit('/wagers/RAIN')
    expect(await screen.findByText('Open wager')).toBeVisible()
    expect(
      within(screen.getByRole('list', { name: 'Who says what' }))
        .getAllByRole('listitem')
        .map(li => li.textContent)
    ).toEqual(['YouYou 80% Yes', 'BBaani guest 40% Yes', 'CChau guest 10% Yes'])
    expect(screen.getByRole('list', { name: 'Reasons' })).toHaveTextContent('Look at the sky')
    expect(screen.getByText(/^You risk at most/)).toHaveTextContent(
      'You risk at most 10.00 €. Rounding can add up to 0.01 €.'
    )
    await userEvent.click(button('Preview payouts for each outcome'))
    expect(
      (await screen.findByRole('rowheader', { name: 'Chau' })).closest('tr')
    ).toHaveTextContent('Chau-6.10')
  })

  it('keeps private entries apart from the wager', async () => {
    server['GET /api/claims/RAIN'] = ok(WAGER)
    const added = {
      ...WAGER.entries[0],
      id: 20,
      createdAt: 1_790_500_000,
      probabilities: [500, 9500],
    }
    server['POST /api/claims/RAIN/entries'] = ok({ ...WAGER, entries: [...WAGER.entries, added] })
    await visit('/wagers/RAIN')
    await userEvent.click(await screen.findByRole('button', { name: 'More' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Add a private entry' }))
    expect(screen.getByText(/Only you see it.*The wager stays as it is/)).toBeVisible()
    await enter(number('Your'), '5')
    await userEvent.click(button('Save'))
    expect(await screen.findByText(/^Since /)).toHaveTextContent(/you say Yes 5%\. Only you see/)
    expect(screen.getByRole('list', { name: 'Who says what' })).toHaveTextContent('80% Yes')

    await userEvent.click(screen.getByRole('button', { name: 'Log' }))
    const items = within(screen.getByRole('region', { name: 'Log' })).getAllByRole('list')[0]
      .children
    expect([...items].map(li => li.textContent!.replace(/^.*?, \d\d:\d\d/, ''))).toEqual([
      ' · Only you see itDeleteYes 5%Clouds',
      'Wager · up to 10.00 € eachYou Yes 80%Baani Yes 40%Chau Yes 10%Look at the sky',
      ' · Only you see itDeleteYes 70%Clouds',
    ])
    expect(screen.getAllByRole('button', { name: /^Delete the entry/ })).toHaveLength(2)

    fireEvent.click(screen.getByText('The numbers as a table'))
    expect(screen.getAllByRole('cell', { name: 'You (Only you see it)' })).toHaveLength(2)
    expect(screen.getAllByRole('cell', { name: 'You' })).toHaveLength(1)
  })

  it('says who pays whom', async () => {
    server['GET /api/claims/RAIN'] = ok(WAGER)
    server['PUT /api/claims/RAIN/result'] = ok(FINISHED)
    await visit('/wagers/RAIN')
    await userEvent.click(await screen.findByRole('button', { name: 'Resolve' }))
    await userEvent.click(button('Yes'))
    const result = within(await screen.findByRole('region', { name: 'Result' }))
    expect(result.getAllByRole('listitem').map(li => li.textContent)).toEqual([
      'Chau pays you 5.43 €',
      'Chau pays Baani 0.63 €',
    ])
    expect(result.getByText(/^Your score/)).toHaveTextContent('Your score: 0.08.')
    expect(screen.getAllByRole('row').map(row => row.textContent)).toEqual([
      'WhoBrier scoreWins or loses',
      'You0.08+5.43 €',
      'Baani0.72+0.63 €',
      'Chau1.62-6.06 €',
    ])
    expect(screen.queryByRole('button', { name: 'Add a private entry' })).toBeNull()
  })

  it('rounds cookies only for the payment', async () => {
    server['GET /api/claims/RAIN'] = ok({
      ...FINISHED,
      stakes: 'cookies',
      settlements: [{ ...OPEN, id: 3, from: 5, to: 6, amount: 270 }],
    })
    await visit('/wagers/RAIN')
    expect(await screen.findByText(/^You pay Baani/)).toHaveTextContent(
      'You pay Baani 3 cookies (from 2.70)'
    )
  })

  it('without a valid result, nobody pays', async () => {
    server['GET /api/claims/RAIN'] = ok({
      ...WAGER,
      result: { ...FINISHED.result!, outcome: null },
    })
    await visit('/wagers/RAIN')
    expect(await screen.findByText('Nobody has to pay.')).toBeVisible()
    expect(screen.queryByRole('table')).toBeNull()
  })

  it('counts for the wager even if the result was known before, but not for the own score', async () => {
    server['GET /api/claims/RAIN'] = ok({
      ...FINISHED,
      result: { ...FINISHED.result!, knownAt: 1_789_000_000 },
      score: null,
    })
    await visit('/wagers/RAIN')
    expect(await screen.findByText(/^You have no score of your own/)).toBeVisible()
    expect(screen.getAllByText(/^Counts for the wager, but not for your own score/)).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: 'Log' }))
    expect(screen.getByText(/^The numbers of the wager are not here/)).toBeVisible()
    expect(screen.queryByText(/before the first number/)).toBeNull()
    await userEvent.click(button('More'))
    await userEvent.click(button('Change result'))
    expect(screen.getByText(/The wager counts in any case/)).toBeVisible()
  })

  it('says why the outcomes are fixed, and goes back to the wagers when it is deleted', async () => {
    server['GET /api/claims/RAIN'] = ok(WAGER)
    server['DELETE /api/claims/RAIN'] = { status: 204 }
    server['GET /api/claims?kind=wagers'] = ok({ claims: [] })
    await visit('/wagers/RAIN?view=edit')
    await userEvent.click(await screen.findByText('Other outcomes, details'))
    expect(screen.getByText(/People have bet on them/)).toBeVisible()
    await userEvent.click(button('Cancel'))
    await userEvent.click(screen.getByRole('button', { name: 'Details' }))
    await choose('Delete wager')
    const dialog = await screen.findByRole('dialog', { name: 'Delete this wager?' })
    expect(dialog).toHaveTextContent('who pays whom')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    expect(await heading('Wagers and predictions')).toBeVisible()
  })

  it('shows the own numbers while a round waits for others', async () => {
    const [you, baani, chau] = WAGER.participants
    server['GET /api/claims/RAIN'] = ok({
      ...WAGER,
      participants: [{ ...baani, kind: 'account', username: 'baani' }, you, chau],
      // Somebody who has joined has no other entry
      entries: [inRound(13, 5, 8000)],
      rounds: [],
      waiting: {
        number: 1,
        createdAt: 1_790_000_100,
        people: [
          { participant: 6, maxBet: null },
          { participant: 5, maxBet: 1000 },
          { participant: 7, maxBet: null },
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
        ...{
          proposeLink: false,
          addEntry: true,
          copy: false,
          leave: false,
          addRound: false,
          edit: false,
        },
        ...{
          changeText: false,
          proposeChange: true,
          changeOutcomes: false,
          setResult: false,
          proposeResult: false,
          delete: false,
        },
        ...{ answer: true, leaveRound: true, manageRound: false, startRound: false },
        ...{ shareLog: true, shareLogAnywhere: false, proposeShare: true },
        addGuests: false,
      },
    } satisfies Claim)
    await visit('/wagers/RAIN')
    expect((await screen.findAllByText('80%'))[0]).toBeVisible()
    expect(screen.getByText('Open wager')).toBeVisible()
    for (const tab of ['Log', 'Details']) {
      await userEvent.click(screen.getByRole('button', { name: tab }))
      expect(screen.getByRole('region', { name: tab })).toBeVisible()
    }
    await openMore()
    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull()
  })

  it('is in the list with the own numbers, the others and the own payout', async () => {
    const { id, text, expectedOn, outcomes, stakes } = WAGER
    const open = {
      ...{ id, text, expectedOn, outcomes, stakes, updatedAt: 1, result: null, payout: null },
      proposals: [],
      score: null,
      others: ['Baani', null],
      usernames: [null, null],
      invited: [],
      probabilities: [8000, 2000],
      hasBet: true,
      bets: [],
    }
    server['GET /api/claims?kind=wagers'] = ok({ claims: [open] })
    await visit('/wagers')
    expect(await screen.findByRole('link', { name: /It rains/ })).toHaveTextContent(
      /It rainsWith Baani, Deleted account · You say Yes 80%$/
    )
    const done = { ...open, result: FINISHED.result }
    server['GET /api/claims?kind=wagers'] = ok({
      claims: [
        { ...done, id: 'A', payout: 543, score: 0.08 },
        { ...done, id: 'B', payout: -270, stakes: 'cookies' },
        { ...done, id: 'C', payout: 0 },
        { ...done, id: 'D', result: { ...done.result, outcome: null } },
      ],
    })
    cleanup()
    await visit('/wagers#is:finished')
    const links = await screen.findAllByRole('link', { name: /It rains/ })
    expect(links.map(link => link.textContent!.replace(/^.*Result: /, ''))).toEqual([
      'Yes. You win 5.43 €.Your score: 0.08',
      'Yes. You lose 3 cookies (from 2.70).',
      'Yes. You win and lose nothing.',
      'no valid result',
    ])
  })

  it('does not take a guest for the user, whatever the name is', async () => {
    server['GET /api/claims/RAIN'] = ok({
      ...FINISHED,
      participants: [
        WAGER.participants[0],
        { id: 6, kind: 'guest', name: 'You', username: null, leftAt: null },
      ],
      entries: WAGER.entries.slice(0, 3),
      settlements: [{ ...OPEN, id: 4, from: 6, to: 5, amount: 270 }],
      rounds: [
        { ...FINISHED.rounds[0], participants: FINISHED.rounds[0].participants.slice(0, 2) },
      ],
    })
    await visit('/wagers/RAIN')
    expect(await screen.findByText(/^You pays/)).toHaveTextContent('You pays you 2.70 €')
  })
})
