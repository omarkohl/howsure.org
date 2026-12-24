import { useSyncExternalStore } from 'react'

/** For layouts that differ in more than their styles */
const TABLE = '(min-width: 56rem)' // the list with the most columns still fits
const COLUMNS = '(min-width: 64rem)' // lg of Tailwind

function useMedia(query: string): boolean {
  return useSyncExternalStore(
    listener => {
      const media = window.matchMedia?.(query)
      media?.addEventListener('change', listener)
      return () => media?.removeEventListener('change', listener)
    },
    () => window.matchMedia?.(query).matches ?? false
  )
}

/** Whether there is room for a table with several columns. */
export const useFitsTable = () => useMedia(TABLE)

/** Whether two parts of a page fit side by side. */
export const useFitsColumns = () => useMedia(COLUMNS)
