import { isPrivate, isWager, peopleOf, type Claim, type Entry } from './claims'
import { listed } from './roundActions'

/** What the groups see to which the user shows their own numbers */

const isShared = (claim: Claim) => claim.logGroups.length > 0

const groupsOf = (claim: Claim) => listed(claim.logGroups.map(g => g.name))

/** For a sentence that goes on: "Choir sees" or "Choir and Quiz still see", or null if no group does */
export const groupsSee = (claim: Claim, still = '') =>
  isShared(claim)
    ? `${groupsOf(claim)} ${still}${claim.logGroups.length === 1 ? 'sees' : 'see'}`
    : null

/** "you see it", or "you and Choir see it" */
export const youSeeIt = (claim: Claim) =>
  isShared(claim) ? `you and ${groupsOf(claim)} see it` : 'you see it'

/** Who sees the claim, for its page */
export function whoSeesClaim(claim: Claim, hasOthers: boolean): string {
  if (!isWager(claim)) return `Only ${youSeeIt(claim)}`
  // The groups see nothing of the wager
  const sees = groupsSee(claim)
  return `${hasOthers ? 'Participants see it' : 'Only you see it'}${sees ? ` · ${sees} your numbers` : ''}`
}

/** For an entry that not all in the wager see, or null */
export function whoSees(claim: Claim, entry: Entry): string | null {
  if (!isPrivate(claim, entry)) return null
  if (!isOwn(claim, entry)) return 'not part of the bet'
  // Before the start, no group sees it either
  return `only ${entry.round === null ? youSeeIt(claim) : 'you see it'}`
}

export const isOwn = (claim: Claim, entry: Pick<Entry, 'participant'>) =>
  claim.participants.some(p => p.kind === 'you' && p.id === entry.participant)

export const updateName = (claim: Claim) =>
  !isWager(claim) ? 'Update my numbers' : isShared(claim) ? 'Add an entry' : 'Add a private entry'

/** Whether there can be a group with which the user can share. In a wager with others, these must see the wager. */
export const canShare = ({ may, groups }: Claim) =>
  may.shareLog && (may.shareLogAnywhere || groups.some(g => g.member))

/** Of the people whose log the user sees in a group, with the names of the groups */
export const logsSeen = (claim: Claim) =>
  claim.logs.map(({ participant, score, groups }) => ({
    person: peopleOf(claim).find(p => p.id === participant)!,
    score,
    groups,
  }))
