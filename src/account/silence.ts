import { formatTime } from './claims'

/**
 * What it means if somebody does not answer. The time is the earliest one: the server can be late with the reminder that
 * comes before.
 */
export function silenceOf(until: number | null, isYou: boolean): string {
  const who = isYou ? 'you' : 'they'
  if (until === null) {
    return isYou ? 'It needs your answer: silence does not count.' : 'Silence does not count.'
  }
  const when = until * 1000 > Date.now() ? `after ${formatTime(until)}` : 'soon'
  return `If ${who} do not answer, that counts as a yes ${when}.`
}

/** Under a question that ends with one no. Those from before 27 December 2026 have an end, and need a yes of all. */
export const whenItEnds = (endsAt: number | null): string =>
  endsAt === null
    ? 'One no ends the proposal, as does a proposed result.'
    : `All of them have to agree until ${formatTime(endsAt)}. Silence does not count, and one no ends the proposal, as does a proposed result.`
