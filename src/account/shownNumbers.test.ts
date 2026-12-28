import { describe, expect, it } from 'vitest'
import type { Claim } from './claims'
import { closestTo, hasHistory, shownNumbers } from './shownNumbers'

const entry = (participant: number, yes: number, round: number | null = 1) => ({
  ...{ id: participant * 10 + (round ?? 5), participant, round, createdAt: 1, madeAt: null },
  ...{ probabilities: [yes, 10000 - yes], note: '', mayDelete: false },
})
const claim = (entries: ReturnType<typeof entry>[], outcome: number | null = null) =>
  ({
    outcomes: [
      { id: 1, label: 'Yes' },
      { id: 2, label: 'No' },
    ],
    participants: [
      { id: 1, kind: 'you', name: 'omar', username: 'omar', leftAt: null },
      { id: 2, kind: 'guest', name: 'Nora', username: null, leftAt: null },
      { id: 3, kind: 'guest', name: 'Ben', username: null, leftAt: null },
    ],
    entries,
    rounds: [{ number: 1, cancelledAt: null }],
    stakes: 'eur',
    result: outcome === null ? null : { outcome },
  }) as unknown as Claim

const names = (found: ReturnType<typeof closestTo>) => found.map(({ person }) => person.name)

describe('the numbers of a wager', () => {
  it('are those of the wager, not a newer private one', () => {
    const [mine] = shownNumbers(claim([entry(1, 7000), entry(1, 2000, null), entry(2, 4000)]))
    expect(mine.entry.probabilities[0]).toBe(7000)
  })

  it('say who was closest, also if several were', () => {
    const entries = [entry(1, 7000), entry(2, 4000), entry(3, 4000)]
    expect(names(closestTo(claim(entries, 1)))).toEqual(['You'])
    expect(names(closestTo(claim(entries, 2)))).toEqual(['Nora', 'Ben'])
    expect(closestTo(claim(entries))).toEqual([])
    expect(closestTo(claim([entry(1, 7000)], 1))).toEqual([]) // with nobody to compare
  })

  it('are worth a chart only once somebody has changed their mind', () => {
    expect(hasHistory(claim([entry(1, 7000), entry(2, 4000)]))).toBe(false)
    expect(hasHistory(claim([entry(1, 7000, null), entry(1, 7000)]))).toBe(false)
    expect(hasHistory(claim([entry(1, 7000), entry(1, 2000, null)]))).toBe(true)
  })
})
