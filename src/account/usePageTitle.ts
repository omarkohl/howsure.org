import { useEffect } from 'react'

/** The title of the tab, for something of the user. */
export function usePageTitle(title: string | false | undefined) {
  useEffect(() => {
    if (!title) return
    document.title = `${title} – HowSure Tools`
    // The next user must not read it
    return () => {
      document.title = 'HowSure Tools'
    }
  }, [title])
}
