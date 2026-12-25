import { getOwner, rememberedKey } from './account'
import { withoutLinks, type Claim } from './claims'
import { dropCopies, dropPages, writeCopy } from './copies'
import { withoutLink, type Group, type GroupSummary } from './groups'

let clock = 0
/** To be asked for before a request: whatever was asked for later is newer. */
export const tick = () => ++clock

/** When the state was asked for that the browser has of an address: an older one must not replace it */
const newest = new Map<string, number>()
/** Before this, there was a claim or group that is gone now. */
let oldest = 0

/** Keeps an answer of the server for the account of the page. */
export async function keepCopy(address: string, data: unknown, askedAt: number): Promise<void> {
  const owner = getOwner()
  const id = `${owner} ${address}`
  if (!owner || askedAt < oldest || askedAt < (newest.get(id) ?? 0)) return
  newest.set(id, askedAt)
  await writeCopy(owner, address, withoutTokens(data))
  if (address === '/groups') {
    const { groups } = data as { groups: GroupSummary[] }
    const isThere = (path: string) => groups.some(({ id }) => path === `/groups/${id}`)
    await dropPages(
      owner,
      // One that was opened after the list was asked for can be new
      path =>
        path.startsWith('/groups/') &&
        !isThere(path) &&
        (newest.get(`${owner} ${path}`) ?? 0) < askedAt
    )
  }
  // Somebody may have logged out in another tab in the meantime
  const present = rememberedKey()
  if (present !== owner) await dropCopies(present)
}

function withoutTokens(data: unknown): unknown {
  if (typeof data !== 'object' || data === null) return data
  if ('waiting' in data) return withoutLinks(data as Claim)
  return 'link' in data ? withoutLink(data as Group) : data
}

const isPageOfOne = (path: string) => path.startsWith('/claims/') || path.startsWith('/groups/')

/** After a claim is deleted. It must not stay in a list either. */
export function forgetClaim(id: string): Promise<unknown> {
  oldest = tick()
  return dropPages(getOwner()!, path => !isPageOfOne(path) || path === `/claims/${id}`)
}

/** After the user has left a group, or was removed. */
export function forgetGroup(id: string): Promise<unknown> {
  oldest = tick()
  return dropPages(getOwner()!, path => path === '/groups' || path === `/groups/${id}`)
}
