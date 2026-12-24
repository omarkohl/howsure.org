import { getOwner, rememberedKey } from './account'
import { withoutLinks, type Claim } from './claims'
import { dropClaim, dropCopies, writeCopy } from './copies'

let clock = 0
/** To be asked for before a request: whatever was asked for later is newer. */
export const tick = () => ++clock

/** When the state was asked for that the browser has of an address: an older one must not replace it */
const newest = new Map<string, number>()
/** Before this, there was a claim that is deleted now. */
let oldest = 0

/** Keeps an answer of the server for the account of the page. */
export async function keepCopy(address: string, data: unknown, askedAt: number): Promise<void> {
  const owner = getOwner()
  const id = `${owner} ${address}`
  if (!owner || askedAt < oldest || askedAt < (newest.get(id) ?? 0)) return
  newest.set(id, askedAt)
  const isClaim = typeof data === 'object' && data !== null && 'waiting' in data
  await writeCopy(owner, address, isClaim ? withoutLinks(data as Claim) : data)
  // Somebody may have logged out in another tab in the meantime
  const present = rememberedKey()
  if (present !== owner) await dropCopies(present)
}

/** After a claim is deleted. */
export function forgetClaim(id: string): Promise<unknown> {
  oldest = tick()
  return dropClaim(getOwner()!, id)
}
