import Decimal from 'decimal.js'
import { calculateResults, calculateSettlements } from '../domain/brier'
import { createSeededPRNG } from '../domain/prng'
import type { Settlement } from '../domain/wager'
import type { Claim } from '../account/claims'
import { settlementsOf } from '../account/proposals'

/**
 * The content of shared/scoring-cases.json: what this app calculates for a list of wagers, so
 * that the server can be tested against it. `make scoring-cases` writes the file.
 *
 * All numbers are whole, as in the database: hundredths of a percent, cents (hundredths of a
 * cookie), Brier scores in 1/10^8. Participants and outcomes are positions in the lists.
 */
export interface ScoringCases {
  wagers: WagerCase[]
  settlements: SettlementCase[]
  claims: ClaimCase[]
  prng: PrngCase[]
}

interface WagerInput {
  name: string
  claim: string
  maxBets: number[]
  /** One row for each participant, one number for each outcome */
  predictions: number[][]
  outcome: number
}

interface WagerCase extends WagerInput {
  briers: number[]
  payouts: number[]
  settlements: Transfer[]
}

interface SettlementCase {
  name: string
  payouts: number[]
  settlements: Transfer[]
}

/** Several rounds of one claim, and one result after the other: each corrects the one before. */
interface ClaimInput {
  name: string
  claim: string
  people: number
  rounds: RoundInput[]
  /** `outcome` is null without a valid result. */
  results: ResultInput[]
}

interface ResultInput {
  outcome: number | null
  knownAt: number
  allRounds: boolean
  /** Which of the payments that are open after this result are received before the next one, by position */
  received?: number[]
}

interface RoundInput {
  startedAt: number
  /** For each person who takes part, by position */
  bets: { person: number; maxBet: number; predictions: number[] }[]
}

interface ClaimCase extends ClaimInput {
  /** What is still to pay after each result */
  settlements: Transfer[][]
}

interface PrngCase {
  name: string
  seed: string
  values: number[]
}

/** From, to, amount */
type Transfer = [number, number, number]

const CLAIM = 'Will it rain?'

/** Yes/no predictions from the numbers for "yes" */
const yes = (...numbers: number[]) => numbers.map(n => [n, 10000 - n])

/** The same max bet for everybody */
const each = (people: number, maxBet: number) => Array<number>(people).fill(maxBet)

function wager(
  name: string,
  maxBets: number[],
  predictions: number[][],
  outcome = 0,
  claim = CLAIM
): WagerInput {
  return { name, claim, maxBets, predictions, outcome }
}

const basics = [
  wager('example of the README: 70%, 30% and 50%', each(3, 4000), yes(7000, 3000, 5000)),
  wager('the same example with the other result', each(3, 4000), yes(7000, 3000, 5000), 1),
  wager('sure and right against sure and wrong: the whole max bet', each(2, 5000), yes(10000, 0)),
  wager('everybody says the same: nobody pays', each(3, 5000), yes(4000, 4000, 4000)),
  wager('only the lowest max bet counts', [5000, 99900, 4000], yes(7000, 4000, 2000)),
  wager('a max bet of 0: nobody pays', [5000, 0], yes(7000, 4000)),
  wager('two decimals: thirds against 0.01% and 99.98%', each(2, 5000), [
    [3333, 3333, 3334],
    [1, 9998, 1],
  ]),
  wager(
    'the outcome that everybody ruled out',
    each(3, 2000),
    [
      [5000, 5000, 0],
      [2500, 7500, 0],
      [10000, 0, 0],
    ],
    2
  ),
  wager(
    'one of eight is right: rounding gives them 3 cents more than the max bet',
    each(8, 10000),
    yes(10000, 0, 0, 0, 0, 0, 0, 0)
  ),
  wager(
    'one of eight is wrong: rounding takes 3 cents more than the max bet',
    each(8, 10000),
    yes(0, 10000, 10000, 10000, 10000, 10000, 10000, 10000)
  ),
  wager('largest max bet: 99,999,999.99', each(8, 9999999999), yes(10000, 0, 1, 9999, 7, 13, 1, 1)),
]

const rounding = [
  wager('half a cent, 2 people: away from zero', each(2, 5000), yes(2500, 6000)),
  wager('half a cent, 3 people', each(3, 7500), yes(1000, 10000, 0)),
  wager(
    'half a cent, 4 people, one also pays the rest',
    each(4, 7500),
    yes(9800, 9600, 5900, 9100)
  ),
  wager('half a cent, 4 people', each(4, 7500), yes(9500, 5500, 5000, 8000)),
  wager('half a cent, 5 people', each(5, 1000), yes(0, 4000, 0, 8000, 3000)),
  wager('half a cent, 6 people', each(6, 5000), yes(7000, 7000, 3500, 9000, 3500, 3500)),
  wager('half a cent, 7 people', each(7, 2000), yes(9200, 6500, 900, 7300, 8800, 7300, 900)),
  wager(
    'half a cent, 8 people',
    each(8, 7500),
    yes(500, 9000, 5000, 3000, 6000, 10000, 8500, 5000)
  ),
  wager('a rest of 2 cents', each(5, 100), yes(7400, 7400, 5000, 7400, 7400)),
  wager('a rest of -2 cents', each(5, 100), yes(4500, 4500, 4500, 4500, 5500)),
  wager('a rest of 3 cents', each(7, 500), yes(8000, 8000, 5500, 8000, 8000, 8000, 8000)),
  wager('a rest of -3 cents', each(7, 2000), yes(8500, 0, 8500, 2000, 8500, 2000, 2000)),
  wager('all payouts below half a cent: nobody pays', each(3, 1), yes(6000, 5000, 5500)),
  wager('the only payout is a rest: nobody pays', each(3, 1), yes(10000, 2928, 2928)),
  wager('stake of one cent, sure against sure', each(2, 1), yes(10000, 0)),
]

/**
 * If several payouts are the largest, the seed decides who gets the rest: one number for each
 * further one, so different claims give it to different people.
 */
const TIED: [string, number[], number[][]][] = [
  ['2 of 5', each(5, 500), yes(400, 7100, 7100, 400, 2100)],
  ['3 of 4, two of them losing', each(4, 2000), yes(9800, 10000, 3600, 3600)],
  ['7 of 8', each(8, 100), yes(9000, 10000, 7000, 10000, 7000, 10000, 7000, 7000)],
]
const TIE_CLAIMS = [
  CLAIM,
  'Will it snow?',
  'Will Jane win?',
  '',
  'Wird es im März schöner?',
  '明日は雨が降りますか？',
  'Will 🌧️ beat ☀️ in the 👩‍🚀 poll?',
]
const ties = [
  ...TIED.flatMap(([who, maxBets, predictions]) =>
    TIE_CLAIMS.map(claim =>
      wager(`tie for the rest, ${who}: "${claim}"`, maxBets, predictions, 0, claim)
    )
  ),
  wager(
    'a tie that a larger payout overtakes also uses up a number',
    each(5, 500),
    yes(1000, 1000, 5000, 5000, 2000),
    0,
    ''
  ),
]

/** Made-up numbers, always the same for the same sizes */
function sized(people: number, outcomes: number): WagerInput {
  const name = `${people} people, ${outcomes} outcomes`
  const random = createSeededPRNG(name)
  const below = (n: number) => Math.floor(random() * n)
  const predictions = Array.from({ length: people }, () => {
    const weights = Array.from({ length: outcomes }, () => below(1000))
    const total = weights.reduce((a, b) => a + b, 1)
    const row = weights.map(w => Math.floor((w * 10000) / total))
    row[below(outcomes)] += 10000 - row.reduce((a, b) => a + b, 0)
    return row
  })
  const maxBets = Array.from({ length: people }, () => 100 + below(9900))
  return wager(name, maxBets, predictions, below(outcomes))
}

const sizes = [2, 3, 4, 5, 6, 7, 8].flatMap(people => [
  sized(people, 2),
  sized(people, 3),
  sized(people, people),
  sized(people, 8),
])

const netAmounts: [string, number[]][] = [
  ['nothing to pay', [0, 0, 0]],
  ['one pays one', [-1080, 1080]],
  ['one pays several, the largest amount first', [100, -600, 300, 200]],
  ['several pay one, the largest amount first', [-100, 600, -300, -200]],
  ['a payment is split between two', [500, 300, -600, -200]],
  ['equal amounts keep the order of the participants', [100, -100, 100, -100, 100, -100]],
  ['equal amounts behind a larger one', [-200, 100, 300, 100, -100, -200]],
  ['a zero in between is left out', [-50, 0, 50]],
  ['8 people', [-725, 467, 997, -1086, 996, -217, -217, -215]],
  ['sum of several rounds', [1013, 4, -2100, 1083]],
]

const round = (startedAt: number, ...bets: [person: number, maxBet: number, yes: number][]) => ({
  startedAt,
  bets: bets.map(([person, maxBet, n]) => ({ person, maxBet, predictions: [n, 10000 - n] })),
})
const result = (outcome: number | null, knownAt: number, allRounds = false) => ({
  ...{ outcome, knownAt, allRounds },
})

/** Three people in the first round at 100, others in the second one at 200, all in the third one at 300 */
const ROUNDS = [
  round(100, [0, 4000, 7000], [1, 4000, 3000], [2, 4000, 5000]),
  round(200, [1, 1500, 8000], [3, 2500, 1500]),
  round(300, [0, 9999, 6500], [1, 777, 9100], [2, 5000, 200], [3, 1000, 5000]),
]

const claims: ClaimInput[] = [
  ['all rounds together', [result(0, 1000)]],
  ['a round that has started in the same second counts', [result(1, 200)]],
  ['the last two are late', [result(0, 199)]],
  ['the last two are late, but count all the same', [result(0, 199, true)]],
  ['all are late', [result(0, 99)]],
  ['no valid result', [result(null, 1000, true)]],
  ['the other outcome is a correction', [result(0, 1000), result(1, 1000)]],
  ['an earlier day is a correction', [result(0, 1000), result(0, 250), result(0, 150)]],
  ['late rounds count after a correction', [result(1, 150), result(1, 150, true), result(1, 150)]],
  [
    'no valid result any more, and one again',
    [result(0, 1000), result(null, 1000), result(0, 250)],
  ],
].map(([name, results]) => ({
  ...{ name: name as string, claim: CLAIM, people: 4, rounds: ROUNDS },
  results: results as ClaimInput['results'],
}))

/** Rests are given out in each round, before the sum. */
const restsOfRounds: ClaimInput = {
  name: 'the rests of three rounds',
  claim: 'Will 🌧️ beat ☀️ in the 👩‍🚀 poll?',
  people: 5,
  rounds: [100, 200, 300].map(at =>
    round(at, [0, 500, 400], [1, 500, 7100], [2, 500, 7100], [3, 500, 400], [4, 500, 2100])
  ),
  results: [result(0, 1000), result(1, 250)],
}

/** What is received counts, and too much comes back. */
const paidBeforeCorrections: ClaimInput = {
  name: 'payments received before a correction',
  claim: CLAIM,
  people: 3,
  rounds: ROUNDS.slice(0, 1),
  results: [
    { ...result(0, 1000), received: [0] },
    { ...result(1, 1000), received: [1] },
    result(null, 1000),
  ],
}

const SEEDS: [string, string][] = [
  ['empty', ''],
  ['ASCII', CLAIM],
  ['umlauts', 'Wird es im März schöner?'],
  ['the same umlauts as two characters', 'Wird es im März schöner?'.normalize('NFD')],
  ['Japanese', '明日は雨が降りますか？'],
  ['emoji: two UTF-16 units each', '🌧️☀️👩‍🚀'],
  ['line breaks, tabs and quotes', 'a\nb\t"c" \\ \'d\''],
  [
    'the longest claim: 500 characters',
    'Will it rain in Gotham City on Sunday? '.repeat(13).slice(0, 500),
  ],
]

export function scoringCases(): ScoringCases {
  return {
    wagers: [...basics, ...rounding, ...ties, ...uniqueByName(sizes)].map(calculate),
    settlements: netAmounts.map(([name, payouts]) => ({
      name,
      payouts,
      settlements: calculateSettlements(
        payouts.map((amount, i) => ({ participantId: `${i}`, amount: new Decimal(amount) }))
      ).map(s => transfer(s, 1)),
    })),
    claims: [...claims, restsOfRounds, paidBeforeCorrections].map(settle),
    prng: SEEDS.map(([name, seed]) => {
      const next = createSeededPRNG(seed)
      return { name, seed, values: [next(), next(), next(), next()] }
    }),
  }
}

function uniqueByName(inputs: WagerInput[]): WagerInput[] {
  return [...new Map(inputs.map(input => [input.name, input])).values()]
}

function calculate(input: WagerInput): WagerCase {
  const { claim, maxBets, predictions, outcome } = input
  const { brierScores, payouts, settlements } = calculateResults(
    maxBets.map((maxBet, i) => ({ id: `${i}`, name: '', maxBet: new Decimal(maxBet).div(100) })),
    predictions.flatMap((row, i) =>
      row.map((probability, j) => ({
        participantId: `${i}`,
        outcomeId: `${j}`,
        probability: new Decimal(probability).div(100),
        touched: true,
      }))
    ),
    predictions[0].map((_, j) => ({ id: `${j}`, label: '' })),
    `${outcome}`,
    claim
  )
  return {
    ...input,
    briers: brierScores.map(b => whole(b.score, 1e8)),
    payouts: payouts.map(p => whole(p.amount, 100)),
    settlements: settlements.map(s => transfer(s, 100)),
  }
}

/** As the page of a claim shows it before somebody agrees: see `settlementsOf`. Ids are positions plus one. */
function settle(input: ClaimInput): ClaimCase {
  const { people, rounds, results, claim: text } = input
  type Parts = 'text' | 'outcomes' | 'participants' | 'entries' | 'rounds' | 'settlements'
  const claim: Pick<Claim, Parts> = {
    text,
    settlements: [],
    outcomes: ['Yes', 'No'].map((label, i) => ({ id: i + 1, label })),
    participants: Array.from({ length: people }, (_, i) => ({
      ...{ id: i + 1, kind: 'account' as const, name: `person${i}`, username: `person${i}` },
      leftAt: null,
    })),
    entries: rounds.flatMap(({ bets }, i) =>
      bets.map(({ person, predictions }) => ({
        ...{ id: i * people + person + 1, participant: person + 1, round: i + 1 },
        ...{ createdAt: 0, madeAt: null, note: '', mayDelete: false },
        probabilities: predictions,
      }))
    ),
    rounds: rounds.map(({ startedAt, bets }, i) => ({
      ...{ number: i + 1, createdAt: startedAt, revealedAt: startedAt, counts: true },
      ...{ cancelledAt: null, mayCancel: false },
      participants: bets.map(({ person, maxBet }) => ({
        ...{ participant: person + 1, maxBet, brier: null, payout: null },
      })),
    })),
  }
  return {
    ...input,
    settlements: results.map(({ outcome, knownAt, allRounds, received = [] }) => {
      const open = settlementsOf(claim as Claim, {
        ...{ outcome: outcome === null ? null : outcome + 1, knownOn: '', knownAt, allRounds },
      })
      for (const position of received) {
        const id = claim.settlements.length + 1
        claim.settlements.push({ ...open[position], id, receivedAt: knownAt, mayMark: false })
      }
      return open.map(({ from, to, amount }): Transfer => [from - 1, to - 1, amount])
    }),
  }
}

function transfer(s: Settlement, unit: number): Transfer {
  return [Number(s.fromParticipantId), Number(s.toParticipantId), whole(s.amount, unit)]
}

function whole(value: Decimal, unit: number): number {
  const scaled = value.times(unit)
  if (!scaled.isInteger()) throw new Error(`${scaled} is not a whole number`)
  return scaled.toNumber() + 0 // JSON has no -0
}
