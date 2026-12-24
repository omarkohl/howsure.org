/**
 * The route names and the navigation event, kept free of imports so the
 * post-build script (analytics) can read them too. The path names are
 * placeholders: change them here only.
 */
export const ROUTE_SEGMENTS = {
  landing: '',
  wager: 'wager',
  elicit: 'elicit',
} as const

/** Exist only in the build with accounts. */
export const ACCOUNT_SEGMENTS = {
  login: 'login',
  account: 'account',
  new: 'new',
  claims: 'claims',
  stats: 'stats',
  payments: 'payments',
  /** A wager of the calculator, which is in the hash */
  save: 'save',
  /** The link in a reminder, which has a token in the hash */
  reminders: 'reminders',
  /** The link of an invitation, also with a token in the hash */
  join: 'join',
  /** The link in a mail about an invitation that turns these off, also with a token in the hash */
  invitations: 'invitations',
  /** The same for the mails about proposed results */
  results: 'results',
  privacy: 'privacy',
} as const

/** `/claims/<id>`, also only with accounts. The id must never leave the site. */
export const CLAIMS_SEGMENT = ACCOUNT_SEGMENTS.claims

export type KnownRouteId = keyof typeof ROUTE_SEGMENTS | keyof typeof ACCOUNT_SEGMENTS

/** Fired after every in-app navigation so analytics can count the new path. */
export const ROUTE_CHANGE_EVENT = 'routechange'
