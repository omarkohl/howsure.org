import Decimal from 'decimal.js'

/**
 * What the user has typed into a form, in this tab. It survives a reload and a login, as the session
 * can end while the user writes, and phones drop pages from memory.
 */
interface Stored<T> {
  /** Whose it is. Browsers restore a tab with its drafts, also when somebody else is logged in by then */
  owner: string | null
  /** What the form is about. A draft of something that has changed since is out of date. */
  basis: string
  draft: T
}

const PREFIX = 'howsure.draft.'

export function readDraft<T>(name: string, owner: string | null, basis: unknown): T | null {
  try {
    const stored = JSON.parse(sessionStorage.getItem(PREFIX + name) ?? 'null', (key, value) =>
      // Decimals become strings in JSON
      key === 'probability' || key === 'maxBet' ? new Decimal(value) : value
    ) as Stored<T> | null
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

const keys = () => Object.keys(sessionStorage).filter(key => key.startsWith(PREFIX))

export function hasDrafts(): boolean {
  try {
    return keys().length > 0
  } catch {
    return false // Private mode
  }
}

export function clearDrafts(): void {
  try {
    keys().forEach(key => sessionStorage.removeItem(key))
  } catch {
    // Private mode: nothing was stored
  }
}
