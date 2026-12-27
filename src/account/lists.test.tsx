import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  BAANI,
  heading,
  inAnotherTab,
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
    asked: false,
    hasBet: true,
    mayWithdraw: false,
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
    .map(link => link.getAttribute('href')!.replace('/claims/', ''))

const PREDICTIONS = [
  claim('It snows', { expectedOn: '2199-01-01' }),
  claim('The café opens', { expectedOn: '2020-01-01' }),
  claim('Tom runs'),
]

beforeEach(() => {
  const cleanUp = startFakeServer()
  logIn()
  server[list('predictions')] = ok({ claims: [...PREDICTIONS, claim('It rained', YES)] })
  return cleanUp
})

describe('a list', () => {
  it('can be searched, sorted and narrowed to what is due', async () => {
    await visit('/claims')
    expect(await screen.findByText('3 predictions')).toBeVisible()
    await userEvent.type(search(), 'cafe')
    expect(names()).toEqual(['The-café-opens'])
    expect(screen.getByText('1 prediction')).toBeVisible()

    await userEvent.keyboard('{Escape}')
    expect(search()).toHaveValue('')
    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Sort by' }),
      'Result expected soonest'
    )
    expect(names()).toEqual(['The-café-opens', 'It-snows', 'Tom-runs'])

    await userEvent.click(button('Result due'))
    expect(names()).toEqual(['The-café-opens'])
    expect(sent(list('predictions'))).toHaveLength(1) // the same claims
  })

  it('shows all claims, also if the user takes the filter away', async () => {
    await visit('/claims')
    await screen.findByText('3 predictions')
    expect(button('Open')).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(button('Open'))
    expect(button('Open')).toHaveAttribute('aria-pressed', 'false')
    expect(button('All')).toHaveAttribute('aria-pressed', 'true')
    expect(names()).toEqual(['It-snows', 'The-café-opens', 'Tom-runs', 'It-rained'])
    await userEvent.click(button('All')) // there is nothing to take away
    expect(names()).toHaveLength(4)
    await userEvent.click(button('Finished'))
    expect(names()).toEqual(['It-rained'])
    await userEvent.keyboard('a')
    expect(names()).toHaveLength(4)
    expect(window.location.hash).toBe('#all')
  })

  it('leads on to all claims if nothing matches', async () => {
    await visit('/claims')
    await screen.findByText('3 predictions')
    await userEvent.type(search(), 'rained')
    expect(screen.getByText('Nothing here matches “rained”.')).toBeVisible()
    await userEvent.click(button('Search all predictions'))
    await waitFor(() => expect(names()).toEqual(['It-rained']))
    await userEvent.type(search(), ' twice')
    await userEvent.click(button('Clear the search'))
    expect(search()).toHaveFocus()
    expect(names()).toHaveLength(4)
  })

  it('keeps the search for coming back, but not for somebody else', async () => {
    server['GET /api/claims/Tom-runs'] = refused(404, 'not_found')
    await visit('/claims')
    await screen.findByText('3 predictions')
    await userEvent.click(button('Result due'))
    await userEvent.click(button('Open'))
    await userEvent.type(search(), 'tom')
    expect(JSON.stringify(window.history.state)).not.toContain('tom')
    const leave = async () => {
      await userEvent.click(screen.getByRole('link', { name: /Tom runs/ }))
      await heading('Page not found')
    }
    await leave()
    act(() => window.history.back())
    await screen.findByText('1 prediction')
    expect(search()).toHaveValue('tom')

    await leave()
    inAnotherTab(BAANI)
    await screen.findByRole('alert')
    act(() => window.history.back())
    await screen.findByText('3 predictions')
    expect(search()).toHaveValue('')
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
    await screen.findByText('3 predictions')
    expect(screen.queryByText(/^Scores/)).toBeNull() // there is none yet
    await userEvent.click(button('Finished'))
    expect(await screen.findByRole('link', { name: /^Good(?! thinking)/ })).toHaveTextContent(
      'Your score: 0.08'
    )
    expect(screen.getByRole('link', { name: /^Too late/ })).not.toHaveTextContent('score')
    const order = screen.getByRole('combobox', { name: 'Sort by' })
    await userEvent.selectOptions(order, 'Best score first')
    expect(names()).toEqual(['Good', 'Bad', 'Too-late'])
    await userEvent.selectOptions(order, 'Worst score first')
    expect(names()).toEqual(['Bad', 'Good', 'Too-late'])
  })

  it('says when nothing is due', async () => {
    server[list('predictions')] = ok({ claims: [PREDICTIONS[0]] })
    await visit('/claims#due')
    expect(await screen.findByText(/^No result is due/)).toBeVisible()
  })
})

describe('on a wide screen, a list', () => {
  beforeEach(() => {
    setWidth(1280)
  })

  it('is a table with what matters in it', async () => {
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
        claim('B', { ...YES, stakes: 'eur', others: ['Tom'], usernames: [null], payout: null }),
      ],
    })
    const rows = () =>
      screen.getAllByRole('row').map(row => [...row.children].map(c => c.textContent))
    await visit('/claims')
    await screen.findByRole('table', { name: 'Open predictions' })
    expect(rows().slice(0, 3)).toEqual([
      ['Claim', 'My numbers', 'Result expected', 'Last changed'],
      ['It snows', 'Yes 70%', '1 Jan 2199 ', expect.stringContaining('2026')],
      ['The café opens', 'Yes 70%', '1 Jan 2020 Due', expect.stringContaining('2026')],
    ])
    await userEvent.click(screen.getByRole('link', { name: 'Wagers' }))
    await userEvent.click(button('Finished'))
    await screen.findByRole('table', { name: 'Finished wagers' })
    expect(rows()).toEqual([
      ['Claim', 'With', 'My numbers', 'Result', 'My score', 'I win or lose', 'Known since'],
      ['A', 'Tom, Deleted account', 'Yes 70%', 'Yes', '0.18', '-2.70 €', '1 Jul 2026'],
      ['B', 'Tom', 'Yes 70%', 'Yes', '–', '–', '1 Jul 2026'],
    ])
    await userEvent.click(button('Finished'))
    await screen.findByRole('table', { name: 'All wagers' })
    expect(rows()[1]).toEqual([
      'A',
      'Tom, Deleted account',
      'Yes 70%',
      '–',
      'Yes',
      '0.18',
      '-2.70 €',
    ])
    expect(screen.getByText('0.18')).toHaveAccessibleDescription(
      'Better than a blind guess, which gets 0.50.'
    )
    expect(screen.getByText(/^Scores: 0 is perfect, 2 is the worst/)).toBeVisible()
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
