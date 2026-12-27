import { describe, expect, it } from 'vitest'
import { choose, formatQuery, matchesQuery, parseQuery, type Row } from './claimQuery'

const row = (text: string, rest: Partial<Row> = {}): Row => ({
  id: text,
  text,
  isWager: false,
  isMine: true,
  people: [],
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  numbers: [7000, 3000],
  expectedOn: null,
  result: null,
  waiting: false,
  left: false,
  state: null,
  isDue: false,
  payout: null,
  stakes: null,
  score: null,
  groups: [],
  ...rest,
})
const person = (name: string, username: string | null = null) => ({ name, username })

const ROWS: Row[] = [
  row('It snows', { expectedOn: '2027-01-01' }),
  row('The café opens', { expectedOn: '2026-01-01', isDue: true }),
  row('Tom runs', { isWager: true, people: [person('Tom'), person('Bob Ross', 'bob')] }),
  row('Sarah wins', {
    isWager: true,
    isMine: false,
    people: [person('Sarah', 'sarah'), person('Tom', 'tom')],
    result: { outcome: 1, knownOn: '2026-09-12' },
    groups: [{ id: 'G', name: 'Quiz night' }],
  }),
  row('Gone', { isWager: true, left: true }),
]
const found = (text: string) => ROWS.filter(r => matchesQuery(r, parseQuery(text))).map(r => r.text)

describe('a search', () => {
  it('finds words in the claim, the outcomes and the names, without case and accents', () => {
    expect(found('cafe')).toEqual(['The café opens'])
    expect(found('TOM')).toEqual(['Tom runs', 'Sarah wins'])
    expect(found('tom wins')).toEqual(['Sarah wins'])
    expect(found('"it snows"')).toEqual(['It snows'])
  })

  it('narrows by state and kind', () => {
    expect(found('')).toHaveLength(4) // without what the user has left
    expect(found('is:open')).toEqual(['It snows', 'The café opens', 'Tom runs'])
    expect(found('is:due')).toEqual(['The café opens'])
    expect(found('is:finished')).toEqual(['Sarah wins'])
    expect(found('is:left')).toEqual(['Gone'])
    expect(found('is:prediction')).toEqual(['It snows', 'The café opens'])
    expect(found('IS:Wager is:mine')).toEqual(['Tom runs'])
    expect(found('is:others')).toEqual(['Sarah wins'])
  })

  it('narrows by person, group and day', () => {
    expect(found('with:bob')).toEqual(['Tom runs'])
    expect(found('with:tom with:sarah')).toEqual(['Sarah wins'])
    expect(found('with:"bob ross"')).toEqual(['Tom runs'])
    expect(found('group:"quiz night"')).toEqual(['Sarah wins'])
    // When the result was known, else when it is expected
    expect(found('after:2026-09 before:2026-10')).toEqual(['Sarah wins'])
    expect(found('after:2026-10-01')).toEqual(['It snows'])
    expect(found('before:2026-01-01')).toEqual([])
  })

  it('takes what it does not know as words', () => {
    expect(parseQuery('is:strange foo:bar with:').words).toEqual(['is:strange', 'foo:bar', 'with:'])
  })
})

describe('the filters', () => {
  it('write what one could type too', () => {
    const query = parseQuery('cafe with:"Bob Ross" is:open sort:-score')
    expect(query).toMatchObject({ state: 'open', people: ['Bob Ross'], sort: 'score', down: true })
    expect(formatQuery(query)).toBe('is:open with:"Bob Ross" sort:-score cafe')
    expect(formatQuery(choose(query, { state: null, kind: 'wager', people: [] }))).toBe(
      'is:wager sort:-score cafe'
    )
    expect(parseQuery(formatQuery(query))).toEqual(query)
  })
})
