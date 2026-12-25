import { getOwner, rememberedKey } from './account'
import { withoutLinks, type Claim } from './claims'
import { dropCopies, dropPages, writeCopy } from './copies'
import { groupsIn, withoutLink, type Group } from './groups'

let clock = 0
/** To be asked for before a request: whatever was asked for later is newer. */
export const tick = () => ++clock

/**
 * The last answer for each address: when it was asked for, as an older one must not replace it, and when it
 * arrived, in ms
 */
const newest = new Map<string, { askedAt: number; at: number }>()
/** Before this, there was a claim or group that is gone now. */
let oldest = 0

const idOf = (owner: string, address: string) => `${owner} ${address}`

/** When this page of the app has last heard of an address, in ms, or 0 */
export const heardAt = (owner: string, address: string) => newest.get(idOf(owner, address))?.at ?? 0

/** Returns whether this is the newest answer. */
function note(owner: string, address: string, askedAt: number): boolean {
  const id = idOf(owner, address)
  if (askedAt < oldest || askedAt < (newest.get(id)?.askedAt ?? 0)) return false
  newest.set(id, { askedAt, at: Date.now() })
  return true
}

/** Keeps an answer of the server for the account of the page. */
export async function keepCopy(address: string, data: unknown, askedAt: number): Promise<void> {
  // It is made of what others can withdraw at any time, and nobody could tell from a copy
  if (address.endsWith('/rankings')) return
  const owner = getOwner()
  if (!owner || !note(owner, address, askedAt)) return
  await writeCopy(owner, address, withoutTokens(data))
  // Somebody may have logged out in another tab in the meantime
  const present = rememberedKey()
  if (present !== owner) await dropCopies(present)
}

/** After the answer that there is no such page for the user any more. */
export async function dropCopy(owner: string, address: string, askedAt: number): Promise<void> {
  if (note(owner, address, askedAt)) await dropPages(owner, kept => kept === address)
}

function withoutTokens(data: unknown): unknown {
  if (typeof data !== 'object' || data === null) return data
  if ('waiting' in data) return withoutLinks(data as Claim)
  return 'link' in data ? withoutLink(data as Group) : data
}

const isPageOfOne = (address: string) => /^\/(claims|groups)\//.test(address)

/** After a claim is deleted. It must not stay in a list either. */
export function forgetClaim(id: string): Promise<unknown> {
  oldest = tick()
  return dropPages(getOwner()!, address => !isPageOfOne(address) || address === `/claims/${id}`)
}

/** After the user has left a group, or was removed: what one saw in it goes too. */
export function forgetGroup(id: string): Promise<unknown> {
  oldest = tick()
  return dropPages(getOwner()!, async (address, read) => {
    if (address.startsWith('/claims/')) return groupsIn((await read()) as Claim).includes(id)
    return address === '/groups' || address === `/groups/${id}`
  })
}
