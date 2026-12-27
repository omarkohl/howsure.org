import { useState } from 'react'
import Link from '../Link'
import { navigate } from '../navigation'
import { ApiError, call } from './api'
import GroupNameField from './GroupNameField'
import {
  checkedName,
  groupPath,
  inMembers,
  messageOnArrival,
  WHAT_FOR,
  type Arrival,
} from './groups'
import { CARD } from './looks'
import { CopyNote } from './notes'
import { Section } from './Section'
import { asUser } from './session'
import { Button, ErrorText, Form, Page } from '../ui'
import { useIsOpen } from './useIsOpen'
import { useLoad } from './useLoad'
import { useRequest } from './useRequest'

/** The groups of the user, and a form for a new one. */
export default function GroupsPage() {
  const loaded = useLoad('/groups', undefined)
  const [message] = useState(messageOnArrival)
  const { data, error, retry } = loaded
  return (
    <Page title="My groups">
      <div role="status" className="text-sm text-gray-900">
        {message && <p className="mt-2">{message}</p>}
      </div>
      <p className="mt-2 text-sm text-gray-700">{WHAT_FOR}</p>
      <CopyNote {...loaded}>You cannot make a group without it.</CopyNote>
      {error ? (
        <div className="mt-6 space-y-3">
          <ErrorText>{error}</ErrorText>
          <Button onClick={retry}>Try again</Button>
        </div>
      ) : !data ? (
        <p className="mt-6 text-gray-600">Loading…</p>
      ) : data.groups.length === 0 ? (
        <p className="mt-6 text-gray-900">You are in no group yet.</p>
      ) : (
        <ul aria-label="Groups" className="mt-6 space-y-2">
          {data.groups.map(({ id, name, members, admin }) => (
            <li key={id} className={`${CARD} wrap-anywhere`}>
              <Link to="groups" suffix={`/${id}`}>
                {name}
              </Link>
              <p className="text-sm text-gray-700">
                {inMembers(members)}
                {admin && '. You are an admin.'}
              </p>
            </li>
          ))}
        </ul>
      )}
      <NewGroup onSilence={retry} />
    </Page>
  )
}

function NewGroup({ onSilence }: { onSilence: () => void }) {
  const [name, setName] = useState('')
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const create = () =>
    run(async () => {
      const request = call('post', '/groups', { body: { name: checkedName(name) } })
      const { id } = await asUser(request).catch((error: unknown) => {
        // Perhaps the group is there, and only the answer was lost
        if (error instanceof ApiError && error.code === 'offline') onSilence()
        throw error
      })
      if (isOpen()) navigate(`${groupPath(id)}#members`, { arrived: 'created' } satisfies Arrival)
    })
  return (
    <Section title="New group">
      <p className="text-sm text-gray-700">
        Others get in with a link that you send them. To join one of their groups, ask them for it.
      </p>
      <Form onSubmit={() => void create()}>
        <GroupNameField value={name} onChange={setName} />
        {error && <ErrorText>{error}</ErrorText>}
        <Button submit look="primary">
          {busy ? 'Saving…' : 'Create group'}
        </Button>
      </Form>
    </Section>
  )
}
