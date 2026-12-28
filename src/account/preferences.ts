import { getLanguage, LANGUAGES, takeOverLanguage } from '../i18n'
import { getSavedAmount, takeOverAmount } from '../storage/amountPreference'
import { forgetChoices, getChoices, type Choice } from '../storage/choices'
import { getSavedStakes, takeOverStakes } from '../storage/stakesPreference'
import { call, type Me } from './api'
import { getDateFormat, takeOverDateFormat } from './dateFormat'
import { isTurnedOn, SETTINGS, takeOverSetting } from './userSettings'

/** What the account should have, as it is on this device. Null: nothing */
const VALUES = {
  language: getLanguage,
  stakes: getSavedStakes,
  amount: getSavedAmount,
  shortcuts: () => isTurnedOn('shortcuts'),
  startsWithTable: () => isTurnedOn('startsWithTable'),
  dateFormat: getDateFormat,
} satisfies Record<Choice, () => unknown>

/**
 * What somebody prefers belongs to the account: the last choice counts on all devices. What was chosen here and has not
 * reached the server yet, for example without a connection or before the login, is newer than what the account has.
 */
export function syncPreferences(me: Me, asked = sentChoices): Promise<void> {
  return next(async () => {
    if (!me.username) return // not before the account is complete
    if (asked !== sentChoices) return // the answer can be older than what has gone to the server since
    const chosen = getChoices()
    const isOpen = (choice: Choice) => !chosen.includes(choice)
    if (me.stakes && isOpen('stakes')) takeOverStakes(me.stakes)
    if (me.amount && isOpen('amount')) takeOverAmount(me.amount)
    SETTINGS.filter(isOpen).forEach(setting => takeOverSetting(setting, me[setting]))
    if (isOpen('dateFormat')) takeOverDateFormat(me.dateFormat)
    // Mails need a language, also of whoever has never chosen one
    if (me.language === null && toldLanguageOf !== me.key) {
      toldLanguageOf = me.key
      return sendPreferences([...chosen.filter(c => c !== 'language'), 'language'])
    }
    if (me.language && isOpen('language') && me.language in LANGUAGES)
      await takeOverLanguage(me.language).catch(() => {}) // without a connection, it stays as it was
    return sendPreferences(chosen)
  })
}

/** After a choice on this page. Without an answer of the server, the next sync sends it. */
export const sendChoices = () => next(() => sendPreferences(getChoices()))

/** How often something has gone to the server. Whoever asks for the account notes it before. */
let sentChoices = 0
export const countOfSent = () => sentChoices

/** Whose language has gone to the server although they have not chosen it */
let toldLanguageOf: string | null = null

/** One after the other: a second one must not send again what the first one is sending. */
let last = Promise.resolve()
const next = (work: () => Promise<void>) => (last = last.then(work))

async function sendPreferences(choices: Choice[]): Promise<void> {
  const known = choices.filter(c => c in VALUES && VALUES[c]() !== null) // maybe from another version
  if (known.length === 0) return
  const body = Object.fromEntries(known.map(c => [c, VALUES[c]()]))
  try {
    await call('patch', '/me', { body })
  } catch {
    return
  }
  sentChoices++
  // Unless there is a newer choice by now
  forgetChoices(known.filter(c => VALUES[c]() === body[c]))
}
