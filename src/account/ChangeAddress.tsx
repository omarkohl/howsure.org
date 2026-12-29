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

/** Asks for the new address, then for the codes that were sent to the present one and there. */
export default function ChangeAddress({
  present,
  onChanged,
  onCancel,
}: {
  present: string
  onChanged: (email: string) => void
  onCancel: () => void
}) {
  const mail = useMailedCode('email')
  const isOpen = useIsOpen()
  const { sentTo, next, busy, problem } = mail
  const [email, setEmail] = useState(next ?? sentTo ?? '')

  const ask = () => {
    const address = email.trim()
    return mail.ask(present, () => call('post', '/me/email', { body: { email: address } }), {
      next: address,
    })
  }
  const askNew = (address: string) =>
    mail.confirm(async code => {
      const body = { email: address, ...code }
      const { confirmation } = await asUser(call('post', '/me/email/new', { body }))
      return { confirmation, email: address }
    })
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
        // The second field is a new one, and gets the focus
        <Form key={next ? 'present' : 'new'} onSubmit={next ? () => askNew(next) : confirm}>
          <p className="text-gray-700">
            {next
              ? t('First the code from your present address. Then we send one to the new address.')
              : t('Now the code from your new address.')}
          </p>
          <CodeField email={sentTo} value={mail.code} onChange={mail.setCode} />
          {problem && <ErrorText>{problem}</ErrorText>}
          <FormButtons>
            <Button submit look="primary">
              {busy ? t('Checking…') : next ? t('Next') : t('Change address')}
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
              'We send a code to your present address, then one to the new address. Nothing changes until you have entered both here.'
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
