import { useSyncExternalStore } from 'react'

/**
 * What the last request has told about the server. The browser alone cannot say it: it knows of a network,
 * not of what is behind it.
 */
let state: {
  offline: boolean | null
  /** A request has waited for longer than `PATIENCE` */
  slow: boolean
  outdated: boolean
} = { offline: null, slow: false, outdated: false }
const listeners = /* @__PURE__ */ new Set<() => void>()

function change(next: Partial<typeof state>): void {
  const changed = { ...state, ...next }
  if (JSON.stringify(changed) === JSON.stringify(state)) return
  state = changed
  listeners.forEach(listener => listener())
}

export const noteAnswer = () => change({ offline: false, slow: false })
export const noteSilence = () => change({ offline: true, slow: false })
export const noteDelay = () => change({ slow: true })
/** The server does not take requests of this page any more. */
export const noteOutdated = () => change({ outdated: true })

export function subscribeToConnection(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Whether the server cannot be reached, as far as is known, or lets the user wait */
export const useOffline = () =>
  useSyncExternalStore(
    subscribeToConnection,
    () => state.slow || (state.offline ?? !navigator.onLine)
  )
/** The last request had an answer, and the server takes more of them. */
export const isServerThere = () => state.offline === false && !state.slow && !state.outdated
/** Whether an answer may still come */
export const useSlow = () => useSyncExternalStore(subscribeToConnection, () => state.slow)
export const useOutdated = () => useSyncExternalStore(subscribeToConnection, () => state.outdated)

/** How long the user waits before the page goes on with what the browser has, in ms */
export const PATIENCE = 3000

/** Loads the page again, with the new version of the app. */
export async function loadNewVersion(): Promise<void> {
  try {
    await updateServiceWorker()
  } finally {
    window.location.reload()
  }
}

/** The service worker answers with the version that it has stored: the new one must have taken over. */
async function updateServiceWorker(): Promise<void> {
  const registration = await navigator.serviceWorker?.getRegistration()
  if (!registration) return
  const takenOver = new Promise(resolve => {
    navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true })
    setTimeout(resolve, 10_000) // the download may fail
  })
  await registration.update()
  if (registration.installing || registration.waiting) await takenOver
}
