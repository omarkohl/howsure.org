import { describe, expect, it } from 'vitest'
import { finishedOnes, isDue, openOnes } from './claimList'
import { matchesQuery, parseQuery } from './claimQuery'
import type { ClaimSummary } from './claims'
import { toRows, type Shared } from './rows'

const claim = (text: string, rest: Partial<ClaimSummary> = {}): ClaimSummary => ({
  ...{
    id: text,
    text,
    expectedOn: null,
    others: [],
    usernames: [],
    invited: [],
    result: null,
    stakes: null,
  },
  ...{
    payout: null,
    score: null,
    waiting: false,
    hasBet: false,
    shared: false,
    left: false,
    seenBy: null,
  },
  proposals: [],
  bets: [],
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
const TODAY = '2026-12-24'

describe('the lists of the user', () => {
  it('tell open claims from finished ones, without what the user has left', () => {
    const all = [
      claim('A', known('2026-02-01')),
      claim('B'),
      claim('C', known('2026-03-01')),
      claim('D', { left: true, seenBy: null }),
    ]
    expect(openOnes(all).map(c => c.text)).toEqual(['B'])
    expect(finishedOnes(all).map(c => c.text)).toEqual(['C', 'A'])
  })

  it('know what is due, today included', () => {
    const due = (rest: Partial<ClaimSummary>) => isDue(claim('A', rest), TODAY)
    expect(due({ expectedOn: TODAY })).toBe(true)
    expect(due({ expectedOn: '2026-12-25' })).toBe(false)
    expect(due({})).toBe(false)
    expect(due({ expectedOn: TODAY, waiting: true })).toBe(false)
    expect(due({ expectedOn: TODAY, ...known(TODAY) })).toBe(false)
  })
})

describe('the rows with everything', () => {
  const shared = (id: string, rest: Partial<Shared> = {}): Shared => ({
    ...{ id, text: id, expectedOn: null, result: null, sharedAt: 5, logs: [] },
    outcomes: claim('').outcomes,
    wager: {
      people: [
        { kind: 'account', name: null, username: 'bob' },
        { kind: 'account', name: 'Tom', username: 'tom' },
      ],
      ...{ waiting: false, disputed: false, bets: [], stakes: 'eur' },
    },
    ...rest,
  })

  it('have each claim once, with all groups that see it', () => {
    const rows = toRows(
      [claim('Mine', { stakes: 'eur', updatedAt: 9 }), claim('Old')],
      [
        { id: 'G', name: 'Quiz', shared: [shared('Mine'), shared('Theirs')] },
        { id: 'H', name: 'Choir', shared: [shared('Theirs')] },
      ],
      TODAY
    )
    expect(rows.map(r => [r.id, r.isMine, r.groups.map(g => g.name)])).toEqual([
      ['Mine', true, ['Quiz']],
      ['Theirs', false, ['Quiz', 'Choir']],
      ['Old', true, []],
    ])
    const search = (text: string) =>
      rows.filter(r => matchesQuery(r, parseQuery(text))).map(r => r.id)
    expect(search('with:bob with:tom')).toEqual(['Theirs'])
    expect(search('group:quiz is:mine')).toEqual(['Mine'])
  })
})
