import { useEffect } from 'react'
import { t } from '../i18n'
import Trans from '../i18n/Trans'
import Link from '../Link'
import { Button, ErrorText, Page } from '../ui'
import { call } from './api'
import { formatTime } from './claims'
import { queryOfInvitation } from './invitationLink'
import { noteSeen } from './notifications'
import { asUser } from './session'
import type { components } from './api-types'
import { useLoad } from './useLoad'

type Notification = components['schemas']['Notification']

const TEXTS = {
  invitation: '{name} invites you to a wager',
  group_invitation: '{name} invites you to a group',
  result: '{name} proposes a result',
  cancel: '{name} proposes to cancel the wager',
  change: '{name} proposes to change the text',
  share: '{name} proposes to change who sees the wager',
  link: '{name} proposes a public link to this wager',
} as const

/** What the user is told about and can still do something about, also what a mail has said. */
export default function NotificationsPage() {
  const { data, error, retry } = useLoad('/notifications', undefined)
  const latest = data?.notifications[0]?.id
  const hasNew = data?.notifications.some(n => n.isNew) ?? false
  useEffect(() => {
    if (latest === undefined || !hasNew) return
    noteSeen(latest)
    // Without a connection, they are new again the next time
    asUser(call('post', '/notifications/read', { body: { upTo: latest } })).catch(() => {})
  }, [latest, hasNew])
  return (
    <Page title={t('Notifications')}>
      <div className="mt-6 max-w-2xl space-y-3">
        {error ? (
          <>
            <ErrorText>{error}</ErrorText>
            <Button onClick={retry}>{t('Try again')}</Button>
          </>
        ) : !data ? (
          <p>{t('Loading…')}</p>
        ) : data.notifications.length === 0 ? (
          <p className="text-gray-700">{t('Nothing waits for you now.')}</p>
        ) : (
          <ul className="space-y-3">
            {data.notifications.map(n => (
              <OneNotification key={n.id} notification={n} />
            ))}
          </ul>
        )}
      </div>
    </Page>
  )
}

function OneNotification({ notification }: { notification: Notification }) {
  const { kind, isReminder, isNew, claim, group, invitation, createdAt } = notification
  const name = notification.name ?? t('Somebody with a deleted account')
  return (
    <li className="bg-glow space-y-1 rounded-2xl px-3 pt-2.5">
      <p className="wrap-anywhere text-gray-900">
        {isNew && (
          <span className="mr-2 rounded-full bg-blue-700 px-2 py-0.5 text-xs font-semibold text-white">
            {t('New')}
          </span>
        )}
        {kind === 'due' ? (
          t('Do you know the result?')
        ) : (
          <Trans text={TEXTS[kind]} name={<strong>{name}</strong>} />
        )}
      </p>
      {claim && <p className="wrap-anywhere text-gray-900">{claim.text}</p>}
      {group && <p className="wrap-anywhere text-gray-900">{group}</p>}
      {isReminder && (
        <p className="text-sm text-gray-700">{t('Reminder: your answer is missing')}</p>
      )}
      <p className="text-sm text-gray-700">{formatTime(createdAt)}</p>
      <div className="flex">
        {claim ? (
          <Link to="claims" suffix={`/${claim.id}`} className={ACTION}>
            {t('Open it')}
          </Link>
        ) : (
          invitation !== null && (
            <Link
              to={kind === 'group_invitation' ? 'groupJoin' : 'join'}
              suffix={queryOfInvitation(invitation)}
              className={ACTION}
            >
              {t('Look at the invitation')}
            </Link>
          )
        )}
      </div>
    </li>
  )
}

const ACTION = 'flex min-h-11 items-center text-sm font-medium text-blue-700 underline'
