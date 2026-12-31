import { pathFor, type PageId } from '../routes'
import type { components } from './api-types'

/**
 * What one sends to others. The token is behind the #, which no server gets, but not that of a public link: with it, the
 * server tells a chat what the link shows.
 */
export const urlOfLink = (to: PageId, token: string) =>
  `${window.location.origin}${pathFor(to, import.meta.env.BASE_URL)}${to === 'public' ? '/' : '#'}${token}`

/** On `/join` and `/groups/join`, for an invitation to the account of the user */
export const queryOfInvitation = (id: number) => `?invitation=${id}`

/** The token of a link, or `invitation=<id>`, which older mails and links have behind the # as well */
export function linkInAddress(): string {
  const id = new URLSearchParams(window.location.search).get('invitation')
  return id ? `invitation=${id}` : window.location.hash.slice(1)
}

const idIn = (link: string) => /^invitation=(\d+)$/.exec(link)?.[1]

/** Only the invited account can use the id. */
export const needsLogin = (link: string) => idIn(link) !== undefined

export function whichOf(link: string): components['schemas']['Invited'] {
  const id = idIn(link)
  return id ? { invitation: Number(id) } : { token: link }
}

/** Enough to tell invitations apart, and useless without the rest: the token must not stay on the device. */
export const draftOf = (link: string) => {
  const id = idIn(link)
  return `join.${id ? `id${id}` : link.slice(0, 6)}`
}
