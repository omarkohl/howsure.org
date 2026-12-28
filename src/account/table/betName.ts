import { listOf, t } from '../../i18n'
import { isGuest, type Friend } from './people'

/** Guests are here. Everybody else answers on their own device. */
export function betName(people: Friend[]): string {
  const invited = people.filter(p => !isGuest(p))
  return invited.length === 0
    ? t('Wager with {names}', { names: listOf(people.map(p => p.name)) })
    : t('Invite {names}', { names: listOf(invited.map(p => p.name)) })
}
