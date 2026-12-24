import { useState } from 'react'
import { checkMe } from './account'
import { call } from './api'
import { OfflineNote } from './notes'
import { asUser } from './session'
import { Button, ErrorText, Form, FormButtons, Page } from './ui'
import { useRequest } from './useRequest'
import UsernameField from './UsernameField'

export default function ChangeUsername({
  present,
  onChanged,
  onCancel,
}: {
  present: string
  onChanged: (username: string) => void
  onCancel: () => void
}) {
  const [username, setUsername] = useState(present)
  const { busy, error, run } = useRequest()
  const save = () =>
    run(async () => {
      checkMe(await asUser(call('patch', '/me', { body: { username } })))
      onChanged(username)
    })
  return (
    <Page title="Change username">
      <OfflineNote checksFirst>You cannot change the name without it.</OfflineNote>
      <Form onSubmit={save}>
        <UsernameField value={username} onChange={setUsername} />
        {error && <ErrorText>{error}</ErrorText>}
        <FormButtons>
          <Button submit look="primary">
            {busy ? 'Saving…' : 'Save'}
          </Button>
          <Button look="quiet" onClick={onCancel}>
            Cancel
          </Button>
        </FormButtons>
      </Form>
    </Page>
  )
}
