import { t } from '../i18n'
import { useState } from 'react'
import { checkMe, getAccount } from './account'
import { ApiError, call } from './api'
import CodeField from './CodeField'
import { OfflineNote } from './notes'
import { isSameEmail } from './returnAddress'
import { asUser, refreshAccount } from './session'
import { Button, ErrorText, Form, FormButtons, Page, TextField } from '../ui'
import { useIsOpen } from './useIsOpen'
import { useMailedCode } from './useMailedCode'

/** Asks for the new address, then for the code that was sent there. */
export default function ChangeAddress({
  onChanged,
  onCancel,
}: {
  onChanged: (email: string) => void
  onCancel: () => void
}) {
  const mail = useMailedCode('email')
  const isOpen = useIsOpen()
  const { sentTo, busy, problem } = mail
  const [email, setEmail] = useState(sentTo ?? '')

  const ask = () => {
    const address = email.trim()
    return mail.ask(address, () => call('post', '/me/email', { body: { email: address } }))
  }
  const confirm = () =>
    mail.confirm(async body => {
      try {
        checkMe(await asUser(call('post', '/me/email/confirm', { body })))
      } catch (error) {
        if (!(error instanceof ApiError && error.code === 'confirmation_over')) throw error
        // An earlier try may have worked, and only its answer was lost
        await refreshAccount().catch(() => {})
        const account = getAccount()
        if (account.kind === 'out' || !isSameEmail(account.email, sentTo!)) throw error
      }
      if (isOpen()) onChanged(sentTo!)
    })
  const cancel = () => {
    mail.forget()
    onCancel()
  }
  return (
    <Page title={t('Change email address')}>
      <OfflineNote checksFirst>{t('You cannot change the address without it.')}</OfflineNote>
      {sentTo ? (
        <Form onSubmit={confirm}>
          <CodeField email={sentTo} value={mail.code} onChange={mail.setCode} />
          {problem && <ErrorText>{problem}</ErrorText>}
          <FormButtons>
            <Button submit look="primary">
              {busy ? t('Checking…') : t('Change address')}
            </Button>
            <Button look="quiet" onClick={mail.forget}>
              {t('Send again or change the address')}
            </Button>
            <Button look="quiet" onClick={cancel}>
              {t('Cancel')}
            </Button>
          </FormButtons>
        </Form>
      ) : (
        <Form onSubmit={ask}>
          <p className="text-gray-700">
            {t(
              'We send a code to the new address. Nothing changes until you have entered it here.'
            )}
          </p>
          <TextField
            label={t('New email address')}
            type="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={setEmail}
          />
          {problem && <ErrorText>{problem}</ErrorText>}
          <FormButtons>
            <Button submit look="primary">
              {busy ? t('Sending…') : t('Send code')}
            </Button>
            <Button look="quiet" onClick={cancel}>
              {t('Cancel')}
            </Button>
          </FormButtons>
        </Form>
      )}
    </Page>
  )
}
