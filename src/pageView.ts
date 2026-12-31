/** The parameter for the open part or form of a page. What belongs into `?` and what behind `#`: docs/dev/URLS.md */
const VIEW = 'view'

/** For a link to a part of a page */
export const queryOfView = (view: string) => `?${VIEW}=${view}`

/** The view that the address asks for. Links from before 2027 have it behind the #. */
export const viewInAddress = <T extends string>(views: readonly T[]): T | undefined => {
  const asked = new URLSearchParams(window.location.search).get(VIEW)
  return views.find(v => v === asked) ?? views.find(v => window.location.hash === `#${v}`)
}

/** The parameters that say which page it is, without the open part of it */
export function queryWithoutView(): string {
  const params = new URLSearchParams(window.location.search)
  params.delete(VIEW)
  const query = params.toString()
  return query && `?${query}`
}

/** The present page with another view, or without one. What else is in the address stays: it can be a token. */
export function addressWithView<T extends string>(view: T | null, views: readonly T[]): string {
  const { pathname, hash } = window.location
  const query = queryWithoutView()
  const added = view === null ? '' : query ? `&${queryOfView(view).slice(1)}` : queryOfView(view)
  return pathname + query + added + (views.some(v => hash === `#${v}`) ? '' : hash)
}
