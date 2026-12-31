import {
  ACCOUNT_SEGMENTS,
  ROUTE_SEGMENTS,
  SEGMENTS_WITH_IDS,
  type KnownRouteId,
} from './routeTable'
import { decodeWagerFromHash, getFaqIdFromURL } from './storage/urlHash'

/**
 * The site's routes. The path names are placeholders: keep them in this one module.
 */
export type RouteId = KnownRouteId | IdRouteId | 'notFound'

/** The routes with an id in the path. */
type IdRouteId = keyof typeof SEGMENTS_WITH_IDS

/** The routes with one fixed path. */
export type PageId = KnownRouteId

const segments = () => (__ACCOUNTS__ ? { ...ROUTE_SEGMENTS, ...ACCOUNT_SEGMENTS } : ROUTE_SEGMENTS)

function relativeSegment(pathname: string, base: string): string | null {
  const root = base.replace(/\/$/, '')
  if (pathname !== root && !pathname.startsWith(`${root}/`)) return null
  return pathname
    .slice(root.length)
    .replace(/^\/+|\/+$/g, '')
    .replace(/^index\.html$/, '')
}

export function routeFromPath(pathname: string, base: string): RouteId {
  const segment = relativeSegment(pathname, base)
  if (segment === null) return 'notFound'
  for (const [id, name] of Object.entries(segments())) {
    if (name === segment) return id as PageId
  }
  if (__ACCOUNTS__) {
    const [first, id, ...rest] = segment.split('/')
    for (const [route, name] of Object.entries(SEGMENTS_WITH_IDS)) {
      if (name === first && id && rest.length === 0) return route as IdRouteId
    }
  }
  return 'notFound'
}

const idFromPath =
  (route: IdRouteId) =>
  (pathname: string, base: string): string | null =>
    routeFromPath(pathname, base) === route ? relativeSegment(pathname, base)!.split('/')[1] : null

export const claimIdFromPath = /* @__PURE__ */ idFromPath('claim')
export const groupIdFromPath = /* @__PURE__ */ idFromPath('group')
export const publicTokenFromPath = /* @__PURE__ */ idFromPath('publicClaim')

export function pathFor(route: PageId, base: string): string {
  return `${base}${{ ...ROUTE_SEGMENTS, ...ACCOUNT_SEGMENTS }[route]}`
}

/**
 * Links created before the site had routes put the wager at the landing path
 * (`/#v=2…`, legacy v1 hashes, `/#faq=…`). Returns the URL (path and hash) they
 * belong at, or null when the location needs no redirect.
 */
export function legacyRedirect(pathname: string, hash: string, base: string): string | null {
  if (routeFromPath(pathname, base) !== 'landing' || hash.length <= 1) return null
  const isWagerHash =
    hash.startsWith('#v=') || getFaqIdFromURL(hash) !== null || decodeWagerFromHash(hash) !== null
  return isWagerHash ? `${pathFor('wager', base)}${hash}` : null
}
