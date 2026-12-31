import { listOf, plural, t, type Text } from '../i18n'
import { isPrivate, isWager, peopleOf, type Claim, type ClaimSummary, type Entry } from './claims'

/** What the groups see to which the user shows their own numbers */

const isShared = (claim: Claim) => claim.logGroups.length > 0

const groupsOf = (claim: Claim) => listOf(claim.logGroups.map(g => g.name))

/** For whatever the groups of the log get to know, such as "Choir and Quiz see …". Empty if there are none */
const toldToGroups = (claim: Claim, one: string, other: Text) =>
  isShared(claim) ? plural(claim.logGroups.length, one, other, { groups: groupsOf(claim) }) : ''

export const groupsSeeWithdrawal = (claim: Claim) =>
  toldToGroups(
    claim,
    '{groups} sees that you have withdrawn a prediction.',
    '{groups} see that you have withdrawn a prediction.'
  )

export const groupsSeeDeletion = (claim: Claim) =>
  toldToGroups(
    claim,
    '{groups} still sees that there was an entry, and when.',
    '{groups} still see that there was an entry, and when.'
  )

export const onlyYouSeeIt = (claim: Claim) =>
  isShared(claim)
    ? t('Only you and {groups} see it', { groups: groupsOf(claim) })
    : t('Only you see it')

/** As in the lists: who can read the claim beside those who take part */
export const audienceOf = (claim: Claim): ClaimSummary['seenBy'] =>
  claim.link ? 'public' : claim.groups.length + claim.logGroups.length > 0 ? 'groups' : null

/** Who sees the claim, for its page */
export const whoSeesClaim = (claim: Claim, hasOthers: boolean): string =>
  claim.link ? t('Anybody with the link sees it') : whoElseSees(claim, hasOthers)

function whoElseSees(claim: Claim, hasOthers: boolean): string {
  if (!isWager(claim)) return onlyYouSeeIt(claim)
  const { groups } = claim
  const who = [hasOthers ? t('Participants') : t('You'), ...groups.map(g => g.name)]
  const base =
    !hasOthers && groups.length === 0
      ? t('Only you see it')
      : t('{names} see it', { names: listOf(who) })
  // That is another matter: a group of the log alone sees nothing of the wager
  const sees =
    groups.length > 0
      ? toldToGroups(claim, '{groups} sees all your numbers', '{groups} see all your numbers')
      : toldToGroups(claim, '{groups} sees your numbers', '{groups} see your numbers')
  return [base, sees].filter(Boolean).join(' · ')
}

/** For an entry that not all in the wager see, or null */
export function whoSees(claim: Claim, entry: Entry): string | null {
  if (!isPrivate(claim, entry)) return null
  if (!isOwn(claim, entry)) return t('not part of the wager')
  // Before the start, no group sees it either
  return entry.round === null ? onlyYouSeeIt(claim) : t('Only you see it')
}

export const isOwn = (claim: Claim, entry: Pick<Entry, 'participant'>) =>
  claim.participants.some(p => p.kind === 'you' && p.id === entry.participant)

export const updateName = (claim: Claim) =>
  !isWager(claim)
    ? t('Update my numbers')
    : isShared(claim)
      ? t('Add an entry')
      : t('Add a private entry')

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

/** Those who have to agree, without the user */
export const namesOfOthers = (claim: Claim) =>
  listOf(
    peopleOf(claim)
      .filter(({ id }) => claim.participants.some(p => p.id === id && p.kind === 'account'))
      .map(p => p.name)
  )

/** Before the user asks the others who sees the wager */
export function whoHasToAgree(claim: Claim): string {
  const others = peopleOf(claim).filter(({ id }) =>
    claim.participants.some(p => p.id === id && p.kind === 'account')
  )
  const values = { names: listOf(others.map(p => p.name)) }
  return [
    claim.waiting
      ? plural(
          others.length,
          '{names} is asked, and also whoever joins until it is decided.',
          '{names} are asked, and also whoever joins until it is decided.',
          values
        )
      : plural(others.length, '{names} is asked.', '{names} are asked.', values),
    t('Whoever does not answer for 7 days agrees too, and one no ends the proposal.'),
  ].join(' ')
}
