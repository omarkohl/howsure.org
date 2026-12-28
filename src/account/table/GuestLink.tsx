import { useState } from 'react'
import { t } from '../../i18n'
import { Button, ErrorText } from '../../ui'
import { call } from '../api'
import { formatTime } from '../claims'
import InviteLink from '../InviteLink'
import { asUser } from '../session'
import { useRequest } from '../useRequest'

/** For a guest who has an account by now, or wants one: the old wagers come along. */
export default function GuestLink({
  name,
  isShort = false,
}: {
  name: string
  /** Where it is clear what a guest is */
  isShort?: boolean
}) {
  const [link, setLink] = useState<{ token: string; expiresAt: number } | null>(null)
  const { busy, error, run } = useRequest()
  const make = () =>
    run(async () => setLink(await asUser(call('post', '/guests/link', { body: { name } }))))
  return (
    <div className="mt-3 space-y-2 text-sm text-gray-700">
      {!isShort && <p>{t('A guest has no account: you type in their numbers.')}</p>}
      {link ? (
        <>
          <p>
            {t(
              'Send this link to {name} only. Whoever opens it and logs in gets the place of {name} in all your wagers. It works once, until {day}.',
              { name, day: formatTime(link.expiresAt) }
            )}
          </p>
          <InviteLink label={name} token={link.token} to="guest" />
          <p>
            {t(
              'If friends of yours have wagers with {name} as a guest too, they can each send a link of their own, also if they use another name.',
              { name }
            )}
          </p>
        </>
      ) : (
        <Button look="quiet" onClick={() => void make()}>
          {busy ? t('One moment…') : t('Link {name} to an account', { name })}
        </Button>
      )}
      {error && <ErrorText>{error}</ErrorText>}
    </div>
  )
}
