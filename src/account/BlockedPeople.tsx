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
      if (!username) throw invalid('Say whom you want to block.')
      setData(await asUser(call('put', '/blocks/{username}', { path: { username } })))
      setTyped('')
      setMessage(`${username} is blocked.`)
      void preload() // the invitations are gone
    })
  const unblock = (username: string) =>
    run(async () => {
      setMessage('')
      setData(await asUser(call('delete', '/blocks/{username}', { path: { username } })))
      setMessage(`${username} is not blocked any more.`)
      headingRef.current?.focus() // the button is gone
      void preload()
    })
  return (
    <Section title="Blocked people" headingRef={headingRef}>
      <p className="text-sm text-gray-700">
        Their invitations do not appear on your start page, and you get no mails about them. They do
        not notice. Wagers that you have together go on, and a link that they send you still works.
      </p>
      <p role="status" className="text-sm wrap-anywhere text-gray-900">
        {message}
      </p>
      {loadError && (
        <>
          <ErrorText>{loadError}</ErrorText>
          <Button onClick={retry}>Try again</Button>
        </>
      )}
      {data && data.people.length === 0 && (
        <p className="text-sm text-gray-700">You have blocked nobody.</p>
      )}
      {data && data.people.length > 0 && (
        <ul aria-label="Blocked" className="space-y-1 text-gray-900">
          {data.people.map(person => (
            <li key={person.username} className="flex flex-wrap items-center gap-x-4">
              <span className="min-w-0 wrap-anywhere">{fullName(person)}</span>
              <Button
                look="quiet"
                name={`Unblock ${person.username}`}
                onClick={() => void unblock(person.username!)}
              >
                Unblock
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Form onSubmit={() => void block()}>
        <TextField
          label="Username to block"
          value={typed}
          onChange={setTyped}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
        {error && <ErrorText>{error}</ErrorText>}
        <Button submit>{busy ? 'Saving…' : 'Block'}</Button>
      </Form>
    </Section>
  )
}
