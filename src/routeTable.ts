/**
 * The route names and the navigation event, kept free of imports so the
 * post-build script (analytics) can read them too. The path names are
 * placeholders: change them here only.
 */
export const ROUTE_SEGMENTS = {
  landing: '',
  wager: 'wager',
  elicit: 'elicit',
  learn: 'learn',
} as const

/** Exist only in the build with accounts. */
export const ACCOUNT_SEGMENTS = {
  login: 'login',
  account: 'account',
  new: 'new',
  /** Predictions too: these are wagers without others and without stakes. The code and the API say "claims" for both. */
  claims: 'wagers',
  groups: 'groups',
  /** The link of a group, with a token in the hash. The ids of groups are in capital letters. */
  groupJoin: 'groups/join',
  /** The link for a guest who gets an account, with a token in the hash */
  guest: 'guest',
  /** A claim that anybody with the link can read, `/public/<token>`. The first links had the token in the hash. */
  public: 'public',
  stats: 'stats',
  payments: 'payments',
  /** What the user is told about */
  notifications: 'notifications',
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
  /** Who runs the site */
  contact: 'contact',
  help: 'help',
  /** For who runs the site */
  admin: 'admin',
} as const

/** With a page for each id below, such as `/wagers/<id>`. The id must never leave the site: see `scripts/tracking.ts`. */
export const SEGMENTS_WITH_IDS = {
  claim: ACCOUNT_SEGMENTS.claims,
  group: ACCOUNT_SEGMENTS.groups,
  publicClaim: ACCOUNT_SEGMENTS.public,
} as const

export type KnownRouteId = keyof typeof ROUTE_SEGMENTS | keyof typeof ACCOUNT_SEGMENTS

/** Fired after every in-app navigation so analytics can count the new path. */
export const ROUTE_CHANGE_EVENT = 'routechange'
