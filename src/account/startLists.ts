import type { ResultOf } from './api'
import { finishedOnes, openOnes } from './claimList'
import type { ClaimSummary } from './claims'
import { today } from './days'
import type { Group } from './groups'
import { ASKED, stateInList } from './proposals'
import { account, friendsIn, guest, hasAll, type Friend } from './table/people'

export type Tasks = ResultOf<'/tasks', 'get'>
type Invitation = Tasks['invitations'][number]
type Shared = Group['shared'][number]

/** A row: a claim of the user, or one that a group shows them */
export type Item = { id: string } & ({ claim: ClaimSummary } | { shared: Shared })

/** Also for a copy that is some days old */
const isOpen = ({ expiresAt }: Invitation) => expiresAt * 1000 > Date.now()
const isDueNow = (claim: ClaimSummary) => claim.expectedOn! <= today()
const isAsked = (claim: ClaimSummary) => ASKED.includes(stateInList(claim))

/** What only the user can move on */
export const waitingFor = ({
  invitations,
  groupInvitations,
  notices,
  proposals,
  results,
}: Tasks) => ({
  invitations: invitations.filter(isOpen),
  groupInvitations: groupInvitations.filter(isOpen),
  notices,
  asked: proposals.filter(isAsked),
  due: results.filter(isDueNow),
})
export type ToDo = ReturnType<typeof waitingFor>

/** What asks the user something. A notice does not. */
export const questionsIn = ({ invitations, groupInvitations, asked, due }: ToDo) =>
  invitations.length + groupInvitations.length + asked.length + due.length
export const countOf = (toDo: ToDo) => questionsIn(toDo) + toDo.notices.length

export const personOf = ({ name, username }: Tasks['notices'][number]): Friend =>
  username ? account(username, name) : guest(name)

const once = <T extends { id: string }>(all: T[]) =>
  all.filter(({ id }, i) => all.findIndex(other => other.id === id) === i)

/** The next result first, those without a day last */
const byDay = (a: Item, b: Item) => dayOf(a).localeCompare(dayOf(b))
const dayOf = (item: Item) => ('claim' in item ? item.claim : item.shared).expectedOn ?? '9999'
const byResult = (a: Item, b: Item) => knownOn(b).localeCompare(knownOn(a))
const knownOn = (item: Item) => ('claim' in item ? item.claim : item.shared).result!.knownOn

/**
 * The lists of the start page: what waits for the user, what is open, and the results. Each claim is in one of them. With
 * people chosen, or at the table of a group, some are left out: `hidden` says how many, so that nobody misses them.
 */
export function startLists({
  tasks,
  wagers,
  predictions,
  group,
  chosen,
}: {
  tasks: Tasks
  /** Without those that the user has left */
  wagers: ClaimSummary[]
  predictions: ClaimSummary[]
  group: Group | null
  chosen: Friend[]
}) {
  const all = waitingFor(tasks)
  const isWith = (claim: ClaimSummary) => hasAll(friendsIn(claim), chosen)
  const isFrom = ({ inviter }: Invitation) => chosen.every(c => c.username === inviter.username)
  const toDo: ToDo = {
    invitations: all.invitations.filter(isFrom),
    groupInvitations: all.groupInvitations.filter(isFrom),
    notices: all.notices.filter(notice => hasAll([personOf(notice)], chosen)),
    asked: all.asked.filter(isWith),
    due: all.due.filter(isWith),
  }

  // The tasks can be newer than the lists, and the other way round
  const own = once([
    ...tasks.proposals,
    ...tasks.rounds,
    ...wagers,
    ...predictions,
    ...tasks.results,
    ...tasks.latest,
  ])
  const rest = own.filter(({ id }) => ![...all.asked, ...all.due].some(claim => claim.id === id))
  // While something about a result is not agreed on, it is not over
  const isOver = (claim: ClaimSummary) => claim.result !== null && stateInList(claim) === null
  const open = [...openOnes(rest), ...rest.filter(c => !c.left && c.result && !isOver(c))]
  const finished = finishedOnes(rest).filter(isOver)

  // At the table of a group: what it sees, and what the user has with nobody but its members
  const isHere = (claim: ClaimSummary) =>
    !group ||
    group.shared.some(({ id }) => id === claim.id) ||
    friendsIn(claim).every(f => !f.username || group.members.some(m => m.username === f.username))
  const isShown = chosen.length > 0 ? isWith : isHere

  const between = (group?.shared ?? []).filter(
    ({ id, wager }) =>
      wager && !wager.people.some(p => p.kind === 'you') && !own.some(claim => claim.id === id)
  )
  const isBetween = ({ wager }: Shared) =>
    chosen.every(c => wager!.people.some(p => p.username !== null && p.username === c.username))

  const listOf = (
    claims: ClaimSummary[],
    shared: Shared[],
    order: (a: Item, b: Item) => number
  ) => {
    const items = [
      ...claims.filter(isShown).map((claim): Item => ({ id: claim.id, claim })),
      ...shared.filter(isBetween).map((claim): Item => ({ id: claim.id, shared: claim })),
    ].sort(order)
    return { items, hidden: claims.length + shared.length - items.length }
  }
  return {
    toDo,
    hiddenToDo: countOf(all) - countOf(toDo),
    open: listOf(
      open,
      between.filter(c => !c.result),
      byDay
    ),
    results: listOf(
      finished,
      between.filter(c => c.result),
      byResult
    ),
  }
}
