import Decimal from 'decimal.js'

/**
 * What the user has typed into a form, in this tab. It survives a reload and a login, as the session
 * can end while the user writes, and phones drop pages from memory. If the content of a form changes so
 * much that old drafts do not fit any more, give the form another name.
 */
interface Stored<T> {
  /** Whose it is. Browsers restore a tab with its drafts, also when somebody else is logged in by then */
  owner: string | null
  /** What the form is about. A draft of something that has changed since is out of date. */
  basis: string
  draft: T
}

const PREFIX = 'howsure.draft.'

const revive = (key: string, value: unknown) =>
  // Decimals become strings in JSON
  (key === 'probability' || key === 'maxBet') && typeof value === 'string'
    ? new Decimal(value)
    : value

export const parse = <T>(stored: string | null) => JSON.parse(stored ?? 'null', revive) as T | null

export function readDraft<T>(name: string, owner: string | null, basis: unknown): T | null {
  try {
    const stored = parse<Stored<T>>(sessionStorage.getItem(PREFIX + name))
    if (stored?.owner === owner && stored.basis === JSON.stringify(basis)) return stored.draft
    dropDraft(name)
  } catch {
    // Private mode: nothing was stored
  }
  return null
}

export function writeDraft<T>(name: string, owner: string | null, basis: unknown, draft: T): void {
  const stored: Stored<T> = { owner, basis: JSON.stringify(basis), draft }
  try {
    sessionStorage.setItem(PREFIX + name, JSON.stringify(stored))
  } catch {
    // Private mode or full: only this page knows
  }
}

export function dropDraft(name: string): void {
  try {
    sessionStorage.removeItem(PREFIX + name)
  } catch {
    // Private mode: nothing was stored
  }
}

/**
 * New predictions that the server does not have yet, in localStorage: they stay there until they are saved
 * or discarded, also without the tab. Each one is under the key of its claim, as several tabs can have one.
 */
const DEVICE_PREFIX = 'howsure.unsaved.'
/** What outbox.ts keeps */
export const WAITING_PREFIX = 'howsure.waiting.'
const ON_DEVICE = [DEVICE_PREFIX, WAITING_PREFIX]
const namesOnDevice = () => ON_DEVICE.flatMap(prefix => keysOf(localStorage, prefix))

interface Kept<T> {
  owner: string
  /** In ms */
  changedAt: number
  draft: T
}

const kept = <T>(key: string) => parse<Kept<T>>(localStorage.getItem(DEVICE_PREFIX + key))

let version = 0
const listeners = /* @__PURE__ */ new Set<() => void>()
/** For lists of what is on the device */
export const deviceVersion = () => version
export function subscribeToDevice(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export function changeDevice(change: () => void): void {
  change()
  version++
  listeners.forEach(listener => listener())
}

export function keepOnDevice(owner: string, draft: { key: string }): void {
  try {
    if (JSON.stringify(kept(draft.key)?.draft) === JSON.stringify(draft)) return
    const next: Kept<unknown> = { owner, changedAt: Date.now(), draft }
    changeDevice(() => localStorage.setItem(DEVICE_PREFIX + draft.key, JSON.stringify(next)))
  } catch {
    // Private mode or full: it stays in the tab
  }
}

export function isOnDevice(key: string): boolean {
  try {
    return localStorage.getItem(DEVICE_PREFIX + key) !== null
  } catch {
    return false // Private mode
  }
}

/** The form of this name goes on with what is on the device, and no other form of this tab does. */
export function openKept(key: string, name: string, owner: string): void {
  try {
    const found = kept(key)
    if (found?.owner !== owner) return
    dropFromTab(key)
    writeDraft(name, owner, null, found.draft)
  } catch {
    // Private mode: nothing was stored
  }
}

/**
 * After it was saved or discarded, in this tab and on the device. If somebody has gone on writing under the
 * same key in the meantime, `isOver` says no.
 */
export function dropNew<T>(key: string, isOver: (draft: T) => boolean = () => true): void {
  try {
    const found = kept<T>(key)
    if (found && isOver(found.draft)) dropFromDevice(key)
    dropFromTab(key, isOver)
  } catch {
    // Private mode: nothing was stored
  }
}

export function dropFromDevice(key: string): void {
  if (isOnDevice(key)) changeDevice(() => localStorage.removeItem(DEVICE_PREFIX + key))
}

function dropFromTab<T>(key: string, isOver: (draft: T) => boolean = () => true): void {
  for (const name of keysOf(sessionStorage, PREFIX)) {
    const stored = parse<Stored<T & { key?: string }>>(sessionStorage.getItem(name))
    if (stored?.draft.key === key && isOver(stored.draft)) sessionStorage.removeItem(name)
  }
}

export const keysOf = (storage: Storage, prefix: string) =>
  Object.keys(storage).filter(key => key.startsWith(prefix))

export interface UnsavedDraft {
  key: string
  text: string
  changedAt: number
}

/** What is on this device only, the newest first. */
export function unsavedDrafts(owner: string): UnsavedDraft[] {
  try {
    return keysOf(localStorage, DEVICE_PREFIX)
      .map(name => parse<Kept<{ key: string; text: string }>>(localStorage.getItem(name))!)
      .filter(found => found.owner === owner)
      .map(({ changedAt, draft: { key, text } }) => ({ key, text, changedAt }))
      .sort((a, b) => b.changedAt - a.changedAt)
  } catch {
    return [] // Private mode
  }
}

/** If somebody else has logged in while the app was closed. */
export function dropDraftsOfOthers(owner: string | null): void {
  try {
    for (const name of namesOnDevice()) {
      const found = parse<{ owner: string }>(localStorage.getItem(name))
      if (found?.owner !== owner) localStorage.removeItem(name)
    }
  } catch {
    // Private mode: nothing was stored
  }
}

export function hasDrafts(): boolean {
  try {
    return keysOf(sessionStorage, PREFIX).length + namesOnDevice().length > 0
  } catch {
    return false // Private mode
  }
}

export function clearDrafts(): void {
  try {
    keysOf(sessionStorage, PREFIX).forEach(key => sessionStorage.removeItem(key))
    namesOnDevice().forEach(key => localStorage.removeItem(key))
  } catch {
    // Private mode: nothing was stored
  }
}
