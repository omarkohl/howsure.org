import { ownEntry, type Claim } from './claims'
import type { ClaimChange } from './outbox'

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

const TEXTS = ['text', 'details', 'expectedOn'] as const

/**
 * The same change for the claim as it is now, after it was changed elsewhere. Null if both changes are about
 * the same thing: then the user has to decide.
 */
export function rebased(change: ClaimChange, now: Claim): ClaimChange | null {
  const { claim: seen } = change
  const sameOutcomes = same(seen.outcomes, now.outcomes)
  const sameNumbers = ownEntry(seen)?.id === ownEntry(now)?.id
  switch (change.kind) {
    case 'numbers':
      return now.may.addEntry && sameOutcomes && sameNumbers ? { ...change, claim: now } : null
    case 'bet':
      return now.may.addRound && sameOutcomes && sameNumbers && seen.text === now.text
        ? { ...change, claim: now }
        : null
    case 'answer':
      // Others can have joined, left or started: the user has to see that before anything is sent again
      return null
    case 'result':
      return now.may.setResult && sameOutcomes && same(whatOf(seen), whatOf(now))
        ? { ...change, claim: now }
        : null
    case 'edit': {
      let body = { ...change.body }
      for (const field of TEXTS) {
        const isMine = !same(body[field], seen[field])
        const isTheirs = !same(now[field], seen[field])
        if (!isMine) body = { ...body, [field]: now[field] }
        else if (isTheirs && !same(now[field], body[field])) return null
      }
      if (same(body.outcomes, seen.outcomes)) body.outcomes = now.outcomes
      else if (!sameOutcomes) return null
      if (body.entry && !(sameNumbers && now.may.changeOutcomes)) return null
      return { ...change, body, claim: now }
    }
  }
}

/** The result without when it was set */
const whatOf = ({ result }: Claim) => result && [result.outcome, result.knownOn]
