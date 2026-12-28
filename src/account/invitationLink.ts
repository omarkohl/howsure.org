import type { components } from './api-types'

/** On `/join` and `/groups/join`, the hash is the token of a link or, from the start page, the id of an invitation to the account. */
export const invitationHash = (id: number) => `invitation=${id}`

const idIn = (hash: string) => /^invitation=(\d+)$/.exec(hash)?.[1]

/** Only the invited account can use the id. */
export const needsLogin = (hash: string) => idIn(hash) !== undefined

export function whichOf(hash: string): components['schemas']['Invited'] {
  const id = idIn(hash)
  return id ? { invitation: Number(id) } : { token: hash }
}

/** Enough to tell invitations apart, and useless without the rest: the token must not stay on the device. */
export const draftOf = (hash: string) => {
  const id = idIn(hash)
  return `join.${id ? `id${id}` : hash.slice(0, 6)}`
}
