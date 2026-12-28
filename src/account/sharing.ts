import { isPrivate, isWager, peopleOf, type Claim, type Entry } from './claims'
import { listed } from './roundActions'

/** What the groups see to which the user shows their own numbers */

const isShared = (claim: Claim) => claim.logGroups.length > 0

const groupsOf = (claim: Claim) => listed(claim.logGroups.map(g => g.name))

/** "Choir sees", or "Choir and Quiz see" */
export const namesSee = (groups: { name: string }[], still = '') =>
  `${listed(groups.map(g => g.name))} ${still}${groups.length === 1 ? 'sees' : 'see'}`

/** For a sentence that goes on: "Choir sees" or "Choir and Quiz still see", or null if no group does */
export const groupsSee = (claim: Claim, still = '') =>
  isShared(claim) ? namesSee(claim.logGroups, still) : null

/** "you see it", or "you and Choir see it" */
export const youSeeIt = (claim: Claim) =>
  isShared(claim) ? `you and ${groupsOf(claim)} see it` : 'you see it'

/** Who sees the claim, for its page */
export function whoSeesClaim(claim: Claim, hasOthers: boolean): string {
  if (!isWager(claim)) return `Only ${youSeeIt(claim)}`
  const { groups } = claim
  const who = [hasOthers ? 'Participants' : 'You', ...groups.map(g => g.name)]
  const base = !hasOthers && groups.length === 0 ? 'Only you see it' : `${listed(who)} see it`
  // That is another matter: a group of the log alone sees nothing of the wager
  const sees = groupsSee(claim)
  return base + (sees ? ` · ${sees} ${groups.length > 0 ? 'all ' : ''}your numbers` : '')
}

/** For an entry that not all in the wager see, or null */
export function whoSees(claim: Claim, entry: Entry): string | null {
  if (!isPrivate(claim, entry)) return null
  if (!isOwn(claim, entry)) return 'not part of the wager'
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

/** Before the user asks the others who sees the wager */
export function whoHasToAgree(claim: Claim): string {
  const others = peopleOf(claim).filter(({ id }) =>
    claim.participants.some(p => p.id === id && p.kind === 'account')
  )
  return `${listed(others.map(p => p.name))} ${others.length === 1 ? 'is' : 'are'} asked${claim.waiting ? ', and also whoever joins until it is decided' : ''}. Whoever does not answer for 7 days agrees too, and one no ends the proposal.`
}
