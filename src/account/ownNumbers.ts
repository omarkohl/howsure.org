import Decimal from 'decimal.js'
import {
  autoDistribute,
  isCompleteTotal,
  participantTotal,
  roundToHundredths,
  setPrediction,
} from '../domain/predictions'
import type { Outcome, Prediction } from '../domain/wager'

/** The user, for the rules in src/domain; in a form with guests, whoever a list of numbers is about. */
export const ME = 'me'

/** A number from the server, in hundredths of a percent. */
export function ownNumber(outcomeId: string, hundredths: number): Prediction {
  return {
    participantId: ME,
    outcomeId,
    probability: new Decimal(hundredths).div(100),
    touched: true,
  }
}

/** What the server gets: whole hundredths, in the order of the outcomes. */
export function toHundredths(numbers: Prediction[]): number[] {
  return numbers.map(p => p.probability.times(100).toNumber())
}

/**
 * The numbers for a set of outcomes that may have changed: those of removed outcomes are gone, new
 * outcomes share what is left. With two outcomes, one number decides the other.
 */
export function numbersFor(outcomes: Outcome[], numbers: Prediction[]): Prediction[] {
  let next = outcomes.map(
    o =>
      numbers.find(p => p.outcomeId === o.id) ?? {
        participantId: ME,
        outcomeId: o.id,
        probability: new Decimal(0),
        touched: false,
      }
  )
  next = autoDistribute(next, ME)
  if (next.length === 2 && !isCompleteTotal(participantTotal(next, ME))) {
    next = autoDistribute([next[0], { ...next[1], touched: false }], ME)
  }
  return roundToHundredths(next, ME)
}

/** Sets the first of two numbers and with it the second one. */
export function setFirstOfTwo(numbers: Prediction[], probability: Decimal): Prediction[] {
  const [first, second] = numbers
  const inRange = Decimal.max(0, Decimal.min(100, probability))
  return roundToHundredths(
    setPrediction([first, { ...second, touched: false }], ME, first.outcomeId, inRange),
    ME
  )
}
