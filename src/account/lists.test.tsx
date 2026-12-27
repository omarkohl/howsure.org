import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  heading,
  logIn,
  ok,
  refused,
  sent,
  server,
  setWidth,
  startFakeServer,
  visit,
} from '../test/fakeServer'
import type { ClaimSummary } from './claims'

const claim = (text: string, rest: Partial<ClaimSummary> = {}): ClaimSummary => ({
  ...{ id: text.replace(/ /g, '-'), text, expectedOn: null, others: [], usernames: [] },
  ...{
    result: null,
    stakes: null,
    payout: null,
    score: null,
    waiting: false,

    hasBet: true,

    shared: false,
    left: false,
    proposals: [],
  },
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  probabilities: [7000, 3000],
  updatedAt: 1_790_000_000,
  ...rest,
})
const YES = { result: { outcome: 1, knownOn: '2026-07-01', knownAt: 1, setAt: 1, madeAt: null } }
const list = (kind: string) => `GET /api/claims?kind=${kind}`

const button = (name: string) => screen.getByRole('button', { name })
const search = () => screen.getByRole('searchbox', { name: 'Search' })
const names = () =>
  within(screen.getByRole('main'))
    .queryAllByRole('link')
    .map(link => link.getAttribute('href')!)
    .filter(href => href.startsWith('/claims/'))
    .map(href => href.replace('/claims/', ''))

const PREDICTIONS = [
  claim('It snows', { expectedOn: '2199-01-01' }),
  claim('The café opens', { expectedOn: '2020-01-01' }),
  claim('Tom runs'),
]

beforeEach(() => {
  const cleanUp = startFakeServer()
  logIn()
  server[list('predictions')] = ok({ claims: [...PREDICTIONS, claim('It rained', YES)] })
  server[list('wagers')] = ok({
    claims: [claim('We win', { stakes: 'eur', others: ['Tom'], usernames: ['tom'] })],
  })
  return cleanUp
})

const OPEN = ['It-snows', 'The-café-opens', 'Tom-runs', 'We-win']

describe('the table with everything', () => {
  it('has predictions and wagers, and can be narrowed with buttons and with text', async () => {
    await visit('/claims')
    expect(await screen.findByText('4 of 5 entries')).toBeVisible()
    expect(names()).toEqual(OPEN)
    expect(search()).toHaveValue('is:open ')

    await userEvent.type(search(), 'cafe')
    expect(names()).toEqual(['The-café-opens'])
    await userEvent.keyboard('{Escape}')
    expect(names()).toHaveLength(5)

    // Whoever uses the buttons sees what one could type
    await userEvent.click(button('Predictions'))
    await userEvent.click(button('Result due'))
    expect(search()).toHaveValue('is:due is:prediction ')
    expect(names()).toEqual(['The-café-opens'])
    await userEvent.clear(search())
    await userEvent.type(search(), 'is:wager with:tom')
    expect(names()).toEqual(['We-win'])
    expect(button('Wagers')).toHaveAttribute('aria-pressed', 'true')
    expect(sent(list('predictions'))).toHaveLength(1) // the same claims
  })

  it('narrows by person, day and owner', async () => {
    server['GET /api/shared'] = ok({
      groups: [
        {
          ...{ id: 'G', name: 'Quiz night' },
          shared: [
            {
              ...{ id: 'Theirs', text: 'Theirs', expectedOn: null, sharedAt: 9, logs: [] },
              outcomes: claim('').outcomes,
              result: null,
              wager: {
                people: [
                  { kind: 'account', name: 'Bob', username: 'bob' },
                  { kind: 'account', name: 'Tom', username: 'tom' },
                ],
                ...{ waiting: false, disputed: false },
              },
            },
          ],
        },
      ],
    })
    await visit('/claims')
    await screen.findByText('5 of 6 entries')
    await userEvent.click(button('More filters'))
    const choose = (name: string, option: string) =>
      userEvent.selectOptions(screen.getByRole('combobox', { name }), option)
    await choose('With', 'Tom')
    expect(names()).toEqual(['We-win', 'Theirs'])
    await choose('Whose', 'only those of others')
    expect(names()).toEqual(['Theirs'])
    expect(search()).toHaveValue('is:open is:others with:Tom ')
    await choose('Seen by', 'Quiz night')
    expect(names()).toEqual(['Theirs'])
    await userEvent.click(button('All'))
    await userEvent.clear(search())
    await userEvent.type(search(), 'before:2021')
    expect(names()).toEqual(['The-café-opens'])
  })

  it('keeps the search in the address, for coming back and for a bookmark', async () => {
    server['GET /api/claims/Tom-runs'] = refused(404, 'not_found')
    await visit('/claims#is:open+tom')
    await screen.findByText('2 of 5 entries')
    await userEvent.click(button('Predictions'))
    expect(window.location.hash).toBe('#is:open+is:prediction+tom') // at once, before the next click
    await userEvent.click(screen.getByRole('link', { name: /Tom runs/ }))
    await heading('Page not found')
    act(() => window.history.back())
    await screen.findByText('1 of 5 entries')
    expect(search()).toHaveValue('is:open is:prediction tom ')
    await userEvent.clear(search())
    expect(window.location.hash).toBe('#all')
  })

  it('has a way out if nothing matches', async () => {
    await visit('/claims')
    await screen.findByText('4 of 5 entries')
    await userEvent.type(search(), 'rained')
    expect(screen.getByText('Nothing matches this search.')).toBeVisible()
    await userEvent.click(button('Show everything'))
    expect(search()).toHaveFocus()
    expect(names()).toHaveLength(5)
  })

  it('explains what one can type', async () => {
    await visit('/claims')
    await userEvent.click(button('What can I search for?'))
    expect(await screen.findByText(/with:"Bob Ross"/)).toBeVisible()
  })

  it('shows the scores of what is finished, and sorts by them', async () => {
    server[list('predictions')] = ok({
      claims: [
        ...PREDICTIONS,
        claim('Too late', YES),
        claim('Bad', { ...YES, score: 0.98 }),
        claim('Good', { ...YES, score: 0.08 }),
      ],
    })
    await visit('/claims')
    await screen.findByText('4 of 7 entries')
    expect(screen.queryByText(/^Scores/)).toBeNull() // there is none yet
    await userEvent.click(button('Finished'))
    expect(await screen.findByRole('link', { name: /Good(?! thinking)/ })).toHaveTextContent(
      'Your score: 0.08'
    )
    expect(screen.getByRole('link', { name: /Too late/ })).not.toHaveTextContent('score')
    const order = screen.getByRole('combobox', { name: 'Sort by' })
    await userEvent.selectOptions(order, 'Best score first')
    expect(names()).toEqual(['Good', 'Bad', 'Too-late'])
    await userEvent.selectOptions(order, 'Worst score first')
    expect(names()).toEqual(['Bad', 'Good', 'Too-late'])
  })

  it('shows what there is if a part cannot be loaded', async () => {
    server[list('wagers')] = refused(500, 'internal')
    server['GET /api/shared'] = refused(500, 'internal')
    await visit('/claims')
    await screen.findByText('3 of 4 entries')
    expect(screen.getByRole('alert')).toBeVisible()
    expect(screen.getByText(/^What only your groups can see is missing/)).toBeVisible()
    server[list('wagers')] = ok({ claims: [claim('We win', { stakes: 'eur' })] })
    server['GET /api/shared'] = ok({ groups: [] })
    await userEvent.click(button('Try again'))
    await screen.findByText('4 of 5 entries')
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('on a wide screen, everything', () => {
  beforeEach(() => {
    setWidth(1280)
  })
  const rows = () =>
    screen.getAllByRole('row').map(row => [...row.children].map(c => c.textContent))

  it('is one table with only the columns that say something', async () => {
    server[list('wagers')] = ok({
      claims: [
        claim('A', {
          ...YES,
          stakes: 'eur',
          others: ['Tom', null],
          usernames: [null, null],
          payout: -270,
          score: 0.18,
        }),
      ],
    })
    await visit('/claims')
    await screen.findByRole('table', { name: 'Wagers and predictions' })
    expect(rows().slice(0, 3)).toEqual([
      ['Claim', 'You say', 'Day'],
      ['It snowsPrediction', 'Yes 70%', '1 Jan 2199 '],
      ['The café opensPrediction', 'Yes 70%', '1 Jan 2020 Due'],
    ])
    await userEvent.click(button('Finished'))
    expect(rows()).toEqual([
      ['Claim', 'People', 'You say', 'Day', 'Result', 'Your score', 'You win or lose'],
      ['It rainedPrediction', '–', 'Yes 70%', '1 Jul 2026 ', 'Yes', '–', '–'],
      ['A', 'Tom and Deleted account', 'Yes 70%', '1 Jul 2026 ', 'Yes', '0.18', '-2.70 €'],
    ])
    expect(screen.getByText('0.18')).toHaveAccessibleDescription(
      'Better than a blind guess, which gets 0.50.'
    )
  })

  it('is sorted with a click on the head of a column', async () => {
    await visit('/claims')
    await screen.findByRole('table')
    const head = () => screen.getByRole('columnheader', { name: 'Claim' })
    await userEvent.click(button('Claim'))
    expect(head()).toHaveAttribute('aria-sort', 'ascending')
    expect(names()).toEqual(['It-snows', 'The-café-opens', 'Tom-runs', 'We-win'])
    await userEvent.click(button('Claim'))
    expect(head()).toHaveAttribute('aria-sort', 'descending')
    expect(names()).toEqual(['We-win', 'Tom-runs', 'The-café-opens', 'It-snows'])
    expect(search()).toHaveValue('is:open sort:-claim ')
    await userEvent.click(button('Claim'))
    expect(head()).not.toHaveAttribute('aria-sort')
  })

  it('opens a claim with a click anywhere in its row', async () => {
    server['GET /api/claims/Tom-runs'] = refused(404, 'not_found')
    await visit('/claims')
    const row = await screen.findByRole('row', { name: /Tom runs/ })
    await userEvent.click(within(row).getByText('Yes 70%'))
    expect(await heading('Page not found')).toBeVisible()
    expect(window.location.pathname).toBe('/claims/Tom-runs')
  })
})
