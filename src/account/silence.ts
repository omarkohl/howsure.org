import { t } from '../i18n'
import { formatTime } from './claims'

/**
 * What it means if somebody does not answer. The time is the earliest one: the server can be late with the reminder that
 * comes before.
 */
export function silenceOf(until: number | null, isYou: boolean): string {
  if (until === null) {
    return isYou ? t('It needs your answer: silence does not count.') : t('Silence does not count.')
  }
  const time = formatTime(until)
  if (until * 1000 <= Date.now()) {
    return isYou
      ? t('If you do not answer, that counts as a yes soon.')
      : t('If they do not answer, that counts as a yes soon.')
  }
  return isYou
    ? t('If you do not answer, that counts as a yes after {time}.', { time })
    : t('If they do not answer, that counts as a yes after {time}.', { time })
}
