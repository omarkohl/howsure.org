/** Calendar days of the user, as YYYY-MM-DD. */

const pad = (n: number, length = 2) => String(n).padStart(length, '0')

/** The day of a moment, where the user is. */
export function dayOf(seconds: number): string {
  const date = new Date(seconds * 1000)
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const today = () => dayOf(Date.now() / 1000)

/** Where the next day begins, also if the clock changes in between or midnight does not exist. */
export function endOfDay(day: string): number {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, month - 1, date + 1).getTime() / 1000
}

/** The same day of an earlier month, or the first one after it if that month is too short. */
export function monthsAgo(months: number): string {
  const date = new Date()
  return dayOf(
    new Date(date.getFullYear(), date.getMonth() - months, date.getDate()).getTime() / 1000
  )
}

/** The same day if there is no such one: in a browser, one can type a year with more than 4 digits. */
export function addDays(day: string, days: number): string {
  const date = new Date(day)
  date.setUTCDate(date.getUTCDate() + days)
  const year = date.getUTCFullYear() // NaN if it is no day
  return year >= 1 && year <= 9999 ? date.toISOString().slice(0, 10) : day
}

export function daysFromNow(days: number): string {
  const date = new Date()
  return dayOf(
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days).getTime() / 1000
  )
}

/** For a moment in a chart: the middle of the day. */
export const noonOf = (day: string) => new Date(`${day}T12:00`).getTime() / 1000

/** A result known on this day: numbers count until its end, or until now if it is today. */
export const whenKnown = (day: string) => ({
  knownOn: day,
  ...(day !== today() && { knownAt: endOfDay(day) }),
})
