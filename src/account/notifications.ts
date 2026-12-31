import { useEffect, useEffectEvent, useState, useSyncExternalStore } from 'react'
import { getOwner } from './account'
import { call } from './api'
import { asUser } from './session'
import { useWhenVisible } from './useWhenVisible'

/** How often a page that is open looks for new ones, in ms */
const EVERY = 60_000

const NONE: ReadonlySet<number> = new Set()

/** What this account has marked as read here, which the answer of the server may not know yet */
let read = { owner: null as string | null, ids: NONE }
const readHere = () => (read.owner === getOwner() ? read.ids : NONE)
const listeners = /* @__PURE__ */ new Set<() => void>()

export async function markRead(ids: number[]): Promise<void> {
  const owner = getOwner()
  await asUser(call('post', '/notifications/read', { body: { ids } }))
  if (getOwner() !== owner) return
  read = { owner, ids: new Set([...readHere(), ...ids]) }
  listeners.forEach(listener => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Whether there is a notification that the user has not read. It asks beside everything else: whatever the server
 * answers, the session and the copies for reading stay as they are.
 */
export function useHasNews(isLoggedIn: boolean): boolean {
  const [unread, setUnread] = useState<number[]>([])
  const look = () => {
    if (!isLoggedIn) return
    const owner = getOwner()
    call('get', '/notifications')
      .then(({ notifications }) => {
        if (getOwner() !== owner) return
        const ids = notifications.map(n => n.id)
        // Without a change, the page is not drawn again
        setUnread(before => (before.join() === ids.join() ? before : ids))
      })
      // Without an answer, the dot stays as it was
      .catch(() => {})
  }
  const first = useEffectEvent(look)
  useEffect(() => first(), [isLoggedIn])
  useWhenVisible(look, EVERY)
  const marked = useSyncExternalStore(subscribe, readHere)
  return isLoggedIn && unread.some(id => !marked.has(id))
}
