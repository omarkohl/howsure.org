import { describe, expect, it } from 'vitest'
import { rangeLabels, splitBoundaries, type RangeInput } from './ranges'

const labels = (kind: RangeInput['kind'], text: string, more: Partial<RangeInput> = {}) =>
  rangeLabels({ kind, boundaries: splitBoundaries(text), ...more })

describe('rangeLabels', () => {
  it('writes ranges of numbers of which exactly one happens', () => {
    expect(labels('numbers', '0 5 10').labels).toEqual([
      'below 0',
      '0 to below 5',
      '5 to below 10',
      '10 or more',
    ])
    expect(labels('numbers', '30', { unit: ' min ' }).labels).toEqual([
      'below 30 min',
      '30 min or more',
    ])
  })

  it.each(['10, 0.5, -2', '0,5; -2; 10', ' 10 0.5\n-2 10 '])('reads “%s”', text => {
    expect(labels('numbers', text).labels).toEqual([
      'below -2',
      '-2 to below 0.5',
      '0.5 to below 10',
      '10 or more',
    ])
  })

  it('writes years, a single one without “to”', () => {
    expect(labels('years', '2028 2027 2031', { withNever: true }).labels).toEqual([
      'before 2027',
      '2027',
      '2028 to 2030',
      '2031 or later',
      'never',
    ])
  })

  it('writes months, however they are typed', () => {
    const wanted = [
      expect.stringMatching(/^before Dec\w* 2027$/),
      expect.stringMatching(/^Dec\w* 2027 to Feb\w* 2028$/),
      expect.stringMatching(/^Mar\w* 2028$/),
      expect.stringMatching(/^Apr\w* 2028 or later$/),
    ]
    for (const text of [
      '12/2027 3/2028 4/2028',
      '04.2028, 03.2028, 12.2027',
      '2027-12 2028-3 2028-04',
    ]) {
      expect(labels('months', text).labels).toEqual(wanted)
    }
  })

  it('writes days, up to the last one before the next boundary', () => {
    const [before, first, one, later] = labels('days', '2028-02-15 2028-03-01 2028-03-02').labels!
    expect(before).toMatch(/^before .*15/)
    expect(first).toMatch(/15.* to .*29/) // a leap year
    expect(one).toMatch(/^\D*1\D+2028$/)
    expect(later).toMatch(/2.*2028 or later$/)
  })

  it.each([
    ['numbers', '', /at least one boundary/],
    ['numbers', '0 warm', /“warm” is not a number/],
    ['numbers', '1,000', /“1,000” is not a number/],
    ['years', '27', /“27” is not a year/],
    ['months', '13/2027', /“13\/2027” is not a month/],
    ['months', '2027', /“2027” is not a month/],
    ['days', '2027-02-30', /does not exist/],
    ['numbers', '1 2 3 4 5 6 7 8', /9 outcomes.*at most 8/],
  ] as const)('refuses %s “%s”', (kind, text, problem) => {
    expect(labels(kind, text)).toMatchObject({
      labels: null,
      problem: expect.stringMatching(problem),
    })
  })

  it.each([
    ['numbers', '5-50'],
    ['numbers', '-5–50'],
    ['years', '2027-2050'],
    ['months', '3/2027-6/2027'],
  ] as const)('says for %s what to type instead of “%s”', (kind, text) => {
    expect(labels(kind, text).problem).toMatch(/is a whole range. Type only the boundaries/)
  })

  it('knows whether somebody may still be typing', () => {
    const isUnfinished = (text: string) => {
      const result = labels('years', text)
      return result.labels === null && result.isUnfinished
    }
    expect(['', '20', '2027 20'].map(isUnfinished)).toEqual([true, true, true])
    expect(['20 2027', '1 2 3', '2027-2050'].map(isUnfinished)).toEqual([false, false, false])
    expect(isUnfinished('2021 2022 2023 2024 2025 2026 2027 2028')).toBe(false) // too many
  })

  it('counts “never” too', () => {
    const text = '2021 2022 2023 2024 2025 2026 2027'
    expect(labels('years', text).labels).toHaveLength(8)
    expect(labels('years', text, { withNever: true }).problem).toMatch(/9 outcomes/)
  })
})
