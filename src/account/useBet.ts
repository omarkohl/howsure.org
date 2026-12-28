import { DEFAULT_STAKES } from '../domain/defaults'
import { getSavedStakes } from '../storage/stakesPreference'
import type { NewBet } from './claims'
import { fittingGroups, groupAtFirst, isGuest, planFor } from './table/people'
import { useKnown } from './table/useKnown'

/** What those who are chosen can do together, and who can see it */
export function useBet(bet: NewBet) {
  const { groups, known, retryGroups } = useKnown()
  const { people } = bet
  const guests = people.filter(isGuest)
  const plan = planFor(people, !bet.isOfOthers)
  const isBet = plan === 'bet'
  const fitting = isBet ? fittingGroups(groups, people) : []
  const first = isBet ? groupAtFirst(groups, people, bet.table) : undefined
  // A choice of the user stays as long as it is possible
  const seenBy = bet.groups
    ? fitting.filter(g => bet.groups!.some(chosen => chosen.id === g.id))
    : first
      ? [first]
      : []
  const stakes = bet.stakes ?? getSavedStakes() ?? DEFAULT_STAKES
  return {
    ...{ people, guests, plan, stakes, groups, known, fitting, seenBy, retryGroups },
    /** With the groups as the user has seen them */
    decided: { ...bet, groups: seenBy.map(({ id, name }) => ({ id, name })) },
  }
}
