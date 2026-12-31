import { t } from '../i18n'
import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { call } from './api'
import { fullName } from './claims'
import { preload } from './preload'
import { asUser } from './session'
import { Button, ErrorText } from '../ui'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'

/** Blocks somebody who has invited the user. */
export default function BlockButton({
  person,
  onBlocked,
}: {
  person: { name: string | null; username: string }
  onBlocked: () => void
}) {
  const [isAsked, setIsAsked] = useState(false)
  const { error, run } = useRequest()
  const isOpen = useIsOpen()
  const { username } = person
  const block = () =>
    run(async () => {
      await asUser(call('put', '/blocks/{username}', { path: { username } }))
      void preload() // the invitations are gone
      if (isOpen()) onBlocked()
    })
  return (
    <>
      <Button look="quiet" onClick={() => setIsAsked(true)}>
        {t('Block {name}', { name: username })}
      </Button>
      {error && <ErrorText>{error}</ErrorText>}
      <ConfirmDialog
        isOpen={isAsked}
        onClose={() => setIsAsked(false)}
        onConfirm={() => void block()}
        title={t('Block {name}?', { name: fullName(person) })}
        message={t(
          'All their open invitations go from your start page, and you get no mails about new ones. They do not notice. Wagers that you have together go on as before, also with mails and notifications, and a link that they send you still works. You can undo this on your account page.'
        )}
        confirmLabel={t('Block')}
      />
    </>
  )
}
