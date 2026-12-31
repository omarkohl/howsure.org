import type { MouseEvent, ReactNode } from 'react'
import { navigate } from './navigation'
import { pathFor, routeFromPath, type PageId, type RouteId } from './routes'

const BASE = import.meta.env.BASE_URL

/** A link to another page of the app, followed without a reload. */
export default function Link({
  to,
  suffix = '',
  children,
  current,
  state,
  className = 'font-medium text-blue-700 underline',
}: {
  to: PageId
  /** What follows the path of the page: a query, or the id of a claim or group */
  suffix?: string
  children: ReactNode
  current?: RouteId
  /** For the page that opens, see `navigate`. A function is called with the click. */
  state?: unknown
  className?: string
}) {
  const href = pathFor(to, BASE) + suffix
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    // Already here: a push would drop the hash that holds the wager. A list, a group, or "New" with and
    // without a result, or the statistics of somebody else, is another page of the same route.
    const { pathname, search, hash } = window.location
    const isHere =
      to === 'claims' || to === 'groups'
        ? pathname + search === href
        : to === 'new' || to === 'stats'
          ? pathname + search + hash === href
          : routeFromPath(pathname, BASE) === to
    if (isHere) return
    navigate(href, typeof state === 'function' ? state() : state)
  }
  return (
    <a
      href={href}
      onClick={onClick}
      aria-current={current === to ? 'page' : undefined}
      className={className}
    >
      {children}
    </a>
  )
}
