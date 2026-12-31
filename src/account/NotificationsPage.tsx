import { useState } from 'react'
import { t } from '../i18n'
import Trans from '../i18n/Trans'
import Link from '../Link'
import { Button, ErrorText, Page } from '../ui'
import { formatTime } from './claims'
import { queryOfInvitation } from './invitationLink'
import { markRead } from './notifications'
import type { components } from './api-types'
import { useLoad } from './useLoad'
import { useRequest } from './useRequest'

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

/**
 * The unread notifications about which the user can still do something, also what a mail has said. They stay
 * unread until the user opens or marks them.
 */
export default function NotificationsPage() {
  const { data, error, retry, setData } = useLoad('/notifications', undefined)
  const { busy, error: markError, run } = useRequest()
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set())
  const [showsRead, setShowsRead] = useState(false)
  /** How often the user has marked some: the list of the read ones is then out of date */
  const [marks, setMarks] = useState(0)
  const list = data?.notifications ?? []
  const chosen = list.flatMap(n => (selected.has(n.id) ? n.id : []))
  const all = list.length > 0 && chosen.length === list.length

  const select = (id: number, isSelected: boolean) => {
    const next = new Set(selected)
    if (isSelected) next.add(id)
    else next.delete(id)
    setSelected(next)
  }
  const markChosen = () =>
    run(async () => {
      await markRead(chosen)
      setData({ notifications: list.filter(n => !selected.has(n.id)) })
      setSelected(new Set())
      setMarks(marks + 1)
    })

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
        ) : list.length === 0 ? (
          <p className="text-gray-700">{t('No unread notifications.')}</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 px-3">
              <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-gray-900">
                <input
                  type="checkbox"
                  checked={all}
                  onChange={() => setSelected(new Set(all ? [] : list.map(n => n.id)))}
                  className={CHECKBOX}
                />
                {t('Select all')}
              </label>
              <Button onClick={markChosen} disabled={busy || chosen.length === 0}>
                {t('Mark as read')}
              </Button>
            </div>
            {markError && <ErrorText>{markError}</ErrorText>}
            <ul className="space-y-3">
              {list.map(n => (
                <OneNotification
                  key={n.id}
                  notification={n}
                  isSelected={selected.has(n.id)}
                  onSelect={isSelected => select(n.id, isSelected)}
                />
              ))}
            </ul>
          </>
        )}
        <button
          type="button"
          aria-expanded={showsRead}
          onClick={() => setShowsRead(!showsRead)}
          className="min-h-11 text-sm font-medium text-blue-700 underline"
        >
          {showsRead ? t('Hide read notifications') : t('Show read notifications')}
        </button>
        {showsRead && <ReadOnes key={marks} />}
      </div>
    </Page>
  )
}

function ReadOnes() {
  const { data, error, retry } = useLoad('/notifications/read', undefined)
  if (error) {
    return (
      <>
        <ErrorText>{error}</ErrorText>
        <Button onClick={retry}>{t('Try again')}</Button>
      </>
    )
  }
  if (!data) return <p>{t('Loading…')}</p>
  return (
    <section className="space-y-3">
      <h2 className="font-semibold text-gray-900">{t('Read notifications')}</h2>
      <p className="text-sm text-gray-700">
        {data.notifications.length === 0
          ? t('No read notifications.')
          : t('They are deleted 30 days after you have read them.')}
      </p>
      <ul className="space-y-3">
        {data.notifications.map(n => (
          <OneNotification key={n.id} notification={n} />
        ))}
      </ul>
    </section>
  )
}

/** With `onSelect`, it is unread: whoever opens it has read it. */
function OneNotification({
  notification,
  isSelected = false,
  onSelect,
}: {
  notification: Notification
  isSelected?: boolean
  onSelect?: (isSelected: boolean) => void
}) {
  const { id, kind, isReminder, claim, group, invitation, createdAt } = notification
  const name = notification.name ?? t('Somebody with a deleted account')
  const title = claim?.text ?? group ?? name
  // If this fails, it is still unread the next time
  const opened = () => {
    if (onSelect) markRead([id]).catch(() => {})
  }
  return (
    <li className="bg-glow relative flex gap-3 rounded-2xl px-3 pt-2.5">
      {onSelect && (
        <input
          type="checkbox"
          aria-label={t('Select: {title}', { title })}
          checked={isSelected}
          onChange={event => onSelect(event.target.checked)}
          className={`${CHECKBOX} relative z-10 mt-0.5 shrink-0`}
        />
      )}
      <div className="min-w-0 flex-1 space-y-1">
        <p className="wrap-anywhere text-gray-900">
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
        {/* The link covers the whole card */}
        <div className="flex" onClick={opened}>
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
      </div>
    </li>
  )
}

const CHECKBOX = 'size-5 rounded border-gray-300 text-blue-700'
const ACTION =
  'flex min-h-11 items-center text-sm font-medium text-blue-700 underline after:absolute after:inset-0'
