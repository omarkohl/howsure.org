import { pathFor } from '../routes'
import type { ResultOf } from './api'
import type { components } from './api-types'
import { fullName } from './claims'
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
  if (!name) throw invalid('The group needs a name.')
  return name
}

/** Must change once a group shows more. */
export const WHAT_FOR =
  'A group only shows who is in it. The others see nothing of your predictions and wagers.'

/** Why the page of the group, or the list, has opened. Kept in its history entry. */
export interface Arrival {
  arrived?: keyof typeof MESSAGES
}

const MESSAGES = {
  created: 'The group is there. Make a link to invite people.',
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
  return MESSAGES[arrived]
}

export const me = (group: Group) => group.members.find(m => m.you)!

/** What leaving means, as `leave` on the server does it. */
export function whatFollows(group: Group): { message: string; isEnd: boolean } {
  const [first, ...others] = group.members.filter(m => !m.you)
  if (!first) {
    return {
      message: 'Nobody else is in it. The group is deleted, and nobody can bring it back.',
      isEnd: true,
    }
  }
  const needsAdmin = ![first, ...others].some(m => m.admin)
  const next = others.length > 0 ? ', who has been in it for the longest time,' : ''
  return {
    message: `You do not see the group any more, and need a link to come back.${needsAdmin ? ` ${fullName(first)}${next} becomes admin.` : ''}`,
    isEnd: false,
  }
}
