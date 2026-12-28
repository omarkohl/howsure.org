import { useEffect, useEffectEvent, useState } from 'react'
import { t } from '../../i18n'
import { Button, ErrorText } from '../../ui'
import { formatTime } from '../claims'
import InviteLink from '../InviteLink'
import { guestLink } from '../linkMails'
import { useRequest } from '../useRequest'

/** For a guest who has an account by now, or wants one: the old wagers come along. */
export default function GuestLink({
  name,
  isShort = false,
  isNew = false,
}: {
  name: string
  /** Where it is clear what a guest is */
  isShort?: boolean
  /** The guest was added a moment ago: the link is there at once. It is the same each time. */
  isNew?: boolean
}) {
  const [link, setLink] = useState<{ token: string; expiresAt: number } | null>(null)
  const [isFresh, setIsFresh] = useState(false)
  const { busy, error, run } = useRequest()
  const make = (fresh = false) =>
    run(async () => {
      setLink(await guestLink(name, fresh))
      setIsFresh(fresh)
    })
  const start = useEffectEvent(() => void make())
  useEffect(() => {
    if (isNew) start()
  }, [isNew])
  return (
    <div className="mt-3 space-y-2 text-sm text-gray-700">
      {!isShort && !isNew && <p>{t('A guest has no account: you type in their numbers.')}</p>}
      {link ? (
        <>
          <InviteLink key={link.token} label={name} token={link.token} to="guest" />
          {!isNew && (
            <p>
              {t(
                'Send this link to {name} only. Whoever opens it and logs in gets the place of {name} in all your wagers. It works once, until {day}.',
                { name, day: formatTime(link.expiresAt) }
              )}
            </p>
          )}
          {!isNew && (
            <p>
              {t(
                'If friends of yours have wagers with {name} as a guest too, they can each send a link of their own, also if they use another name.',
                { name }
              )}
            </p>
          )}
          {isFresh ? (
            <p role="status">{t('This is a new link. The old one does not work any more.')}</p>
          ) : (
            !isNew && (
              <Button look="quiet" onClick={() => void make(true)}>
                {t('Did somebody else get the link? Make a new one')}
              </Button>
            )
          )}
        </>
      ) : (
        (!isNew || error) && (
          <Button look="quiet" onClick={() => void make()}>
            {busy ? t('One moment…') : t('Link {name} to an account', { name })}
          </Button>
        )
      )}
      {error && <ErrorText>{error}</ErrorText>}
    </div>
  )
}
