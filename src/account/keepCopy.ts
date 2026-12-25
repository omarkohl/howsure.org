import { getOwner, rememberedKey } from './account'
import { withoutLinks, type Claim } from './claims'
import { dropCopies, dropPages, writeCopy } from './copies'
import { groupsIn, withoutLink, type Group, type GroupSummary } from './groups'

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
  // What was opened after the answer was asked for can be new
  const isOlder = (path: string) => (newest.get(`${owner} ${path}`) ?? 0) < askedAt
  if (address === '/groups') {
    const { groups } = data as { groups: GroupSummary[] }
    const isLeft = (group: string) => !groups.some(({ id }) => id === group)
    await dropPages(
      owner,
      async (path, read) => isOlder(path) && (await isInGroup(path, read, isLeft))
    )
  }
  if (address.startsWith('/groups/')) {
    const { id: group, shared } = data as Group
    const isListed = (path: string) => shared.some(({ id }) => path === `/claims/${id}`)
    await dropPages(
      owner,
      async (path, read) =>
        path !== address &&
        isOlder(path) &&
        !isListed(path) &&
        (await isInGroup(path, read, id => id === group))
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

/** Whether this is the page of such a group, or of a claim that has to do with one */
async function isInGroup(
  path: string,
  read: () => Promise<unknown>,
  isOne: (group: string) => boolean
): Promise<boolean> {
  if (path.startsWith('/groups/')) return isOne(path.slice('/groups/'.length))
  return path.startsWith('/claims/') && groupsIn((await read()) as Claim).some(isOne)
}

const isPageOfOne = (path: string) => path.startsWith('/claims/') || path.startsWith('/groups/')

/**
 * After the browser has heard of which claims a group of the user sees something: what others do not share any more must
 * not stay here.
 */
export async function forgetUnshared(inGroups: string[], askedAt: number): Promise<void> {
  const owner = getOwner()
  if (!owner || askedAt < oldest) return
  await dropPages(owner, async (path, read) => {
    const id = path.startsWith('/claims/') && path.slice('/claims/'.length)
    if (!id || inGroups.includes(id) || (newest.get(`${owner} ${path}`) ?? 0) >= askedAt) {
      return false
    }
    const { takesPart, logs } = (await read()) as Claim
    return !takesPart || logs.length > 0
  })
}

/** After a claim is deleted. It must not stay in a list either. */
export function forgetClaim(id: string): Promise<unknown> {
  oldest = tick()
  return dropPages(getOwner()!, path => !isPageOfOne(path) || path === `/claims/${id}`)
}

/** After the user has left a group, or was removed: what one saw in it goes too. */
export function forgetGroup(id: string): Promise<unknown> {
  oldest = tick()
  return dropPages(
    getOwner()!,
    (path, read) => path === '/groups' || isInGroup(path, read, group => group === id)
  )
}
