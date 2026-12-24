/** As long as a code works on the server, in ms */
const LIFE = 15 * 60 * 1000

/**
 * What belongs to a mail that is on its way. It is in localStorage, as a phone may drop the app from memory
 * while the user reads the mail, and of no use after the code has ended.
 */
export function readMailed<T extends { sentAt: number }>(key: string): T | null {
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? 'null') as T | null
    if (stored && Date.now() - stored.sentAt < LIFE) return stored
    localStorage.removeItem(key)
  } catch {
    // Private mode or not ours
  }
  return null
}

export function writeMailed<T extends { sentAt: number }>(key: string, value: T | null): void {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value))
    else localStorage.removeItem(key)
  } catch {
    // Private mode: works until the next reload
  }
}
