import { useEffect, useEffectEvent, useState } from 'react'

/**
 * Which part of a page is open, in the hash: it survives a reload and coming back to the page. The
 * first of the views needs no hash.
 */
export function useHashView<T extends string>(views: readonly T[]) {
  const read = () => views.find(v => window.location.hash === `#${v}`) ?? views[0]
  const [view, setView] = useState(read)

  const sync = useEffectEvent(() => setView(read()))
  useEffect(() => {
    const onPopState = () => sync()
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const address = (next: T) =>
    window.location.pathname + window.location.search + (next === views[0] ? '' : `#${next}`)
  /** In place of the present one: "back" leaves the page. */
  const show = (next: T) => {
    window.history.replaceState(null, '', address(next))
    setView(next)
  }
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
