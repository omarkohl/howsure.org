import { getLanguage, LANGUAGES, takeOverLanguage } from '../i18n'
import { forgetChoices, getChoices } from '../storage/choices'
import { getSavedStakes, takeOverStakes } from '../storage/stakesPreference'
import { call, type Me } from './api'

/**
 * Language and stakes belong to the account: the last choice counts on all devices. What was chosen here and has not
 * reached the server yet, for example without a connection or before the login, is newer than what the account has.
 */
export function syncPreferences(me: Me, asked = sentChoices): Promise<void> {
  return next(async () => {
    if (!me.username) return // not before the account is complete
    if (asked !== sentChoices) return // the answer can be older than what has gone to the server since
    const chosen = getChoices()
    // Mails need a language, also of whoever has never chosen one
    if (me.language === null && toldLanguageOf !== me.key) {
      toldLanguageOf = me.key
      return sendPreferences(true, stakesToSend())
    }
    if (me.language && !chosen.includes('language') && me.language in LANGUAGES)
      await takeOverLanguage(me.language).catch(() => {}) // without a connection, it stays as it was
    if (me.stakes && !chosen.includes('stakes')) takeOverStakes(me.stakes)
    return sendPreferences(chosen.includes('language'), stakesToSend())
  })
}

/** After a choice on this page. Without an answer of the server, the next sync sends it. */
export const sendChoices = () =>
  next(() => sendPreferences(getChoices().includes('language'), stakesToSend()))

/** How often something has gone to the server. Whoever asks for the account notes it before. */
let sentChoices = 0
export const countOfSent = () => sentChoices

/** Whose language has gone to the server although they have not chosen it */
let toldLanguageOf: string | null = null

/** One after the other: a second one must not send again what the first one is sending. */
let last = Promise.resolve()
const next = (work: () => Promise<void>) => (last = last.then(work))

const stakesToSend = () => (getChoices().includes('stakes') ? getSavedStakes() : null)

async function sendPreferences(withLanguage: boolean, stakes: string | null): Promise<void> {
  const language = withLanguage ? getLanguage() : null
  if (!language && !stakes) return
  try {
    await call('patch', '/me', {
      body: { ...(language && { language }), ...(stakes && { stakes }) },
    })
  } catch {
    return
  }
  sentChoices++
  // Unless there is a newer choice by now
  forgetChoices([
    ...(language === getLanguage() ? (['language'] as const) : []),
    ...(stakes && stakes === getSavedStakes() ? (['stakes'] as const) : []),
  ])
}
