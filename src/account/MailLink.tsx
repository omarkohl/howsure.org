import { useState } from 'react'
import { t } from '../i18n'
import { Button, ErrorText, TextField } from '../ui'
import { mailLink } from './linkMails'
import { useRequest } from './useRequest'

/** The server sends the link, so that nobody has to copy it. The mail says who sends it, and nothing of the wager. */
export default function MailLink({ label, token }: { label: string; token: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [sentTo, setSentTo] = useState('')
  const { busy, error, run } = useRequest()
  const send = () =>
    run(async () => {
      setSentTo('')
      await mailLink(token, email.trim())
      setSentTo(email.trim())
      setEmail('')
      setIsOpen(false)
    })
  return (
    <>
      {isOpen ? (
        <form
          noValidate
          className="flex flex-wrap items-end gap-2"
          onSubmit={event => {
            event.preventDefault()
            void send()
          }}
        >
          <TextField
            label={t('Email address of {name}', { name: label })}
            type="email"
            autoFocus
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={setEmail}
          />
          <Button submit>{busy ? t('Sending…') : t('Send')}</Button>
        </form>
      ) : (
        <Button
          look="quiet"
          name={t('Send by email to {name}', { name: label })}
          onClick={() => setIsOpen(true)}
        >
          {t('Send by email')}
        </Button>
      )}
      <p role="status" className="wrap-anywhere">
        {sentTo && t('It is on its way to {email}.', { email: sentTo })}
      </p>
      {error && <ErrorText>{error}</ErrorText>}
    </>
  )
}
