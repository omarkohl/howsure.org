import { useSyncExternalStore } from 'react'
import type { Prediction } from '../domain/wager'
import { useAccount } from './account'
import { countsFrom, lastNumbers, ownEntry, type Claim } from './claims'
import { isHeld } from './delivery'
import { deviceVersion, subscribeToDevice } from './drafts'
import { claimIdOf, isOlder, waitingOf, type Waiting } from './outbox'
import { ownNumber } from './ownNumbers'

/** What was saved and is still on this device, of one claim or of all. Like `useUnsaved`. */
export function useWaiting(claimId?: string): Waiting[] {
  const account = useAccount()
  useSyncExternalStore(subscribeToDevice, deviceVersion)
  if (account.kind !== 'in' || account.unconfirmed) return []
  return waitingOf(account.key).filter(
    w => !isHeld(w.key) && (claimId === undefined || claimIdOf(w) === claimId)
  )
}

/** The last own numbers, also if they still wait. */
export function usePresentNumbers(claim: Claim): Prediction[] {
  const own = ownEntry(claim)
  const last = useWaiting(claim.id)
    .filter(({ change }) => !own || !isOlder(change, countsFrom(own)))
    .map(({ change }) => (change.kind === 'numbers' ? change.body.probabilities : null))
    .filter(found => found !== null)
    .pop()
  return last ? claim.outcomes.map((o, i) => ownNumber(String(o.id), last[i])) : lastNumbers(claim)
}
