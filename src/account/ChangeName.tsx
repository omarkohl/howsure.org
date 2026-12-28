import { t } from '../i18n'
import { useState } from 'react'
import { checkMe } from './account'
import { call } from './api'
import { DisplayNameField, UsernameField } from './nameFields'
import { OfflineNote } from './notes'
import { asUser } from './session'
import { Button, ErrorText, Form, FormButtons, Page } from '../ui'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'

const KINDS = {
  username: { title: 'Change username' as const, Field: UsernameField },
  displayName: { title: 'Change name' as const, Field: DisplayNameField },
}

export default function ChangeName({
  kind,
  present,
  onChanged,
  onCancel,
}: {
  kind: keyof typeof KINDS
  present: string
  /** With the name as the server has it, empty if there is none */
  onChanged: (name: string) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(present)
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const { title, Field } = KINDS[kind]
  const save = () =>
    run(async () => {
      // Only spaces are no name either
      const me = await asUser(call('patch', '/me', { body: { [kind]: name.trim() } }))
      checkMe(me)
      if (isOpen()) onChanged(me[kind] ?? '')
    })
  return (
    <Page title={t(title)}>
      <OfflineNote checksFirst>{t('You cannot change the name without it.')}</OfflineNote>
      <Form onSubmit={save}>
        <Field value={name} onChange={setName} replaces={present} />
        {error && <ErrorText>{error}</ErrorText>}
        <FormButtons>
          <Button submit look="primary">
            {busy ? t('Saving…') : t('Save')}
          </Button>
          <Button look="quiet" onClick={onCancel}>
            {t('Cancel')}
          </Button>
        </FormButtons>
      </Form>
    </Page>
  )
}
