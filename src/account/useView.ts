import { useEffect, useEffectEvent, useState } from 'react'
import { addressWithView, viewInAddress } from '../pageView'

/**
 * Which part of a page is open, in the address (`?view=`): it survives a reload and coming back to the page. The
 * first of the views is not in it. It is also what an address leads to that is out of date.
 */
export function useView<T extends string>(
  views: readonly T[],
  isPossible: (view: T) => boolean = () => true
) {
  const read = () => viewInAddress(views) ?? views[0]
  const [asked, setView] = useState(read)
  const view = isPossible(asked) ? asked : views[0]
  if (view !== asked) setView(view) // it must not open on its own once it is possible again

  const sync = useEffectEvent(() => setView(read()))
  useEffect(() => {
    const { pathname } = window.location
    const onPopState = () => {
      if (window.location.pathname === pathname) sync()
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const address = (next: T) => addressWithView(next === views[0] ? null : next, views)
  /** In place of the present one: "back" leaves the page. */
  const show = (next: T) => {
    window.history.replaceState(null, '', address(next))
    setView(next)
  }
  const correctAddress = useEffectEvent(() => {
    const { pathname, search, hash } = window.location
    const right = address(view)
    // Also for an old link, which has the view behind the #
    if (right !== pathname + search + hash) window.history.replaceState(null, '', right)
  })
  useEffect(() => correctAddress(), [view])
  return {
    view,
    show,
    /** On top of the present one: "back" closes it. */
    open: (next: T) => {
      window.history.pushState({ opened: true }, '', address(next))
      setView(next)
    },
    close: () => {
      if ((window.history.state as { opened?: boolean } | null)?.opened) window.history.back()
      else show(views[0])
    },
  }
}
