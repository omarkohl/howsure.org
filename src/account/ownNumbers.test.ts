import Decimal from 'decimal.js'
import { describe, expect, it } from 'vitest'
import type { Outcome } from '../domain/wager'
import { numbersFor, ownNumber, setFirstOfTwo, toHundredths } from './ownNumbers'

const outcomes = (...labels: string[]): Outcome[] => labels.map(label => ({ id: label, label }))

describe('the own numbers', () => {
  it('start evenly, in whole hundredths', () => {
    expect(toHundredths(numbersFor(outcomes('Yes', 'No'), []))).toEqual([5000, 5000])
    expect(toHundredths(numbersFor(outcomes('a', 'b', 'c'), []))).toEqual([3334, 3333, 3333])
  })

  it('give a new outcome what is not set yet', () => {
    const yes = setFirstOfTwo(numbersFor(outcomes('Yes', 'No'), []), new Decimal(70))
    expect(toHundredths(yes)).toEqual([7000, 3000])
    expect(toHundredths(numbersFor(outcomes('Yes', 'No', 'Maybe'), yes))).toEqual([
      7000, 1500, 1500,
    ])
    const set = [ownNumber('Yes', 7000), ownNumber('No', 3000)]
    expect(toHundredths(numbersFor(outcomes('Yes', 'No', 'Maybe'), set))).toEqual([7000, 3000, 0])
  })

  it('always fit together when only two outcomes are left', () => {
    const three = [ownNumber('a', 5000), ownNumber('b', 2000), ownNumber('c', 3000)]
    expect(toHundredths(numbersFor(outcomes('a', 'b'), three))).toEqual([5000, 5000])
    expect(toHundredths(numbersFor(outcomes('b', 'c'), three))).toEqual([2000, 8000])
  })

  it('of two outcomes always add up, whatever was set before', () => {
    const set = [ownNumber('Yes', 7000), ownNumber('No', 3000)]
    expect(toHundredths(setFirstOfTwo(set, new Decimal(12.345)))).toEqual([1235, 8765])
    expect(toHundredths(setFirstOfTwo(set, new Decimal(150)))).toEqual([10000, 0])
    expect(toHundredths(setFirstOfTwo(set, new Decimal(-5)))).toEqual([0, 10000])
  })
})
