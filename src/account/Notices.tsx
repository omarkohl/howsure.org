import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n'
import { queryOfView } from '../pageView'
import Trans from '../i18n/Trans'
import Link from '../Link'
import { Button, ErrorText } from '../ui'
import { call } from './api'
import { inviteAgain } from './bets'
import { asUser } from './session'
import { personOf, type Tasks } from './startLists'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'

type Notice = Tasks['notices'][number]

const TEXTS = {
  declined: '{name} does not take part in “{claim}”.',
  expired: '{name} has not answered in time: “{claim}”.',
  not_mine: 'Whoever has opened the link for {name} says that these wagers are not theirs.',
} as const

/** What has become of invitations, until the user closes it: the wager itself does not tell any more. */
export default function Notices({
  notices,
  onClosed,
}: {
  notices: Notice[]
  onClosed: (notice: number) => void
}) {
  const ref = useRef<HTMLUListElement>(null)
  const [hasClosed, setHasClosed] = useState(false)
  useEffect(() => {
    if (hasClosed) ref.current?.focus() // the button is gone
  }, [hasClosed, notices.length])
  if (notices.length === 0) return null
  return (
    <ul
      ref={ref}
      tabIndex={-1}
      aria-label={t('News of your invitations')}
      className="max-w-2xl space-y-3 focus:outline-none"
    >
      {notices.map(notice => (
        <li key={notice.id} className="bg-glow space-y-1 rounded-2xl px-3 pt-2.5">
          <OneNotice
            notice={notice}
            onClosed={() => {
              setHasClosed(true)
              onClosed(notice.id)
            }}
          />
        </li>
      ))}
    </ul>
  )
}

function OneNotice({ notice, onClosed }: { notice: Notice; onClosed: () => void }) {
  const { id, kind, name, claim } = notice
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const close = () =>
    run(async () => {
      await asUser(call('delete', '/notices/{id}', { path: { id } }))
      if (isOpen()) onClosed()
    })
  return (
    <>
      <p className="wrap-anywhere text-gray-900">
        <Trans text={TEXTS[kind]} name={<strong>{name}</strong>} claim={claim?.text} />
      </p>
      {kind === 'not_mine' && (
        <p className="text-sm text-gray-700">
          {t(
            'The link does not work any more. Check to whom you have sent it. For a new one, tap {name} at the table.',
            { name }
          )}
        </p>
      )}
      {claim && !claim.isWager && (
        <p className="text-sm text-gray-700">{t('It is a prediction of yours again.')}</p>
      )}
      {error && <ErrorText>{error}</ErrorText>}
      <div className="flex flex-wrap items-center gap-x-6">
        {claim && (
          <Link
            to="claims"
            suffix={`/${claim.id}${claim.isWager ? '' : queryOfView('bet')}`}
            state={() => {
              if (!claim.isWager) inviteAgain(claim.id, [personOf(notice)])
            }}
            className="flex min-h-11 items-center text-sm font-medium text-blue-700 underline"
          >
            {claim.isWager ? t('Look at the wager') : t('Invite {name} again', { name })}
          </Link>
        )}
        <Button look="quiet" disabled={busy} onClick={() => void close()}>
          {t('Close')}
        </Button>
      </div>
    </>
  )
}
