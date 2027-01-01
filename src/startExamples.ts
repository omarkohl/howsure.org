import Decimal from 'decimal.js'
import { createDefaultWager } from './domain/defaults'
import type { Prediction } from './domain/wager'
import { t, type Text } from './i18n'
import { encodeWagerToHash } from './storage/urlHash'

/** The wagers that the start page offers. They are links to the calculator: nothing is stored. */

export interface Question {
  claim: Text
  /** How to tell who was right */
  rule: Text
}

export const QUESTIONS_2027: readonly Question[] = [
  {
    claim: 'One of us moves house in 2027',
    rule: 'One of the people in this wager has a new main address before 1 January 2028.',
  },
  {
    claim: 'One of us starts a new job in 2027',
    rule: 'A new employer, or working for oneself for the first time.',
  },
  {
    claim: 'All of us meet at least once in 2027',
    rule: 'Everyone in this wager is in the same room at the same time.',
  },
  {
    claim: 'One of us visits a new country in 2027',
    rule: 'A country where this person has never been. Changing planes does not count.',
  },
  {
    claim: 'One of us keeps a New Year’s resolution all year',
    rule: 'The resolution is named now, and kept until 31 December 2027.',
  },
  {
    claim: 'It snows where we live on 24 December 2027',
    rule: 'One of us sees snow fall at home, at any time of that day.',
  },
  {
    claim: '2027 will be the warmest year on record',
    rule: 'As in the annual report of the Copernicus Climate Change Service, early in 2028.',
  },
  {
    claim: 'A European team wins the 2027 Women’s World Cup',
    rule: 'The winner of the final of the FIFA tournament in Brazil.',
  },
  {
    claim: 'NASA launches the Artemis III crew in 2027',
    rule: 'The rocket lifts off with astronauts before 1 January 2028.',
  },
  {
    claim: 'One euro is worth more than 1.20 US dollars at the end of 2027',
    rule: 'The reference rate of the European Central Bank on its last working day of 2027.',
  },
]

/** In the language of the moment. Call while rendering. */
export function questionHash({ claim, rule }: Question): string {
  return encodeWagerToHash({
    ...createDefaultWager(),
    claim: t(claim),
    details: t(rule),
    stakes: 'cookies',
  })
}

/** Two friends see it differently, and it has rained: who pays whom. */
export function exampleHash(): string {
  const blank = createDefaultWager()
  const participants = [
    { ...blank.participants[0], name: 'Bob', maxBet: new Decimal(10), touched: true },
    { ...blank.participants[1], name: 'Nora', maxBet: new Decimal(10), touched: true },
  ]
  const [yes, no] = blank.outcomes
  const numbersOf = (participantId: string, percent: number): Prediction[] => [
    { participantId, outcomeId: yes.id, probability: new Decimal(percent), touched: true },
    { participantId, outcomeId: no.id, probability: new Decimal(100 - percent), touched: true },
  ]
  return encodeWagerToHash({
    ...blank,
    claim: t('It rains on Saturday'),
    stakes: 'cookies',
    participants,
    predictions: [...numbersOf(participants[0].id, 80), ...numbersOf(participants[1].id, 45)],
    resolvedOutcomeId: yes.id,
  })
}
