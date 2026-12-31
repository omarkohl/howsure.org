import type { ResultOf } from './api'
import { isDue } from './claimList'
import type { Bet, Row } from './claimQuery'
import { namesOfInvited, type ClaimSummary } from './claims'
import type { Group } from './groups'
import { stateInList } from './proposals'

export type Seen = ResultOf<'/shared', 'get'>['groups']
export type Shared = Group['shared'][number]

/** A row with what it is made of, for the lists on a phone */
export type FullRow = Row & { own?: ClaimSummary; shared?: Shared }

const toBets = (bets: ClaimSummary['bets']): Bet[] =>
  bets.map(({ kind, name, username, probabilities, brier, payout }) => ({
    ...{ isYou: kind === 'you', name, username },
    ...{ numbers: probabilities, score: brier, payout },
  }))

const ofOwn = (claim: ClaimSummary, groups: Row['groups'], today: string): FullRow => ({
  id: claim.id,
  text: claim.text,
  isWager: claim.stakes !== null,
  isMine: true,
  people: [
    ...claim.others.map((name, i) => ({ name, username: claim.usernames[i] })),
    ...claim.invited.map(({ username }, i) => ({ name: namesOfInvited(claim)[i], username })),
  ],
  invited: namesOfInvited(claim),
  outcomes: claim.outcomes,
  numbers: claim.probabilities,
  expectedOn: claim.expectedOn,
  result: claim.result,
  waiting: claim.waiting,
  left: claim.left,
  seenBy: claim.seenBy,
  state: stateInList(claim),
  isDue: isDue(claim, today),
  payout: claim.payout,
  stakes: claim.stakes,
  score: claim.score,
  bets: toBets(claim.bets),
  groups,
  own: claim,
})

const ofGroup = (claim: Shared, groups: Row['groups'], today: string): FullRow => {
  const { id, text, outcomes, expectedOn, result, wager, logs } = claim
  return {
    ...{ id, text, outcomes, expectedOn, result, groups },
    isWager: wager !== null,
    isMine: false,
    invited: [],
    people: (wager?.people ?? logs).map(({ name, username }) => ({ name, username })),
    numbers: [],
    waiting: wager?.waiting ?? false,
    left: false,
    seenBy: null,
    state: wager?.disputed ? 'disputed' : null,
    isDue: !result && !wager?.waiting && expectedOn !== null && expectedOn <= today,
    ...{ payout: null, stakes: wager?.stakes ?? null, score: null },
    bets: toBets(wager?.bets ?? []),
    shared: claim,
  }
}

/** Everything that the user can see, each claim once. What has changed last comes first. */
export function toRows(own: ClaimSummary[], seen: Seen, today: string): FullRow[] {
  const groupsOf = new Map<string, Row['groups']>()
  const shared = new Map<string, Shared>()
  for (const { id, name, shared: claims } of seen) {
    for (const claim of claims) {
      groupsOf.set(claim.id, [...(groupsOf.get(claim.id) ?? []), { id, name }])
      shared.set(claim.id, claim)
    }
  }
  const isOwn = new Set(own.map(claim => claim.id))
  const at = (row: FullRow) => row.own?.updatedAt ?? row.result?.knownAt ?? row.shared!.sharedAt
  return [
    ...own.map(claim => ofOwn(claim, groupsOf.get(claim.id) ?? [], today)),
    ...[...shared.values()]
      .filter(claim => !isOwn.has(claim.id))
      .map(claim => ofGroup(claim, groupsOf.get(claim.id)!, today)),
  ].sort((a, b) => at(b) - at(a))
}
