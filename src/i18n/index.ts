import { useSyncExternalStore } from 'react'
import { noteChoice } from '../storage/choices'
import type { Dictionary } from './de'

/**
 * The English text is the key of its translations, so the code stays readable, and a text without one does not
 * compile. Call `t` while rendering, never when a module loads: the language can change.
 */

/** With the locale for days, times and numbers. In English, days come first, as everywhere on the site. */
export const LANGUAGES = {
  en: { name: 'English', locale: 'en-GB' },
  de: { name: 'Deutsch', locale: 'de-DE' },
  es: { name: 'Español', locale: 'es-ES' },
  fr: { name: 'Français', locale: 'fr-FR' },
  pt: { name: 'Português', locale: 'pt-PT' },
} as const
export type Language = keyof typeof LANGUAGES

/** English needs none. The others load only for whoever reads them. */
const LOADERS: Record<Exclude<Language, 'en'>, () => Promise<Dictionary>> = {
  de: () => import('./de').then(module => module.default),
  es: () => import('./es').then(module => module.default),
  fr: () => import('./fr').then(module => module.default),
  pt: () => import('./pt').then(module => module.default),
}

export type Text = keyof Dictionary
type Values = Record<string, string | number>

const KEY = 'howsure.language'
let language: Language = 'en'
let dictionary: Partial<Dictionary> = {}
const listeners = /* @__PURE__ */ new Set<() => void>()

export const getLanguage = () => language
export const locale = () => LANGUAGES[language].locale

const isLanguage = (value: string | null): value is Language =>
  value !== null && Object.keys(LANGUAGES).includes(value)

/** What the user has chosen last, else the first language of the browser that the app has. */
export function preferredLanguage(): Language {
  try {
    const chosen = localStorage.getItem(KEY)
    if (isLanguage(chosen)) return chosen
  } catch {
    // Private mode: nothing was stored
  }
  return navigator.languages.map(tag => tag.split('-')[0].toLowerCase()).find(isLanguage) ?? 'en'
}

/** Resolves when the texts are there. Without a connection, the language stays as it was. */
export async function setLanguage(next: Language): Promise<void> {
  dictionary = next === 'en' ? {} : await LOADERS[next]()
  language = next
  document.documentElement.lang = next
  listeners.forEach(listener => listener())
}

export async function chooseLanguage(next: Language): Promise<void> {
  await takeOverLanguage(next)
  noteChoice('language')
}

/** Of the profile: chosen before, maybe on another device */
export async function takeOverLanguage(next: Language): Promise<void> {
  if (next !== language) await setLanguage(next)
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // Private mode: only until the page closes
  }
}

export const useLanguage = () =>
  useSyncExternalStore(listener => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }, getLanguage)

const fill = (text: string, values: Values) =>
  text.replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole))

const look = (text: string): string | Partial<Record<Intl.LDMLPluralRule, string>> | undefined =>
  dictionary[text as Text]

/** A text with `{name}` for each value. */
export function t(text: Text, values: Values = {}): string {
  const found = look(text)
  return fill(typeof found === 'string' ? found : text, values)
}

/** For a text that comes from somewhere else, such as an error of the server. In English if nobody has translated it. */
export function translated(text: string): string {
  if (look(text) !== undefined) return t(text as Text)
  // The server has put values into it: see `de/server.ts`
  for (const key of Object.keys(dictionary)) {
    if (!key.includes('{_')) continue
    const pattern = key
      .split(/\{_\w\}/)
      .map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('(.+)')
    const found = new RegExp(`^${pattern}$`).exec(text)
    if (found) return t(key as Text, { _a: found[1], _b: found[2] })
  }
  return text
}

/** With the number as `{n}`. The key is the text for several. */
export function plural(n: number, one: string, other: Text, values: Values = {}): string {
  const found = look(other)
  const forms = typeof found === 'object' ? found : found ? { other: found } : { one, other }
  const text = forms[new Intl.PluralRules(locale()).select(n)] ?? forms.other ?? other
  return fill(text, { n, ...values })
}

/** Such as "Bob, Lea and Tom" */
export const listOf = (names: string[]) =>
  names.length < 2
    ? names.join()
    : t('{others} and {last}', {
        others: names.slice(0, -1).join(', '),
        last: names[names.length - 1],
      })
