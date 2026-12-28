import { createDefaultWager } from '../domain/defaults'
import type { Wager } from '../domain/wager'
import { preferredStakes } from './stakesPreference'

/**
 * A blank wager with the stakes that the user picked last time, or else with the currency of their country
 */
export function freshWager(): Wager {
  return { ...createDefaultWager(), stakes: preferredStakes() }
}
