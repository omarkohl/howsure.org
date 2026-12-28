import { useSyncExternalStore } from 'react'
import { noteChoice } from '../storage/choices'
import type { components } from './api-types'

/** Of days in the app. It belongs to the account, as the other settings (`userSettings.ts`). */
export type DateFormat = components['schemas']['DateFormat']

/** All but "auto", with which the texts are as in the language, and the fields as the browser likes. */
export const DATE_FORMATS = ['DD.MM.YYYY', 'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'] as const
export type FixedFormat = (typeof DATE_FORMATS)[number]

const KEY = 'howsure.dateFormat'
const listeners = /* @__PURE__ */ new Set<() => void>()

export function getDateFormat(): DateFormat {
  try {
    const stored = localStorage.getItem(KEY)
    return DATE_FORMATS.find(format => format === stored) ?? 'auto'
  } catch {
    return 'auto' // Private mode
  }
}

/** By the user, so the account has to know */
export function chooseDateFormat(format: DateFormat): void {
  takeOverDateFormat(format)
  noteChoice('dateFormat')
}

/** From the account */
export function takeOverDateFormat(format: DateFormat): void {
  try {
    if (format === 'auto') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, format)
  } catch {
    // Private mode: nothing can be stored
  }
  listeners.forEach(listener => listener())
}

export const useDateFormat = () =>
  useSyncExternalStore(listener => {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  }, getDateFormat)

/** From YYYY-MM-DD */
export function writeDay(day: string, format: FixedFormat): string {
  const [year, month, date] = day.split('-')
  return format.replace('YYYY', year).replace('MM', month).replace('DD', date)
}

/** To YYYY-MM-DD, which one can always type too. Undefined if it is no day. */
export function readDay(text: string, format: FixedFormat): string | undefined {
  const typed = text.trim()
  const order = /^\d{4}-/.test(typed) ? 'YYYY-MM-DD' : format
  const parts = typed.split(/[./\s-]+/)
  if (parts.length !== 3 || !parts.every(part => /^\d+$/.test(part))) return undefined
  const names = order.split(/[./-]/)
  const part = (name: string) => parts[names.indexOf(name)]
  // 26 is 2026, but 202 is a year that somebody is still typing
  const year = part('YYYY').length === 2 ? `20${part('YYYY')}` : part('YYYY')
  if (year.length !== 4) return undefined
  const day = `${year}-${part('MM').padStart(2, '0')}-${part('DD').padStart(2, '0')}`
  const date = new Date(day)
  // Some browsers take 31 February for a day in March
  return !isNaN(date.getTime()) && date.toISOString().startsWith(day) ? day : undefined
}
