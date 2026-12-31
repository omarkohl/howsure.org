import { pick, dropdown } from '../test/choose'
import { act, screen, within } from '@testing-library/react'
import { NO_ROUND_WAITS } from '../test/noRound'
import { MINE } from '../test/sharedClaims'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  choose,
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
  ...{
    id: text.replace(/ /g, '-'),
    text,
    expectedOn: null,
    others: [],
    usernames: [],
    invited: [],
  },
  ...{
    result: null,
    stakes: null,
    payout: null,
    score: null,
    waiting: false,

    hasBet: true,

    shared: false,
    left: false,
    seenBy: null,
    proposals: [],
    bets: [],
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
    .filter(href => href.startsWith('/wagers/'))
    .map(href => href.replace('/wagers/', ''))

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
    await visit('/wagers')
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

  it.each([1200, 400])('says what others can read too, %i px wide', async width => {
    setWidth(width)
    server[list('predictions')] = ok({
      claims: [
        claim('It snows', { seenBy: 'public' }),
        claim('Tom runs', { seenBy: 'groups' }),
        claim('Private'),
      ],
    })
    await visit('/wagers')
    const snow = await screen.findByRole('link', { name: /It snows/ })
    expect(within(snow).getByText('Anybody with the link sees it')).toBeInTheDocument()
    const tom = screen.getByRole('link', { name: /Tom runs/ })
    expect(within(tom).getByText('Groups see it')).toBeInTheDocument()
    expect(screen.getAllByText(/^(Anybody with the link sees it|Groups see it)$/)).toHaveLength(2)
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
                ...{ waiting: false, disputed: false, bets: [], stakes: 'eur' },
              },
            },
          ],
        },
      ],
    })
    await visit('/wagers')
    await screen.findByText('5 of 6 entries')
    await userEvent.click(button('More filters'))
    await pick(screen.getByRole('combobox', { name: 'With' }), 'Tom')
    await userEvent.keyboard('{Escape}') // several can be taken
    expect(names()).toEqual(['We-win', 'Theirs'])
    await pick(dropdown('Whose'), 'only those of others')
    expect(names()).toEqual(['Theirs'])
    expect(search()).toHaveValue('is:open is:others with:Tom ')
    await pick(dropdown('Seen by'), 'Quiz night')
    expect(names()).toEqual(['Theirs'])
    await userEvent.click(button('All'))
    await userEvent.clear(search())
    await userEvent.type(search(), 'before:2021')
    expect(names()).toEqual(['The-café-opens'])

    // Several people, and each can be taken away again
    await userEvent.clear(search())
    const people = screen.getByRole('combobox', { name: 'With' })
    await pick(people, 'Tom')
    await userEvent.type(people, 'bo')
    await userEvent.click(await screen.findByRole('option', { name: 'Bob' }))
    await userEvent.keyboard('{Escape}')
    expect(search()).toHaveValue('with:Tom with:Bob ')
    // In the list one takes one away, beside the field all at once
    await pick(button('With'), 'Tom') // the field has the focus still: the arrow opens the list
    await userEvent.keyboard('{Escape}')
    expect(search()).toHaveValue('with:Bob ')
    await userEvent.click(button('Remove Bob'))
    expect(search()).toHaveValue('')
  })

  it('puts friends beside the user, with what each one said and won', async () => {
    setWidth(1300)
    const bet = (
      kind: 'you' | 'account',
      name: string,
      yes: number,
      brier: number,
      payout: number
    ) => ({
      ...{ kind, name, username: name, brier, payout },
      probabilities: [yes, 10_000 - yes],
    })
    const wager = (text: string, bets: ClaimSummary['bets'], payout: number) =>
      claim(text, {
        ...YES,
        stakes: 'eur',
        others: ['bob'],
        usernames: ['bob'],
        invited: [],
        bets,
        payout,
        score: 0.3,
      })
    server[list('wagers')] = ok({
      claims: [
        wager(
          'One',
          [bet('you', 'omar', 9000, 0.02, 500), bet('account', 'bob', 5000, 0.5, -500)],
          500
        ),
        wager(
          'Two',
          [bet('you', 'omar', 5000, 0.5, -100), bet('account', 'bob', 9000, 0.02, 100)],
          -100
        ),
      ],
    })
    await visit('/wagers#is:finished+is:wager')
    const row = (name: RegExp) => screen.getByRole('row', { name }).textContent
    expect(await screen.findByRole('row', { name: /^All of these/ })).toHaveTextContent(
      /0\.30average of 2.*1 won, 1 lost$/
    )
    expect(screen.queryByRole('columnheader', { name: 'bob' })).toBeNull()

    await userEvent.click(button('Columns'))
    await userEvent.click(await screen.findByRole('checkbox', { name: 'bob' }))
    await userEvent.click(screen.getByRole('checkbox', { name: 'Number' }))
    await userEvent.click(button('Done'))
    expect(search()).toHaveValue('is:finished is:wager show:bob columns:score,payout ')
    expect(screen.getByRole('columnheader', { name: 'bob' })).toBeVisible()
    // Only of the number in the wager, as for bob
    expect(row(/^One/)).toMatch(/0\.02\+?5.*0\.50[−-]5/)
    expect(row(/^All of these/)).toMatch(/0\.26average of 2.*4.*0\.26average of 2.*4/)

    await userEvent.click(button('Score: bob'))
    expect(names()).toEqual(['Two', 'One'])
    expect(search()).toHaveValue(
      'is:finished is:wager sort:score:bob show:bob columns:score,payout '
    )
  })

  it('keeps the search in the address, for coming back and for a bookmark', async () => {
    server['GET /api/claims/Tom-runs'] = refused(404, 'not_found')
    await visit('/wagers#is:open+tom')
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
    await visit('/wagers')
    await screen.findByText('4 of 5 entries')
    await userEvent.type(search(), 'rained')
    expect(screen.getByText('Nothing matches this search.')).toBeVisible()
    await userEvent.click(button('Show everything'))
    expect(search()).toHaveFocus()
    expect(names()).toHaveLength(5)
  })

  it('explains what one can type', async () => {
    await visit('/wagers')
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
    await visit('/wagers')
    await screen.findByText('4 of 7 entries')
    expect(screen.queryByText(/^Scores/)).toBeNull() // there is none yet
    await userEvent.click(button('Finished'))
    expect(await screen.findByRole('link', { name: /Good(?! thinking)/ })).toHaveTextContent(
      'Your score: 0.08'
    )
    expect(screen.getByRole('link', { name: /Too late/ })).not.toHaveTextContent('score')
    const order = dropdown('Sort by')
    await pick(order, 'Best score first')
    expect(names()).toEqual(['Good', 'Bad', 'Too-late'])
    await pick(order, 'Worst score first')
    expect(names()).toEqual(['Bad', 'Good', 'Too-late'])
  })

  it('shows what there is if a part cannot be loaded', async () => {
    server[list('wagers')] = refused(500, 'internal')
    server['GET /api/shared'] = refused(500, 'internal')
    await visit('/wagers')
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
          invited: [],
          payout: -270,
          score: 0.18,
        }),
      ],
    })
    await visit('/wagers')
    await screen.findByRole('table', { name: 'Wagers and predictions' })
    expect(rows().slice(0, 3)).toEqual([
      ['Claim', 'Day', 'You say'],
      ['It snowsPrediction', '1 Jan 2199 ', 'Yes 70%'],
      ['The café opensPrediction', '1 Jan 2020 Due', 'Yes 70%'],
    ])
    await userEvent.click(button('Finished'))
    expect(rows()).toEqual([
      ['Claim', 'People', 'Day', 'Result', 'You say', 'Your score', 'You win or lose'],
      ['It rainedPrediction', '–', '1 Jul 2026 ', 'Yes', 'Yes 70%', '–', '–'],
      ['A', 'Tom and Deleted account', '1 Jul 2026 ', 'Yes', 'Yes 70%', '0.18', '-2.70 €'],
      ['All of these together', '', '0.18average of 1', '-2.70 €0 won, 1 lost'],
    ])
    expect(screen.getAllByText('0.18')[0]).toHaveAccessibleDescription(
      'Better than a blind guess, which gets 0.50.'
    )
  })

  it('shows a row beside it, and goes on through the rows', async () => {
    const PAGE = {
      ...{
        version: 1,
        details: 'At the station',
        createdAt: 1,
        editedAt: null,
        editedMadeAt: null,
      },
      ...{
        participants: [],
        entries: [],
        rounds: [],
        waiting: null,
        settlements: [],
        proposals: [],
      },
      ...{
        groups: [],
        logGroups: [{ id: 'G', name: 'Quiz' }],
        logs: [],
        result: null,
        stakes: null,
        expectedOn: null,
        takesPart: true,
      },
      ...{ askAgain: null, link: null },
      may: {
        ...NO_ROUND_WAITS,
        ...{ addEntry: true, addRound: true, edit: true },
        setResult: true,
        delete: true,
      },
    }
    for (const { id, text, outcomes } of PREDICTIONS) {
      server[`GET /api/claims/${id}`] = ok({ ...PAGE, id, text, outcomes })
    }
    await visit('/wagers')
    await userEvent.click(await screen.findByRole('cell', { name: /1 Jan 2199/ }))
    expect(window.location.pathname).toBe('/wagers')
    const beside = within(screen.getByRole('complementary', { name: 'Details beside the table' }))
    expect(beside.getByRole('heading', { name: 'It snows' })).toBeVisible()
    expect(await beside.findByText('At the station')).toBeVisible()
    expect(beside.getByText('Only you and Quiz see it')).toBeVisible()
    expect(screen.getByRole('row', { name: /^It snows/ })).toHaveAttribute('aria-current', 'true')

    // The focus is in the table still
    await userEvent.keyboard('{ArrowDown}')
    expect(beside.getByRole('heading', { name: 'The café opens' })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('complementary', { name: 'Details beside the table' })).toBeNull()
    expect(screen.getByRole('link', { name: /^The café opens/ })).toHaveFocus()

    await userEvent.keyboard('{Enter}')
    expect(window.location.pathname).toBe('/wagers')
    await userEvent.keyboard('{Enter}')
    expect(decodeURI(window.location.pathname)).toBe('/wagers/The-café-opens')
  })

  it('has the buttons of the page beside it, which go on there', async () => {
    const [{ id, text, outcomes }] = PREDICTIONS
    server[`GET /api/claims/${id}`] = ok({ ...MINE, id, text, outcomes })
    const openRow = async () => {
      const { unmount } = await visit('/wagers')
      await userEvent.click(await screen.findByRole('cell', { name: /1 Jan 2199/ }))
      await screen.findByRole('button', { name: 'Update my numbers' })
      return unmount
    }
    let unmount = await openRow()
    await userEvent.click(button('Update my numbers'))
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Update my numbers')
    unmount()

    unmount = await openRow()
    await userEvent.click(button('Resolve'))
    expect(await screen.findByRole('button', { name: 'Yes' })).toBeVisible()
    expect(window.location.pathname).toBe(`/wagers/${id}`)
    unmount()

    await openRow()
    await choose('Delete prediction')
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Delete this prediction?')
    // A reload does not ask again
    expect(window.history.state).toBeNull()
  })

  it('is sorted with a click on the head of a column', async () => {
    await visit('/wagers')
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

  it('stays in the table with every click, and has a link to the page', async () => {
    setWidth(950)
    server['GET /api/claims/Tom-runs'] = refused(404, 'not_found')
    await visit('/wagers')
    const row = await screen.findByRole('row', { name: /Tom runs/ })
    await userEvent.click(within(row).getByText('Yes 70%'))
    await userEvent.click(within(row).getByText('Yes 70%'))
    await userEvent.click(within(row).getByRole('link'))
    expect(window.location.pathname).toBe('/wagers')
    await userEvent.click(screen.getByRole('link', { name: 'Open the page' }))
    expect(await heading('Page not found')).toBeVisible()
    expect(window.location.pathname).toBe('/wagers/Tom-runs')
  })

  it('keeps how wide the details are', async () => {
    server['GET /api/claims/Tom-runs'] = refused(404, 'not_found')
    const open = async () => {
      const { unmount } = await visit('/wagers')
      await userEvent.click(await screen.findByRole('link', { name: /Tom runs/ }))
      return unmount
    }
    const edge = () => screen.getByRole('separator', { name: 'Width of the details' })
    const unmount = await open()
    const before = Number(edge().getAttribute('aria-valuenow'))
    edge().focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(Number(edge().getAttribute('aria-valuenow'))).toBeGreaterThan(before)
    const wide = edge().getAttribute('aria-valuenow')!
    unmount()
    await open()
    expect(edge()).toHaveAttribute('aria-valuenow', wide)
  })
})
