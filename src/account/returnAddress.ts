import type { Wager } from '../domain/wager'
import { pathFor } from '../routes'
import { encodeWagerToHash } from '../storage/urlHash'
import { getOwner } from './account'
import { encodeWagerToSave } from './calculator'
import { againInHash, draftInHash, newKey } from './claims'

/** Kept in the history entry of the login page: where the user goes on after the login. */
export interface Return {
  returnTo: string
  /**
   * Whose page it is: the key of the account if its session had only ended, else the address that the
   * mail went to.
   * Nobody else goes on there.
   */
  owner: string | null
  /** See `Owned` */
  key?: string
}

/** In the history entry of a page with something private in its address */
export interface Owned {
  /** Whose it is. Missing if the login has just led here */
  owner?: string
  /**
   * The server saves something only once for each key. A login can lead several tabs to this address: the
   * one that asked for it, and the one that the link in the mail opens.
   */
  key?: string
}

export const ownedAddress = () => (window.history.state ?? {}) as Owned
export const ownerOfAddress = () => ownedAddress().owner ?? null

export function fromHere(): Return {
  const { pathname, search, hash } = window.location
  // After a logout, the page still belongs to whoever has left it open
  const owner = getOwner() ?? ownerOfAddress()
  return { returnTo: pathname + search + hash, owner, key: ownedAddress().key }
}

export function plannedReturn(): Return | null {
  const state = window.history.state as Partial<Return> | null
  return state?.returnTo
    ? { returnTo: state.returnTo, owner: state.owner ?? null, key: state.key }
    : null
}

/** The login page opened from another page knows it already, not the one opened from a mail. */
export function planReturn(next: Return): void {
  window.history.replaceState(next, '', window.location.href)
}

/** The server has addresses in lower case. */
export const isSameEmail = (a: string | undefined, b: string | undefined) =>
  a !== undefined && a.toLowerCase() === b?.toLowerCase()

/** For the person who gets the mail, unless it is known already whose page it is. */
export function returnFor(next: Return, email: string): Return {
  const isKnown = next.owner !== null && !next.owner.includes('@')
  return isKnown ? next : { ...next, owner: email }
}

/** Whether somebody who has just logged in may go on there. `email` can be missing. */
export const isReturnFor = ({ owner }: Return, key: string, email: string | undefined) =>
  owner === null || owner === key || isSameEmail(owner, email)

const savePath = () => pathFor('save', import.meta.env.BASE_URL)
const newPath = () => pathFor('new', import.meta.env.BASE_URL)

/** What is only in an address: the server knows nothing of it. */
export function contentOf(address: string): 'wager' | 'result' | 'prediction' | null {
  const [path, hash] = address.split('#')
  if (hash === undefined) return null
  if (path === savePath()) return 'wager'
  if (path !== newPath() || againInHash(`#${hash}`)) return null
  return draftInHash(`#${hash}`) ? 'prediction' : 'result'
}

/** What the calculator shows at the moment, if it is open */
let openWager: Wager | null = null

export function setOpenWager(wager: Wager | null): void {
  openWager = wager
}

/** Nothing was entered yet. */
const isBlank = ({ claim, details, participants, outcomes, predictions }: Wager) =>
  !claim.trim() &&
  !details.trim() &&
  ![...participants, ...outcomes, ...predictions].some(entered => entered.touched)

/** Its address lags behind while the user types. "Back" must lead to the same wager. */
export function correctCalculatorAddress(): void {
  if (openWager) window.history.replaceState(null, '', encodeWagerToHash(openWager))
}

/** From the calculator, the login leads to the page that saves the wager. */
export function fromCalculator(): Return | undefined {
  if (!openWager || isBlank(openWager)) return undefined
  correctCalculatorAddress()
  return { returnTo: savePath() + encodeWagerToSave(openWager), owner: null, key: newKey() }
}
