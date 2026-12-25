import { describe, expect, it } from 'vitest'
import { UNCHANGED } from '../test/fakeServer'
import type { Claim } from './claims'
import type { ClaimChange } from './outbox'
import { rebased } from './rebase'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'

const entry = (id: number, yes: number): Claim['entries'][number] => ({
  id,
  participant: 5,
  round: null,
  createdAt: id,
  madeAt: null,
  probabilities: [yes, 10_000 - yes],
  note: '',
  mayDelete: true,
})

const SEEN: Claim = {
  ...NOT_SHARED,
  id: 'RAIN',
  text: 'It rains',
  details: 'In Berlin',
  expectedOn: null,
  createdAt: 1,
  ...UNCHANGED,
  stakes: null,
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [{ id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null }],
  entries: [entry(1, 7000)],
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

const now = (what: Partial<Claim>): Claim => ({ ...SEEN, version: 2, ...what })
const NEW_NUMBERS = now({ entries: [...SEEN.entries, entry(2, 9000)] })
const RESULT = { outcome: 1, knownOn: '2026-12-01', knownAt: 5, setAt: 5, madeAt: null }
const FINISHED = now({ result: RESULT, may: { ...SEEN.may, addEntry: false, addRound: false } })

const numbers: ClaimChange = {
  kind: 'numbers',
  claim: SEEN,
  body: { probabilities: [1000, 9000], note: '' },
}
const result: ClaimChange = {
  kind: 'result',
  claim: SEEN,
  body: { outcome: 2, knownOn: '2026-12-02' },
}
const bet: ClaimChange = {
  kind: 'bet',
  claim: SEEN,
  body: {
    stakes: 'eur',
    own: { probabilities: [7000, 3000], note: '', maxBet: 100 },
    guests: [{ name: 'Baani', probabilities: [4000, 6000], maxBet: 100 }],
  },
}
const edit = (what: Partial<Extract<ClaimChange, { kind: 'edit' }>['body']>): ClaimChange => ({
  kind: 'edit',
  claim: SEEN,
  body: {
    text: SEEN.text,
    details: SEEN.details,
    expectedOn: SEEN.expectedOn,
    outcomes: SEEN.outcomes,
    ...what,
  },
})

describe('a change of a claim that was changed elsewhere', () => {
  it('goes on if both are about something else', () => {
    const present = now({ details: 'In Hamburg' })
    for (const change of [numbers, result, bet]) {
      expect(rebased(change, present)).toEqual({ ...change, claim: present })
    }
    expect(rebased(result, NEW_NUMBERS)).toEqual({ ...result, claim: NEW_NUMBERS })
  })

  it('is a conflict if both are about the same', () => {
    expect(rebased(numbers, NEW_NUMBERS)).toBeNull()
    expect(rebased(bet, NEW_NUMBERS)).toBeNull()
    expect(rebased(result, FINISHED)).toBeNull()
    expect(rebased(bet, now({ text: 'It pours' }))).toBeNull() // that is another bet
  })

  it('is a conflict if it is not possible any more', () => {
    expect(rebased(numbers, FINISHED)).toBeNull()
    expect(rebased(bet, FINISHED)).toBeNull()
  })

  it('is a conflict if the outcomes are others', () => {
    const present = now({ outcomes: [SEEN.outcomes[0], { id: 3, label: 'Perhaps' }] })
    for (const change of [numbers, result, bet]) expect(rebased(change, present)).toBeNull()
  })

  it('joins two edits of different fields', () => {
    const present = now({
      details: 'In Hamburg',
      outcomes: [{ id: 1, label: 'Sure' }, SEEN.outcomes[1]],
    })
    expect(rebased(edit({ text: 'It pours' }), present)).toMatchObject({
      claim: { version: 2 },
      body: { text: 'It pours', details: 'In Hamburg', outcomes: present.outcomes },
    })
  })

  it('asks if two edits change the same field, unless both say the same', () => {
    const mine = edit({ text: 'It pours' })
    expect(rebased(mine, now({ text: 'It drizzles' }))).toBeNull()
    expect(rebased(mine, now({ text: 'It pours' }))).not.toBeNull()
  })

  it('does not take other outcomes if there are other numbers by now', () => {
    const outcomes = [...SEEN.outcomes, { id: undefined, label: 'Perhaps' }]
    const mine = edit({ outcomes, entry: { probabilities: [5000, 3000, 2000], note: '' } })
    expect(rebased(mine, now({ details: 'In Hamburg' }))).toMatchObject({ body: { outcomes } })
    expect(rebased(mine, NEW_NUMBERS)).toBeNull()
  })
})
