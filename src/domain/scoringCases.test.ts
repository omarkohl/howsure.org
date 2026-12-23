import { describe, expect, it } from 'vitest'
import cases from '../../shared/scoring-cases.json'
import { scoringCases } from '../test/scoringCases'

const names = (list: { name: string }[]) => list.map(c => c.name)
const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0)

describe('shared/scoring-cases.json', () => {
  it('holds what this app calculates (if not, and on purpose: make scoring-cases)', () => {
    expect(cases).toEqual(scoringCases())
  })

  it('has a name of its own for each case', () => {
    for (const list of Object.values(cases)) {
      expect(new Set(names(list)).size).toBe(list.length)
    }
  })

  it('has only complete predictions and payouts that add up to zero', () => {
    for (const { name, predictions, payouts } of cases.wagers) {
      for (const row of predictions) expect(sum(row), name).toBe(10000)
      expect(sum(payouts), name).toBe(0)
    }
  })

  it('gives the rest to different people if several payouts are the largest', () => {
    for (const who of ['2 of 5', '3 of 4', '7 of 8']) {
      const payouts = cases.wagers.filter(c => c.name.startsWith(`tie for the rest, ${who}`))
      expect(new Set(payouts.map(c => c.payouts.join())).size, who).toBeGreaterThan(1)
    }
  })
})
