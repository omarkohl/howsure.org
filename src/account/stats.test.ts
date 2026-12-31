import { describe, expect, it } from 'vitest'
import { parseQuery, type Row } from './claimQuery'
import {
  balances,
  calibration,
  extremes,
  filtered,
  finishedBy,
  rivals,
  summary,
  type Finished,
} from './stats'

let count = 0
/** A claim that was known 100 seconds after 100. The numbers are [from, probabilities], in percent. */
const claim = (
  numbers: [number, number[]][],
  outcome = 0,
  change: Partial<Finished> = {}
): Finished => ({
  id: String(++count),
  text: 'It rains',
  outcome,
  knownOn: '2026-12-01',
  knownAt: 200,
  stakes: null,
  payout: null,
  score: 0.5,
  duels: [],
  numbers: numbers.map(([from, percent]) => ({ from, probabilities: percent.map(p => p * 100) })),
  ...change,
})
/** Yes or no */
const said = (yes: number, outcome = 0, change?: Partial<Finished>) =>
  claim([[100, [yes, 100 - yes]]], outcome, change)
const three = (one: () => Finished) => [one(), one(), one()]

describe('the user and the others', () => {
  it('counts who was closer, for each person', () => {
    const wager = (...duels: Finished['duels']) => said(70, 0, { stakes: 'eur', duels })
    const bob = (lead: number) => ({ name: 'Bob', username: 'bob', lead })
    const guest = { name: 'Bob', username: null, lead: 0.2 }
    expect(rivals([wager(guest, bob(0.3)), wager(bob(-0.1)), wager(bob(1e-12)), said(60)])).toEqual(
      [
        { name: 'Bob', username: 'bob', wagers: 3, closer: 1, farther: 1 },
        { name: 'Bob', username: null, wagers: 1, closer: 1, farther: 0 },
      ]
    )
  })
})

describe('somebody else', () => {
  const bet = (name: string, score: number | null, isYou = false) => ({
    ...{ isYou, name, username: null, numbers: [6000, 4000], score, payout: 0 },
  })
  const row = (
    id: string,
    knownAt: number,
    bets: Row['bets'],
    outcome: number | null = 1
  ): Row => ({
    ...{ id, text: id, isWager: true, isMine: false, people: [], numbers: [], expectedOn: null },
    outcomes: ['Yes', 'No'].map((label, i) => ({ id: i + 1, label })),
    result: { outcome, knownOn: '2026-12-01', knownAt },
    ...{
      waiting: false,
      invited: [],
      left: false,
      seenBy: null,
      state: null,
      isDue: false,
      groups: [],
    },
    ...{ payout: null, stakes: 'eur', score: null, bets },
  })

  it('has the wagers with a number of theirs and a valid result, the oldest first', () => {
    const rows = [
      row('new', 300, [bet('Bob', 0.32), bet('omar', 0.5, true)]),
      row('old', 100, [bet('Bob', 0.32)]),
      row('without Bob', 200, [bet('Nora', 0.32)]),
      row('no valid result', 200, [bet('Bob', null)], null),
    ]
    const found = finishedBy('bob', rows)
    expect(found.map(c => c.id)).toEqual(['old', 'new'])
    expect(found[1].duels).toMatchObject([{ name: 'omar', lead: expect.closeTo(0.18) }])
    expect(summary(found)).toMatchObject({ score: 0.32, updates: null, favorites: { right: 2 } })
  })
})

describe('the calibration', () => {
  const groups = (claims: Finished[]) =>
    calibration(claims).map(g => [g.from / 100, g.said / 100, g.happened / 100, g.claims])

  it.each<[string, Finished[], number[][]]>([
    ['only the more likely one of two outcomes', three(() => said(20)), [[80, 80, 0, 3]]],
    ['at 50% the first one', three(() => said(50)), [[50, 50, 100, 3]]],
    ['100% in the last group', [said(100), said(90), said(95, 1)], [[90, 95, 200 / 3, 3]]],
    ['the edge in the upper group', three(() => said(60)), [[60, 60, 100, 3]]],
    [
      'each one of more outcomes',
      three(() => claim([[100, [50, 45, 5]]], 1)),
      [
        [0, 5, 0, 3],
        [40, 45, 100, 3],
        [50, 50, 0, 3],
      ],
    ],
    [
      'no group with fewer than three claims',
      [said(70), said(70), claim([[100, [20, 20, 20, 20, 20]]])],
      [],
    ],
    ['nothing from after the result', three(() => claim([[200, [70, 30]]])), []],
    [
      'nothing that was never valid',
      three(() =>
        claim([
          [100, [60, 40]],
          [100, [95, 5]],
        ])
      ),
      [[90, 95, 100, 3]],
    ],
  ])('has %s', (_, claims, expected) => {
    const found = groups(claims)
    expect(found).toHaveLength(expected.length)
    found.forEach((group, i) => group.forEach((n, j) => expect(n).toBeCloseTo(expected[i][j], 8)))
  })

  it('counts each number for as long as it was valid', () => {
    const changed = () =>
      claim([
        [100, [70, 30]],
        [175, [78, 22]],
        [300, [0, 100]],
      ])
    expect(calibration(three(changed))[0].said).toBeCloseTo(7200)
  })
})

describe('the summary', () => {
  it('needs a score', () => {
    expect(summary([])).toBeNull()
    expect(summary([said(70, 0, { score: null })])).toBeNull()
  })

  it('has averages, and how far they are from a blind guess', () => {
    const found = summary([
      said(90, 0, { score: 0.1 }),
      said(70, 0, { score: null }),
      claim([[100, [50, 25, 25]]], 0, { score: 0.5 }),
    ])!
    expect(found.scored).toHaveLength(2)
    expect(found.score).toBeCloseTo(0.3)
    expect(found.guess).toBeCloseTo((0.5 + 2 / 3) / 2)
    expect(found.lead).toBeCloseTo(1 - 0.3 / 0.58333, 4)
  })

  it('counts how often the last favorite happened, if there was one', () => {
    const { favorites } = summary([
      said(80),
      said(20),
      claim(
        [
          [100, [90, 10]],
          [150, [30, 70]],
        ],
        1
      ),
      said(50),
    ])!
    expect(favorites).toEqual({ claims: 3, right: 2, said: (8000 + 8000 + 7000) / 3 })
    expect(summary([said(50)])!.favorites).toBeNull()
  })

  it('compares the first with the last numbers of what was updated', () => {
    const { updates } = summary([
      said(80),
      claim([
        [100, [50, 50]],
        [120, [60, 40]],
        [150, [90, 10]],
        [200, [0, 100]],
      ]),
    ])!
    expect(updates!.claims).toBe(1)
    expect(updates!.first).toBeCloseTo(0.5)
    expect(updates!.last).toBeCloseTo(0.02)
    expect(summary([said(80)])!.updates).toBeNull()
  })

  it('has the average of the last ten after each result', () => {
    const scores = [1, ...Array.from({ length: 10 }, () => 0)]
    const { averages } = summary(scores.map(score => said(70, 0, { score })))!
    expect(averages[0]).toBe(1)
    expect(averages[1]).toBe(0.5)
    expect(averages[9]).toBeCloseTo(0.1)
    expect(averages[10]).toBe(0)
  })
})

const ROW: Row = {
  ...{ id: '', text: '', isWager: false, isMine: true, people: [], outcomes: [], numbers: [] },
  ...{
    expectedOn: null,
    waiting: false,
    invited: [],
    left: false,
    seenBy: null,
    state: null,
    isDue: false,
  },
  ...{ payout: null, stakes: null, score: null, bets: [], groups: [] },
  result: { outcome: null, knownOn: '2026-12-01' },
}

it('filters like the table', () => {
  const old = said(70, 0, { id: 'OLD', knownOn: '2025-01-01' })
  const wager = said(70, 0, { stakes: 'eur', payout: 0 })
  const find = (search: string, rows: Row[] = []) =>
    filtered([old, wager], rows, parseQuery(search))
  expect(find('')).toEqual([old, wager])
  expect(find('is:prediction')).toEqual([old])
  expect(find('is:wager')).toEqual([wager])
  expect(find('after:2026-12-01')).toEqual([wager])
  expect(find('after:2026-12-02')).toEqual([])
  // The list knows more, and what the user has left counts too
  const group = { id: 'CHOIR', name: 'Choir' }
  const row = { ...ROW, id: old.id, groups: [group], left: true, seenBy: null }
  expect(find('group:choir', [row])).toEqual([old])
})

it('names the best and the worst, none of them twice', () => {
  const of = (...scores: number[]) => {
    const { best, worst } = extremes(scores.map(score => ({ ...said(70), score })))
    return [best.map(c => c.score), worst.map(c => c.score)]
  }
  expect(of(0.5)).toEqual([[], []])
  expect(of(0.5, 0.1, 0.9)).toEqual([[0.1], [0.9]])
  expect(of(5, 1, 4, 2, 3, 7, 6)).toEqual([
    [1, 2, 3],
    [7, 6, 5],
  ])
})

it('adds up what the wagers brought, in whole cookies', () => {
  const bet = (stakes: string, payout: number) => said(70, 0, { stakes, payout })
  expect(
    balances([
      said(70),
      bet('cookies', 320),
      bet('cookies', -10),
      bet('eur', 320),
      bet('eur', -10),
      bet('eur', 0),
      bet('eur', 1),
    ])
  ).toEqual([
    { stakes: 'eur', won: 2, lost: 1, total: 311 },
    { stakes: 'cookies', won: 1, lost: 1, total: 200 },
  ])
})
