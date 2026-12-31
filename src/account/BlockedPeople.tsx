import { t } from '../i18n'
import { useRef, useState } from 'react'
import { call } from './api'
import { fullName } from './claims'
import { invalid } from './invalid'
import { preload } from './preload'
import { Section } from './Section'
import { asUser } from './session'
import { Button, ErrorText, Form, TextField } from '../ui'
import { useLoad } from './useLoad'
import { useRequest } from './useRequest'

/** Whom the user has blocked. They do not hear of it. */
export default function BlockedPeople() {
  const { data, setData, error: loadError, retry } = useLoad('/blocks', undefined)
  const [typed, setTyped] = useState('')
  const [message, setMessage] = useState('')
  const { busy, error, run } = useRequest()
  const headingRef = useRef<HTMLHeadingElement>(null)

  const block = () =>
    run(async () => {
      setMessage('')
      const username = typed.trim().toLowerCase()
      if (!username) throw invalid(t('Say whom you want to block.'))
      setData(await asUser(call('put', '/blocks/{username}', { path: { username } })))
      setTyped('')
      setMessage(t('{username} is blocked.', { username }))
      void preload() // the invitations are gone
    })
  const unblock = (username: string) =>
    run(async () => {
      setMessage('')
      setData(await asUser(call('delete', '/blocks/{username}', { path: { username } })))
      setMessage(t('{username} is not blocked any more.', { username }))
      headingRef.current?.focus() // the button is gone
      void preload()
    })
  return (
    <Section title={t('Blocked people')} headingRef={headingRef}>
      <p className="text-sm text-gray-700">
        {t(
          'Their invitations do not appear on your start page, and you get no mails about them. They do not notice. Wagers that you have together go on as before, also with mails and notifications, and a link that they send you still works.'
        )}
      </p>
      <p role="status" className="text-sm wrap-anywhere text-gray-900">
        {message}
      </p>
      {loadError && (
        <>
          <ErrorText>{loadError}</ErrorText>
          <Button onClick={retry}>{t('Try again')}</Button>
        </>
      )}
      {data && data.people.length === 0 && (
        <p className="text-sm text-gray-700">{t('You have blocked nobody.')}</p>
      )}
      {data && data.people.length > 0 && (
        <ul aria-label={t('Blocked')} className="space-y-1 text-gray-900">
          {data.people.map(person => (
            <li key={person.username} className="flex flex-wrap items-center gap-x-4">
              <span className="min-w-0 wrap-anywhere">{fullName(person)}</span>
              <Button
                look="quiet"
                name={t('Unblock {username}', { username: person.username ?? '' })}
                onClick={() => void unblock(person.username!)}
              >
                {t('Unblock')}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Form onSubmit={() => void block()}>
        <TextField
          label={t('Username to block')}
          value={typed}
          onChange={setTyped}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
        {error && <ErrorText>{error}</ErrorText>}
        <Button submit>{busy ? t('Saving…') : t('Block')}</Button>
      </Form>
    </Section>
  )
}
