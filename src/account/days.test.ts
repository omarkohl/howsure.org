import { afterEach, describe, expect, it, vi } from 'vitest'
import { isWholeDay, whenKnown, whenMade } from './days'

const at = (iso: string) => Date.parse(iso) / 1000

describe('whenKnown', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.useRealTimers()
  })

  it.each([
    // time zone, now, day, its end (null: today)
    ['Europe/Berlin', '2027-01-14T23:30:00Z', '2027-01-15', null], // 0:30 there
    ['Europe/Berlin', '2027-01-14T23:30:00Z', '2027-01-14', '2027-01-15T00:00:00+01:00'],
    ['Europe/Berlin', '2027-01-14T22:59:59Z', '2027-01-14', null], // a second before midnight
    ['Pacific/Kiritimati', '2027-01-14T10:00:00Z', '2027-01-15', null], // 14 hours ahead
    ['Pacific/Kiritimati', '2027-01-14T10:00:00Z', '2027-01-14', '2027-01-15T00:00:00+14:00'],
    ['Pacific/Pago_Pago', '2027-01-15T10:59:59Z', '2027-01-14', null], // 11 hours behind
    ['Pacific/Pago_Pago', '2027-01-15T11:00:00Z', '2027-01-14', '2027-01-15T00:00:00-11:00'],
    ['Asia/Kathmandu', '2027-01-15T08:00:00Z', '2026-12-31', '2027-01-01T00:00:00+05:45'],
    // The clock changes on the day itself
    ['Europe/Berlin', '2027-04-15T08:00:00Z', '2027-03-28', '2027-03-29T00:00:00+02:00'],
    ['Europe/Berlin', '2026-11-15T08:00:00Z', '2026-10-25', '2026-10-26T00:00:00+01:00'],
    // It changes at midnight, so the next day begins at 1:00
    ['America/Santiago', '2026-10-01T08:00:00Z', '2026-09-05', '2026-09-06T01:00:00-03:00'],
  ])('in %s at %s, %s', (zone, now, day, end) => {
    vi.stubEnv('TZ', zone)
    vi.useFakeTimers({ toFake: ['Date'], now: Date.parse(now) })
    expect(whenKnown(day)).toEqual(
      end === null ? { knownOn: day } : { knownOn: day, knownAt: at(end) }
    )
  })
})

describe('whenMade', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.useRealTimers()
  })
  const useClock = (zone: string, now: string) => {
    vi.stubEnv('TZ', zone)
    vi.useFakeTimers({ now: new Date(now) })
  }

  it('is noon in UTC, which says the same day everywhere', () => {
    useClock('America/New_York', '2027-01-15T18:00:00Z')
    const { madeAt } = whenMade('2026-07-01')
    expect(madeAt).toBe(at('2026-07-01T12:00:00Z'))
    expect(isWholeDay(madeAt!)).toBe(true)
    expect(isWholeDay(madeAt! + 1)).toBe(false)
    expect(whenMade('2027-01-15')).toEqual({}) // today
  })

  it('is now, as long as that noon is still to come', () => {
    useClock('Pacific/Kiritimati', '2027-01-14T10:00:00Z') // midnight
    expect(whenMade('2027-01-14')).toEqual({})
    expect(whenMade('2027-01-13')).toEqual({ madeAt: at('2027-01-13T12:00:00Z') })
  })

  it('is before a result of the same day, also where the day ends earlier', () => {
    useClock('Pacific/Kiritimati', '2027-01-20T10:00:00Z')
    expect(whenKnown('2027-01-14').knownAt).toBeGreaterThan(whenMade('2027-01-14').madeAt!)
  })
})
