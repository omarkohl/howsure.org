import { t } from '../i18n'
import { useEffect } from 'react'

/** The title of the tab, for something of the user. */
export function usePageTitle(title: string | false | undefined) {
  useEffect(() => {
    if (!title) return
    document.title = t('{title} – HowSure Tools', { title })
    // The next user must not read it
    return () => {
      document.title = t('HowSure Tools')
    }
  }, [title])
}
