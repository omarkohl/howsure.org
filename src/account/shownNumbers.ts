import { isWager, lastEntryOf, peopleOf, type Claim, type Entry, type Person } from './claims'
import { account, guest, type Friend } from './table/people'

/** The face of somebody in a claim, with the same color as at the table of the start page */
export function faceOf(claim: Claim, { id, name }: Person): { person: Friend; isGuest: boolean } {
  const { kind, username } = claim.participants.find(p => p.id === id)!
  return {
    person: username ? account(username, name) : guest(name),
    isGuest: kind === 'guest',
  }
}

/** The numbers that count for each person: in a wager those of the bet, otherwise the last ones. */
export function shownNumbers(claim: Claim): { person: Person; entry: Entry }[] {
  const isCancelled = (number: number | null) =>
    claim.rounds.some(r => r.number === number && r.cancelledAt !== null)
  return peopleOf(claim).flatMap(person => {
    const last = lastEntryOf(claim, person.id)
    const ofBet = claim.entries
      .filter(e => e.participant === person.id && e.round !== null && !isCancelled(e.round))
      .pop()
    const entry = isWager(claim) ? (ofBet ?? last) : last
    return entry ? [{ person, entry }] : []
  })
}

/** 0 is perfect */
const distance = (probabilities: number[], outcome: number) =>
  probabilities.reduce((sum, p, i) => sum + (p - (i === outcome ? 10000 : 0)) ** 2, 0)

/** Whose numbers were nearest to what happened. Nobody without a valid result, or without somebody to compare with. */
export function closestTo(claim: Claim): { person: Person; entry: Entry }[] {
  const outcome = claim.outcomes.findIndex(o => o.id === claim.result?.outcome)
  const numbers = shownNumbers(claim)
  if (outcome < 0 || numbers.length < 2) return []
  const far = numbers.map(({ entry }) => distance(entry.probabilities, outcome))
  return numbers.filter((_, i) => far[i] === Math.min(...far))
}

/** Whether anybody has changed their mind. If not, there is nothing to draw over time. */
export const hasHistory = (claim: Claim): boolean =>
  claim.participants.some(({ id }) => {
    const seen = new Set(
      claim.entries.filter(e => e.participant === id).map(e => e.probabilities.join())
    )
    return seen.size > 1
  })
