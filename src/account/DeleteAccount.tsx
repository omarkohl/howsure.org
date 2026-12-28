import { t } from '../i18n'
import { useEffect, useRef, useState } from 'react'
import { redirect } from '../navigation'
import { pathFor } from '../routes'
import { forgetDeletedAccount } from './account'
import { ApiError, call } from './api'
import CodeField from './CodeField'
import ExportButton from './ExportButton'
import { OfflineNote } from './notes'
import { asUser } from './session'
import { Button, ErrorText, Form, FormButtons, Page } from '../ui'
import Unsaved from './Unsaved'
import { useMailedCode } from './useMailedCode'

/** Says what goes, offers a copy, then asks for the code from a mail. */
export default function DeleteAccount({
  email,
  onCancel,
}: {
  email: string
  onCancel: () => void
}) {
  const mail = useMailedCode('deletion')
  const { sentTo, busy, problem } = mail
  /** A try got no answer: the account may be deleted already */
  const [isInDoubt, setIsInDoubt] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    // The button that led here is gone
    if (!sentTo && document.activeElement === document.body) headingRef.current?.focus()
  }, [sentTo])

  const ask = () => mail.ask(email, () => call('post', '/me/deletion'))
  const confirm = () =>
    mail.confirm(async body => {
      try {
        await asUser(call('post', '/me/deletion/confirm', { body }))
      } catch (error) {
        if (!(error instanceof ApiError)) throw error
        if (error.code === 'offline') setIsInDoubt(true)
        // Without the account there is no session
        if (!(isInDoubt && error.code === 'not_logged_in')) throw error
      }
      forgetDeletedAccount()
      redirect(pathFor('landing', import.meta.env.BASE_URL))
    })
  const cancel = () => {
    mail.forget()
    onCancel()
  }
  return (
    <Page title={t('Delete account')} headingRef={headingRef}>
      <OfflineNote checksFirst>{t('You cannot delete the account without it.')}</OfflineNote>
      <div className="mt-2 space-y-3 text-gray-700">
        <p>
          {t(
            'This deletes your username, your email address, and all your predictions and wagers, also those with guests. It happens at once, and nobody can bring them back. A wager that others with an account take part in stays for them, without your name and notes. Your numbers stay in it if it has started. Backups of this site can hold them for some time longer. So can your other devices, until you log out there.'
          )}
        </p>
        <p>
          {t(
            'Your groups go on without you. If you are the only admin of one, whoever has been in it for the longest time becomes admin. A group with nobody else is deleted.'
          )}
        </p>
        <p>
          {t(
            'You can make a new account with the same address. But nobody can take your username again, not even you, so that nobody is mistaken for you.'
          )}
        </p>
        <Unsaved>{t('This goes too.')}</Unsaved>
        <p>{t('Do you want to keep a copy? Download it first.')}</p>
        <ExportButton />
      </div>
      <Form onSubmit={sentTo ? confirm : ask}>
        {sentTo ? (
          <CodeField email={sentTo} value={mail.code} onChange={mail.setCode} />
        ) : (
          <p className="text-gray-700">
            {t('To go on, you need a code that we send to your address.')}
          </p>
        )}
        {problem && <ErrorText>{problem}</ErrorText>}
        <FormButtons>
          {sentTo ? (
            <>
              <Button submit look="danger">
                {busy ? t('Deleting…') : t('Delete my account')}
              </Button>
              <Button look="quiet" onClick={mail.forget}>
                {t('Send again')}
              </Button>
            </>
          ) : (
            <Button submit look="primary">
              {busy ? t('Sending…') : t('Send me a code')}
            </Button>
          )}
          <Button look="quiet" onClick={cancel}>
            {t('Cancel')}
          </Button>
        </FormButtons>
      </Form>
    </Page>
  )
}
