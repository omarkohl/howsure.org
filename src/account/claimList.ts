import type { ClaimSummary } from './claims'

/** Not while a wager waits: until it starts, there can be no result. Nor if somebody has proposed one already. */
export const isDue = (claim: ClaimSummary, today: string) =>
  claim.result === null &&
  !claim.waiting &&
  !claim.proposals.some(p => p.kind === 'result') &&
  claim.expectedOn !== null &&
  claim.expectedOn <= today

export const openOnes = (claims: ClaimSummary[]) => claims.filter(c => !c.left && !c.result)

/** The latest result first */
export const finishedOnes = (claims: ClaimSummary[]) =>
  claims
    .filter(c => !c.left && c.result)
    .sort((a, b) => b.result!.knownOn.localeCompare(a.result!.knownOn))
