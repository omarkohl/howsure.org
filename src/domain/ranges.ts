import Decimal from 'decimal.js'
import { locale, t } from '../i18n'
import { labelBuckets } from './elicitation/bucketing'
import { MAX_OUTCOMES } from './elicitation/constants'
import { isAmbiguousNumber, parseNumber } from './elicitation/format'

/**
 * Labels for outcomes that are ranges of a number or of time. The first and the last one are open, and every
 * boundary belongs to the range that starts with it, so exactly one of them happens. They are only texts.
 */
export type RangeKind = 'numbers' | 'years' | 'months' | 'days'

export interface RangeInput {
  kind: RangeKind
  /** As typed. Order and repetitions do not matter; empty ones do not count. */
  boundaries: readonly string[]
  /** After each number */
  unit?: string
  /** One more outcome, for something that may not happen at all */
  withNever?: boolean
}

export type Ranges =
  | { labels: string[]; problem?: undefined }
  | {
      labels: null
      problem: string
      /** Perhaps the user is still typing: nothing is there yet, or only the last boundary is wrong */
      isUnfinished: boolean
    }

const problem = (problem: string, isUnfinished = false): Ranges => ({
  labels: null,
  problem,
  isUnfinished,
})

/** "0 5 10", "0, 5, 10" or "0; 5; 10". A comma without a space belongs to a number. */
export const splitBoundaries = (text: string): string[] =>
  text.split(/[\s;]+/).map(part => part.replace(/,$/, ''))

export function rangeLabels({
  kind,
  boundaries,
  unit = '',
  withNever = false,
}: RangeInput): Ranges {
  const typed = boundaries.map(boundary => boundary.trim()).filter(Boolean)
  if (typed.length === 0) return problem(t('Enter at least one boundary.'), true)
  const isWrong = {
    numbers: (text: string) => isAmbiguousNumber(text) || parseNumber(text) === null,
    years: (text: string) => !/^[1-9]\d{3}$/.test(text),
    months: (text: string) => readMonth(text) === null,
    days: (text: string) => !isDay(text),
  }[kind]
  const wrong = typed.find(isWrong)
  if (wrong !== undefined) {
    if (/^-?[\d.,/]+[-–][\d.,/]+$/.test(wrong)) {
      return problem(
        t('“{text}” is a whole range. Type only the boundaries, with a space between them.', {
          text: wrong,
        })
      )
    }
    const isLast = typed.indexOf(wrong) === typed.length - 1
    if (kind === 'numbers') return problem(t('“{text}” is not a number.', { text: wrong }), isLast)
    if (kind === 'years') return problem(t('“{text}” is not a year.', { text: wrong }), isLast)
    if (kind === 'months') return problem(t('“{text}” is not a month.', { text: wrong }), isLast)
    return problem(t('This day does not exist.'), isLast)
  }
  const labels =
    kind === 'numbers'
      ? numberLabels(typed, unit.trim())
      : timeLabels(
          [...new Set(typed.map(text => (kind === 'months' ? readMonth(text)! : text)))].sort(),
          kind
        )
  if (withNever && kind !== 'numbers') labels.push(t('never'))
  if (labels.length > MAX_OUTCOMES) {
    return problem(
      t('These are {n} outcomes, and there can be at most {most}.', {
        n: labels.length,
        most: MAX_OUTCOMES,
      })
    )
  }
  return { labels }
}

function numberLabels(typed: readonly string[], unit: string): string[] {
  const edges = [...new Set(typed.map(text => parseNumber(text)!))]
    .map(text => new Decimal(text))
    .sort((a, b) => a.cmp(b))
  return labelBuckets(edges, unit, 10)
}

/** Whole years, months or days: a range ends with the last one before the next boundary. */
function timeLabels(edges: readonly string[], kind: 'years' | 'months' | 'days'): string[] {
  const { inWords, before } = TIMES[kind]
  return [
    t('before {x}', { x: inWords(edges[0]) }),
    ...edges.slice(1).map((edge, i) => {
      const [from, to] = [edges[i], before(edge)]
      return from === to
        ? inWords(from)
        : t('{from} to {to}', { from: inWords(from), to: inWords(to) })
    }),
    t('{x} or later', { x: inWords(edges[edges.length - 1]) }),
  ]
}

/** 3/2027, 03.2027 or 2027-03, as YYYY-MM */
function readMonth(text: string): string | null {
  const [, m, y] = /^(\d{1,2})[/.-]([1-9]\d{3})$/.exec(text) ?? []
  const [, year = y, month = m] = /^([1-9]\d{3})[/.-](\d{1,2})$/.exec(text) ?? []
  if (!year || Number(month) < 1 || Number(month) > 12) return null
  return `${year}-${month.padStart(2, '0')}`
}

const utc = (day: string) => new Date(`${day}T00:00:00Z`)
const isoDay = (date: Date) => date.toISOString().slice(0, 10)

function isDay(text: string): boolean {
  return /^[1-9]\d{3}-\d\d-\d\d$/.test(text) && !isNaN(+utc(text)) && isoDay(utc(text)) === text
}

function dayBefore(day: string): string {
  const date = utc(day)
  date.setUTCDate(date.getUTCDate() - 1)
  return isoDay(date)
}

/** With the month as a word: others read the label too, and may be used to another order of the numbers. */
const write = (day: string, format: Intl.DateTimeFormatOptions) =>
  utc(day).toLocaleDateString(locale(), {
    month: 'short',
    year: 'numeric',
    ...format,
    timeZone: 'UTC',
  })

const TIMES = {
  years: { inWords: (year: string) => year, before: (year: string) => String(Number(year) - 1) },
  months: {
    inWords: (month: string) => write(`${month}-01`, {}),
    before: (month: string) => dayBefore(`${month}-01`).slice(0, 7),
  },
  days: { inWords: (day: string) => write(day, { day: 'numeric' }), before: dayBefore },
}
