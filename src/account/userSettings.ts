import { useSyncExternalStore } from 'react'
import { pathFor, routeFromPath } from '../routes'
import { noteChoice } from '../storage/choices'
import { getAccount, hasAccount } from './account'

/**
 * How somebody likes to use the app. It belongs to the account (`preferences.ts`); this browser keeps a copy, as the app
 * starts before the server answers. Everything is off until it is turned on.
 */
export const SETTINGS = ['shortcuts', 'startsWithTable'] as const
export type Setting = (typeof SETTINGS)[number]

const keyOf = (setting: Setting) => `howsure.${setting}`
const listeners = /* @__PURE__ */ new Set<() => void>()

export function isTurnedOn(setting: Setting): boolean {
  try {
    return localStorage.getItem(keyOf(setting)) === 'on'
  } catch {
    return false // Private mode
  }
}

/** By the user, so the account has to know */
export function turn(setting: Setting, on: boolean): void {
  takeOverSetting(setting, on)
  noteChoice(setting)
}

/** From the account */
export function takeOverSetting(setting: Setting, on: boolean): void {
  try {
    if (on) localStorage.setItem(keyOf(setting), 'on')
    else localStorage.removeItem(keyOf(setting))
  } catch {
    // Private mode: nothing can be stored
  }
  listeners.forEach(listener => listener())
}

/** Also when the account says something else a moment later */
export const useSetting = (setting: Setting) =>
  useSyncExternalStore(
    listener => {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    () => isTurnedOn(setting)
  )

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
