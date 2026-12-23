import type { MouseEvent, ReactNode } from 'react'
import { navigate } from './navigation'
import { pathFor, routeFromPath, type PageId, type RouteId } from './routes'

const BASE = import.meta.env.BASE_URL

/** A link to another page of the app, followed without a reload. */
export default function Link({
  to,
  children,
  current,
}: {
  to: PageId
  children: ReactNode
  current?: RouteId
}) {
  const href = pathFor(to, BASE)
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    // Already here: a push would drop the hash that holds the wager
    if (routeFromPath(window.location.pathname, BASE) === to) return
    navigate(href)
  }
  return (
    <a
      href={href}
      onClick={onClick}
      aria-current={current === to ? 'page' : undefined}
      className="font-medium text-blue-700 underline"
    >
      {children}
    </a>
  )
}
