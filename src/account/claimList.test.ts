import { describe, expect, it } from 'vitest'
import { arrange, ordersFor } from './claimList'
import type { ClaimSummary } from './claims'

const claim = (text: string, rest: Partial<ClaimSummary> = {}): ClaimSummary => ({
  ...{
    id: text,
    text,
    expectedOn: null,
    others: [],
    usernames: [],
    result: null,
    stakes: null,
    payout: null,
    score: null,
    waiting: false,
    asked: false,
    hasBet: false,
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
  updatedAt: 1,
  ...rest,
})
const known = (knownOn: string) => ({
  result: { outcome: 1, knownOn, knownAt: 0, setAt: 1, madeAt: null },
})

const ALL = { view: 'open', search: '', order: 'newest', today: '2026-12-24' } as const
const names = (claims: ClaimSummary[], how: Partial<Parameters<typeof arrange>[1]>) =>
  arrange(claims, { ...ALL, ...how }).map(c => c.text)

describe('arrange', () => {
  const claims = [
    claim('Later', { expectedOn: '2027-01-01', updatedAt: 5 }),
    claim('Some day', { updatedAt: 9 }),
    claim('Today', { expectedOn: '2026-12-24', updatedAt: 7 }),
    claim('Long ago', { expectedOn: '2026-01-01', updatedAt: 6 }),
  ]

  it('keeps the order of the server unless asked for another one', () => {
    expect(names(claims, {})).toEqual(['Later', 'Some day', 'Today', 'Long ago'])
    expect(names(claims, { order: 'expected' })).toEqual(['Long ago', 'Today', 'Later', 'Some day'])
    expect(names(claims, { order: 'updated' })).toEqual(['Some day', 'Today', 'Long ago', 'Later'])
    const finished = [claim('A', known('2026-02-01')), claim('B', known('2026-03-01'))]
    expect(names(finished, { view: 'finished', order: 'known' })).toEqual(['B', 'A'])
  })

  it('tells open claims from finished ones', () => {
    const both = [claim('A', known('2026-02-01')), claim('B')]
    expect(names(both, {})).toEqual(['B'])
    expect(names(both, { view: 'finished' })).toEqual(['A'])
    expect(names(both, { view: 'all' })).toEqual(['A', 'B'])
  })

  it('shows those that the user has left only on their own', () => {
    const some = [claim('A'), claim('B', { left: true, ...known('2026-02-01') })]
    expect(names(some, {})).toEqual(['A'])
    expect(names(some, { view: 'finished' })).toEqual([])
    expect(names(some, { view: 'all' })).toEqual(['A'])
    expect(names(some, { view: 'left' })).toEqual(['B'])
  })

  it('finds what is due, today included', () => {
    expect(names(claims, { view: 'due' })).toEqual(['Today', 'Long ago'])
  })

  it('searches for all words in the claim, the outcomes and the people', () => {
    const wagers = [
      claim('Which cake is gone first?', {
        outcomes: [
          { id: 1, label: 'Käsekuchen' },
          { id: 2, label: 'Apple pie' },
        ],
        others: ['Jürgen', null],
        usernames: [null, null],
      }),
      claim('Tom runs', { others: ['Tom'], usernames: [null] }),
    ]
    expect(names(wagers, { search: 'jurgen CAKE' })).toEqual(['Which cake is gone first?'])
    expect(names(wagers, { search: ' kasek ' })).toEqual(['Which cake is gone first?'])
    expect(names(wagers, { search: 'tom cake' })).toEqual([])
    expect(names(wagers, { search: 'null' })).toEqual([])
    expect(names(wagers, { search: '  ' })).toHaveLength(2)
  })
})

it('offers only orders that change something', () => {
  expect(ordersFor('open', false)).toContain('updated')
  expect(ordersFor('due', true)).toEqual(['newest', 'expected'])
  expect(ordersFor('finished', false)).toEqual(['newest', 'known', 'best', 'worst'])
  expect(ordersFor('all', true)).toEqual(['newest', 'expected', 'known', 'best', 'worst'])
})
