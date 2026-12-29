import type { ClaimSummary } from '../claims'
import type { Group, GroupSummary } from '../groups'
import { BY_EMAIL } from '../byEmail'

/** Who sits at the table: friends with an account, and guests, whom the user knows only by name. */
export interface Friend {
  /** Two guests with the same name are the same person: the user cannot tell them apart either */
  key: string
  name: string
  /** Null for a guest, and for whoever is invited in another way */
  username: string | null
  /** With a link: nobody knows yet who that is */
  invite?: 'link'
  /** Where the link goes */
  email?: string
}

export const isGuest = ({ username, invite }: Friend) => username === null && !invite

export const stranger = (invite: 'link', name: string): Friend => ({
  key: `${invite} ${name.trim().toLowerCase()}`,
  name: name.trim(),
  username: null,
  invite,
})

/** Those who answer themselves are no guests any more. `byLink` has their keys, and an address or nothing. */
export const withLinks = (people: Friend[], byLink: Record<string, string>): Friend[] =>
  people.map(p => (p.key in byLink ? { ...stranger('link', p.name), email: byLink[p.key] } : p))

/** A group, or everybody whom the user knows */
export const EVERYONE = 'everyone'

export const account = (username: string, name: string | null = null): Friend => ({
  key: `@${username}`,
  name: name || username,
  username,
})
export const guest = (name: string): Friend => ({
  key: `guest ${name.trim().toLowerCase()}`,
  name: name.trim(),
  username: null,
})

/** The others who take part in a claim. Whoever has deleted the account is nobody whom one could ask again. */
export const partnersIn = ({ others, usernames }: ClaimSummary): Friend[] =>
  others.flatMap((name, i) => {
    const username = usernames[i]
    return username ? [account(username, name)] : name ? [guest(name)] : []
  })

/** Also those who have not answered. Of whom an address was typed, nobody knows the name. */
export const friendsIn = (claim: ClaimSummary): Friend[] => [
  ...partnersIn(claim),
  ...claim.invited
    .filter(({ name }) => name !== BY_EMAIL)
    .map(({ name, username }) => (username ? account(username, name) : guest(name))),
]

/** Everybody once, in the order in which they come. The first one who knows a name decides it. */
export function merged(...lists: Friend[][]): Friend[] {
  const found = new Map<string, Friend>()
  for (const friend of lists.flat()) {
    const known = found.get(friend.key)
    if (!known || known.name === known.username) found.set(friend.key, friend)
  }
  // An entry that is set again keeps its place
  return [...found.values()]
}

/** After so long, a wager counts half as much for the order of people */
const HALF_LIFE = 90 * 24 * 60 * 60

/**
 * Those with whom the user has wagers: many and new ones count more. All weights fade at the same rate, so time alone
 * changes no order, and no clock is needed: the latest wager weighs 1.
 */
function byHabit(wagers: ClaimSummary[]): Friend[] {
  const latest = Math.max(...wagers.map(w => w.updatedAt))
  const found = new Map<string, { friend: Friend; score: number }>()
  for (const wager of [...wagers].sort((a, b) => b.updatedAt - a.updatedAt)) {
    for (const friend of merged(friendsIn(wager))) {
      const known = found.get(friend.key)
      const score = (known?.score ?? 0) + 0.5 ** ((latest - wager.updatedAt) / HALF_LIFE)
      found.set(friend.key, { friend: merged(known ? [known.friend] : [], [friend])[0], score })
    }
  }
  // Of equal ones, the one of the latest wager stays first
  return [...found.values()].sort((a, b) => b.score - a.score).map(({ friend }) => friend)
}

/** All whom the user knows: first those with whom they bet most, then the others. */
export function everybody(
  wagers: ClaimSummary[],
  people: { name: string | null; username: string | null }[],
  groups: GroupSummary[]
): Friend[] {
  return merged(
    byHabit(wagers),
    people.flatMap(p => (p.username ? [account(p.username, p.name)] : [])),
    groups.flatMap(peopleIn)
  )
}

/** The other members, as the list of groups has them */
export const peopleIn = ({
  usernames,
  names,
}: Pick<GroupSummary, 'usernames' | 'names'>): Friend[] =>
  usernames.map((username, i) => account(username, names[i]))

export const membersOf = (group: Group): Friend[] =>
  group.members.flatMap(m => (m.you || !m.username ? [] : [account(m.username, m.name)]))

/** In the order of `known` */
export function inOrderOf(known: Friend[], friends: Friend[]): Friend[] {
  const at = (friend: Friend) => {
    const index = known.findIndex(k => k.key === friend.key)
    return index < 0 ? known.length : index
  }
  return [...friends].sort((a, b) => at(a) - at(b))
}

/**
 * Whoever has a place, and how many have none. Not more than fit around the table: the last seat is for the others.
 * Whoever is chosen always has one, and nobody changes the place because of that.
 */
export function seated(
  friends: Friend[],
  chosen: Friend[],
  places: number
): { seats: Friend[]; more: number } {
  const all = merged(friends, chosen)
  if (all.length <= places) return { seats: all, more: 0 }
  const isChosen = (friend: Friend) => chosen.some(c => c.key === friend.key)
  const seats = all.slice(0, places - 1)
  for (const friend of all.slice(places - 1).filter(isChosen)) {
    const free = seats.map(isChosen).lastIndexOf(false)
    if (free >= 0) seats[free] = friend
  }
  return { seats, more: all.length - seats.length }
}

/** Without case and accents, as one types quickly */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

/** Whether a word of the name begins like that */
export const isFound = (search: string, ...names: (string | null)[]) =>
  names.some(name => name !== null && ` ${plain(name)}`.includes(` ${plain(search)}`))

/** Groups that can see a wager: everybody in it who has an account is a member. Guests do not matter. */
export const fittingGroups = (groups: GroupSummary[], people: Friend[]): GroupSummary[] => {
  const usernames = people.flatMap(p => (p.username ? [p.username] : []))
  return groups.filter(g => usernames.every(username => g.usernames.includes(username)))
}

/** Those who are not in the group: also guests, and people who get a link. */
export const outsidersOf = (group: GroupSummary | undefined, people: Friend[]): Friend[] =>
  group ? people.filter(p => !p.username || !group.usernames.includes(p.username)) : []

/**
 * The group that is chosen at first: the one at whose table the user sits, else the one that saw a wager of the user
 * last. Only one: nobody should show a wager to more people than they have noticed. None if not all are members.
 */
export function groupAtFirst(
  groups: GroupSummary[],
  people: Friend[],
  table: string
): GroupSummary | undefined {
  const all = groups.filter(g => outsidersOf(g, people).length === 0)
  // Somebody else at the table of a group: another group is no guess that the user expects
  if (!all.some(g => g.id === table) && groups.some(g => g.id === table)) return undefined
  return usualGroup(all, table)
}

/** The one that the user needs most */
export function usualGroup(fitting: GroupSummary[], table: string): GroupSummary | undefined {
  const byUse = [...fitting].sort((a, b) => (b.lastWagerAt ?? 0) - (a.lastWagerAt ?? 0))
  return fitting.find(g => g.id === table) ?? byUse[0]
}

/** Where the user sits at first */
export const usualTable = (groups: GroupSummary[]) => usualGroup(groups, '')?.id ?? EVERYONE

/** Whether all of them take part */
export const hasAll = (people: Friend[], chosen: Friend[]) =>
  chosen.every(c => people.some(p => p.key === c.key))

/**
 * What those who are chosen can do together. The user can write down a bet of others only if these are guests:
 * whoever has an account bets there.
 */
export type Plan = 'prediction' | 'bet' | 'between' | 'nobody' | 'one' | 'accounts'
export function planFor(people: Friend[], isYouIn: boolean): Plan {
  if (isYouIn) return people.length > 0 ? 'bet' : 'prediction'
  if (people.length === 0) return 'nobody'
  if (people.some(p => !isGuest(p))) return 'accounts'
  return people.length === 1 ? 'one' : 'between'
}
