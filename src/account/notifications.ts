import { useEffect, useEffectEvent, useState, useSyncExternalStore } from 'react'
import { getOwner } from './account'
import { call } from './api'
import { useWhenVisible } from './useWhenVisible'

/** How often a page that is open looks for new ones, in ms */
const EVERY = 60_000

/** Up to where this account was shown the list, which the answer of the server may not know yet */
let seen = { owner: null as string | null, upTo: 0 }
const seenUpTo = () => (seen.owner === getOwner() ? seen.upTo : 0)
const listeners = /* @__PURE__ */ new Set<() => void>()

export function noteSeen(upTo: number): void {
  if (upTo <= seenUpTo()) return
  seen = { owner: getOwner(), upTo }
  listeners.forEach(listener => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Whether there is a notification that the user has not seen. It asks beside everything else: whatever the server
 * answers, the session and the copies for reading stay as they are.
 */
export function useHasNews(isLoggedIn: boolean): boolean {
  const [newest, setNewest] = useState(0)
  const look = () => {
    if (!isLoggedIn) return
    const owner = getOwner()
    call('get', '/notifications')
      .then(({ notifications }) => {
        if (getOwner() !== owner) return
        setNewest(notifications.find(n => n.isNew)?.id ?? 0)
      })
      // Without an answer, the dot stays as it was
      .catch(() => {})
  }
  const first = useEffectEvent(look)
  useEffect(() => first(), [isLoggedIn])
  useWhenVisible(look, EVERY)
  const upTo = useSyncExternalStore(subscribe, seenUpTo)
  return isLoggedIn && newest > upTo
}
