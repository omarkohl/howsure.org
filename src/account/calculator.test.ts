import Decimal from 'decimal.js'
import { describe, expect, it, vi } from 'vitest'
import type { Wager } from '../domain/wager'
import { decodeWagerFromHash } from '../storage/urlHash'
import {
  changesBy,
  numbersOf,
  problemsOf,
  problemsOfGuests,
  rounded,
  toNewWager,
} from './calculator'

/** A wager as it comes with a link. */
const wagerOf = (params: Record<string, string>): Wager =>
  decodeWagerFromHash(
    `#${new URLSearchParams({
      v: '2',
      c: 'It rains',
      s: 'eur',
      pn: 'Artem,Baani',
      pb: '10,10',
      ol: 'Yes,No',
      pp: '70,30,40,60',
      ...params,
    }).toString()}`
  )!

const THIRDS = {
  ol: 'Sun,Rain,Snow',
  pp: ',,,50,,,20,30,50',
  pn: 'Artem,Baani,Chau',
  pb: '10,10,10',
}

describe('rounding to what the server stores', () => {
  it('leaves whole hundredths alone', () => {
    const wager = wagerOf({ pp: '70.25,29.75,40,60', pb: '10.5,7' })
    expect(rounded(wager)).toEqual(wager)
    expect(changesBy(wager, rounded(wager))).toBeNull()
  })

  it('gives missing hundredths to the first ones, and says who is concerned', () => {
    const wager = wagerOf(THIRDS)
    const after = rounded(wager)
    expect(after.participants.map(p => numbersOf(after, p))).toEqual([
      [3334, 3333, 3333],
      [5000, 2500, 2500],
      [2000, 3000, 5000],
    ])
    const changes = changesBy(wager, after)!
    expect(changes.people.map(p => p.name)).toEqual(['Artem'])
  })

  it('says by how much a payout changes at most, only for the result if there is one', () => {
    const change = (params: Record<string, string>) => {
      const wager = wagerOf({ ...THIRDS, ...params })
      return changesBy(wager, rounded(wager))!.mostMoney.toNumber()
    }
    expect(change({ pb: '0.01,0.01,0.01' })).toBe(0)
    const pb = '10000,10000,10000'
    // Artem gets 54.17 before and 54.83 after if the sun shines, 804.16 and 803.84 if it rains
    expect(['0', '1', '2', ''].map(r => change({ pb, r }))).toEqual([0.66, 0.32, 0.34, 0.66])
  })

  it('never lets anybody risk more than they said', () => {
    const wager = wagerOf({ pb: '10.019,10' })
    const after = rounded(wager)
    expect(after.participants[0].maxBet).toEqual(new Decimal('10.01'))
    expect(changesBy(wager, after)!.people.map(p => p.name)).toEqual(['Artem'])
  })
})

describe('what the server would refuse', () => {
  it.each([
    [{}, []],
    [{ c: '  ' }, ['The claim is empty.']],
    [{ c: '🍞'.repeat(500), d: 'ä'.repeat(5000) }, []],
    [{ c: '🍞'.repeat(501) }, ['The claim has 501 characters. At most 500 are possible.']],
    [
      { d: 'ä'.repeat(5001) },
      ['The text in “Details” has 5001 characters. At most 5000 are possible.'],
    ],
    [{ s: 'nuts' }, ['Choose the stakes: the present ones are not known.']],
    [
      { pb: ',0.001' },
      ['Artem needs a max bet of at least 0.01.', 'Baani needs a max bet of at least 0.01.'],
    ],
    [{ pb: '99999999.99,100000000' }, ['The max bet of Baani is more than 99,999,999.99.']],
    [
      { pb: 'NaN,Infinity' },
      [
        'Artem needs a max bet of at least 0.01.',
        'The max bet of Baani is more than 99,999,999.99.',
      ],
    ],
    [{ pp: '70,20.5,40,60' }, ['The predictions of Artem add up to 90.5%, not to 100%.']],
    [{ pp: '70,30,NaN,60' }, ['The predictions of Baani add up to NaN%, not to 100%.']],
    [{ pp: '70,30,-10,110' }, ['The predictions of Baani must be between 0% and 100%.']],
    [{ ol: 'Yes, ' }, ['Outcome 2 has no name.']],
    [
      { ol: `Yes,${'x'.repeat(101)}` },
      ['The name of outcome 2 has 101 characters. At most 100 are possible.'],
    ],
    [{ ol: 'Yes, Yes ' }, ['Two outcomes are called “Yes”.']],
    [{ ol: 'Yes', pp: '100,100' }, ['A wager needs 2 to 8 outcomes.']],
    [{ pn: 'Artem', pb: '1', pp: '100,0' }, ['A wager needs 2 to 8 participants.']],
  ])('is said in the words of the calculator: %o', (params, problems) => {
    expect(problemsOf(rounded(wagerOf(params)))).toEqual(problems)
  })

  it('names of guests, which depend on who the user is', () => {
    const problems = (names: string, you: number) => {
      const wager = wagerOf({ pn: names, pb: '1,1,1', pp: '50,50,50,50,50,50' })
      return problemsOfGuests(wager, wager.participants[you], 'omar')
    }
    expect(problems('Ann,Bo,Cy', 0)).toEqual([])
    expect(problems('Ann, ann ,Cy', 0)).toEqual([])
    expect(problems('Jo Ann,jo  ann,Cy', 2)).toHaveLength(1)
    expect(problems('Zo\u00eb,Zoe\u0308,Cy', 2)).toHaveLength(1)
    expect(problems('you,Omar,Cy', 0)).toEqual([
      'Omar would be a guest, but that is what you are called.',
    ])
    expect(problems('you,Omar,Cy', 1)).toEqual([
      'you would be a guest, but that is what you are called.',
    ])
    expect(problems('Ann, ann ,Cy', 2)).toEqual([
      'Two guests are called Ann. Nobody could tell who has to pay.',
    ])
    expect(problems(' ,  ,Cy', 2)).toEqual(['Person 1 has no name.', 'Person 2 has no name.'])
    expect(problems(`Ann,${'b'.repeat(51)},Cy`, 0)).toEqual([
      `The name ${'b'.repeat(51)} has 51 characters. At most 50 are possible.`,
    ])
    expect(problems(`${'b'.repeat(51)},Ann,Cy`, 0)).toEqual([])
  })
})

describe('what the server gets', () => {
  it('keeps the order of the people and the spaces of the claim', () => {
    const wager = rounded(
      wagerOf({ ...THIRDS, c: ' It rains ', pn: 'Artem, Baani ,Chau', pb: '10,7.5,3' })
    )
    expect(toNewWager(wager, wager.participants[1])).toEqual({
      text: ' It rains ',
      details: '',
      outcomes: ['Sun', 'Rain', 'Snow'],
      stakes: 'eur',
      participants: [
        { name: 'Artem', probabilities: [3334, 3333, 3333], maxBet: 1000 },
        { name: null, probabilities: [5000, 2500, 2500], maxBet: 750 },
        { name: 'Chau', probabilities: [2000, 3000, 5000], maxBet: 300 },
      ],
    })
  })

  it('takes a result along, as known today', () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 24, 23, 59) })
    const wager = rounded(wagerOf({ r: '1' }))
    expect(toNewWager(wager, wager.participants[0]).result).toEqual({
      outcome: 1,
      knownOn: '2026-12-24',
      knownAt: Date.now() / 1000,
    })
    vi.useRealTimers()
  })
})
