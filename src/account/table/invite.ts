import { t } from '../../i18n'
import { problemOfInvitation } from '../checks'
import { stranger, type Friend } from './people'

export interface Way {
  /** Without a name if there is only an address: see `AskName` */
  friend: Friend
  text: string
}

/** How to invite whoever is typed: by username, by mail, or with a link to send in a chat */
export function waysToInvite(typed: string): Way[] {
  if (typed.includes('@')) {
    const friend: Friend = { ...stranger('link', ''), key: `mail ${typed}`, email: typed }
    return [{ friend, text: t('Invite {name} by mail', { name: typed }) }]
  }
  const username = typed.toLowerCase()
  const isUsername = problemOfInvitation({ kind: 'username', text: username }) === null
  return [
    { friend: stranger('link', typed), text: t('Invite {name} with a link', { name: typed }) },
    ...(isUsername
      ? [
          {
            friend: { key: `@${username}`, name: username, username },
            text: t('Invite the user {name}', { name: username }),
          },
        ]
      : []),
  ]
}
