import { describe, expect, it } from 'vitest'
import { largestGap } from './apart'

describe('largestGap', () => {
  it('finds the person and the outcome with the largest difference', () => {
    expect(
      largestGap(
        [
          [50, 30, 20],
          [45, 35, 20],
          [20, 70, 10],
        ],
        0
      )
    ).toEqual({ with: 2, outcome: 1, points: 40 })
  })

  it('takes the first outcome when both sides differ the same', () => {
    expect(
      largestGap(
        [
          [60, 40],
          [85, 15],
        ],
        0
      )
    ).toEqual({ with: 1, outcome: 0, points: 25 })
  })

  it('has nothing to compare without others', () => {
    expect(largestGap([[60, 40]], 0)).toBeNull()
  })
})
