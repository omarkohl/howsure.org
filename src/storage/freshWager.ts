import { createDefaultWager } from '../domain/defaults'
import type { Wager } from '../domain/wager'
import { getSavedStakes } from './stakesPreference'

/**
 * A blank wager that remembers the stakes the user picked last time
 */
export function freshWager(): Wager {
  const wager = createDefaultWager()
  const savedStakes = getSavedStakes()
  return savedStakes ? { ...wager, stakes: savedStakes } : wager
}
