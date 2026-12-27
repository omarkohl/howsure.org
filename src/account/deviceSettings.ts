import { getAccount, hasAccount } from './account'
import { pathFor, routeFromPath } from '../routes'

/** What the user has chosen for this device only. Everything is off until it is turned on. */
export type DeviceSetting = 'shortcuts' | 'startsWithTable'

const keyOf = (setting: DeviceSetting) => `howsure.${setting}`

export function isTurnedOn(setting: DeviceSetting): boolean {
  try {
    return localStorage.getItem(keyOf(setting)) === 'on'
  } catch {
    return false // Private mode
  }
}

export function turn(setting: DeviceSetting, on: boolean): void {
  try {
    if (on) localStorage.setItem(keyOf(setting), 'on')
    else localStorage.removeItem(keyOf(setting))
  } catch {
    // Private mode: nothing can be stored
  }
}

/**
 * Opens the table in place of the main screen, once when the app starts: the icon at the top still leads
 * to the main screen.
 */
export function openChosenStart(): void {
  const base = import.meta.env.BASE_URL
  if (routeFromPath(window.location.pathname, base) !== 'landing') return
  if (isTurnedOn('startsWithTable') && hasAccount(getAccount()))
    window.history.replaceState(null, '', pathFor('claims', base))
}
