import { createContext } from 'react'

/** Where a page can put something of its own into the bar at the top, once the bar is there */
export const TopBarSlot = createContext<HTMLElement | null>(null)
