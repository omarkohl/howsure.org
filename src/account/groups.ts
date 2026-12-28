import { t, plural, type Text } from '../i18n'
import { pathFor } from '../routes'
import type { ResultOf } from './api'
import type { components } from './api-types'
import { fullName, type Claim } from './claims'
import { invalid } from './invalid'

export type Group = components['schemas']['Group']
export type GroupSummary = ResultOf<'/groups', 'get'>['groups'][number]
export type Member = Group['members'][number]

export const groupPath = (id: string) => `${pathFor('groups', import.meta.env.BASE_URL)}/${id}`

/** For whatever stays on the device: the link must not. */
export const withoutLink = (group: Group): Group => ({ ...group, link: null })

/** The server checks the rest. */
export function checkedName(typed: string): string {
  const name = typed.trim()
  if (!name) throw invalid(t('The group needs a name.'))
  return name
}

export const whatFor = () =>
  t(
    'In a group, people show each other their predictions and wagers, and compare how good they are. The others see only what is shared with the group.'
  )

export const inMembers = (members: number) => plural(members, '1 member', '{n} members')

/** The groups of the user that see something of the claim, or in which the user does */
export const groupsIn = (claim: Claim): string[] =>
  [
    ...claim.groups.filter(g => g.member),
    ...claim.logGroups,
    ...claim.logs.flatMap(log => log.groups),
  ].map(g => g.id)

/** Why the page of the group, or the list, has opened. Kept in its history entry. */
export interface Arrival {
  arrived?: 'created' | 'joined' | 'earlier' | 'left' | 'deleted'
}

const MESSAGES: Record<string, Text> = {
  created: 'The group is there. Now you can invite people.',
  joined: 'You are in the group now.',
  earlier: 'You are in this group already.',
  left: 'You have left the group.',
  deleted: 'The group is deleted.',
}

/** What to say about that. A reload does not say it again. */
export function messageOnArrival(): string {
  const { arrived } = (window.history.state ?? {}) as Arrival
  if (!arrived) return ''
  window.history.replaceState(null, '', window.location.href)
  return t(MESSAGES[arrived])
}

export const me = (group: Group) => group.members.find(m => m.you)!

/** What leaving means, as `leave` on the server does it. */
export function whatFollows(group: Group): { message: string; isEnd: boolean } {
  const [first, ...others] = group.members.filter(m => !m.you)
  if (!first) {
    return {
      message: t('Nobody else is in it. The group is deleted, and nobody can bring it back.'),
      isEnd: true,
    }
  }
  const gone = t('The others do not see any more what you have shared.')
  const needsAdmin = ![first, ...others].some(m => m.admin)
  const values = { name: fullName(first) }
  const next =
    others.length > 0
      ? t('{name}, who has been in it for the longest time, becomes admin.', values)
      : t('{name} becomes admin.', values)
  return {
    message: [
      t('You do not see the group any more, and need a link or an invitation to come back.'),
      gone,
      needsAdmin && next,
    ]
      .filter(Boolean)
      .join(' '),
    isEnd: false,
  }
}
