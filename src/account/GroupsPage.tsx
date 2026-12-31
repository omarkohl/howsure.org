import { ChevronRightIcon } from '@heroicons/react/20/solid'
import { useState } from 'react'
import { t } from '../i18n'
import { queryOfView } from '../pageView'
import Link from '../Link'
import { navigate } from '../navigation'
import { ApiError, call } from './api'
import GroupNameField from './GroupNameField'
import {
  checkedName,
  groupPath,
  inMembers,
  messageOnArrival,
  whatFor,
  type Arrival,
} from './groups'
import { ROW } from './looks'
import { CopyNote } from './notes'
import { Section } from './Section'
import { asUser } from './session'
import { peopleIn } from './table/people'
import { Faces } from '../ui/Face'
import { Button, ErrorText, Form, Page } from '../ui'
import { useIsOpen } from './useIsOpen'
import { useLoad } from './useLoad'
import { useRequest } from './useRequest'

/** The groups of the user, and a form for a new one. */
export default function GroupsPage() {
  const loaded = useLoad('/groups', undefined)
  const [message] = useState(messageOnArrival)
  const { data, error, retry } = loaded
  const [isAdding, setIsAdding] = useState(false)
  return (
    <Page title={t('My groups')} wide>
      <div role="status" className="text-sm text-gray-900">
        {message && <p className="mt-2">{message}</p>}
      </div>
      {data?.groups.length === 0 && <p className="mt-2 text-gray-700">{whatFor()}</p>}
      <CopyNote {...loaded}>{t('You cannot make a group without it.')}</CopyNote>
      {error ? (
        <div className="mt-6 space-y-3">
          <ErrorText>{error}</ErrorText>
          <Button onClick={retry}>{t('Try again')}</Button>
        </div>
      ) : !data ? (
        <p className="mt-6 text-gray-600">{t('Loading…')}</p>
      ) : data.groups.length === 0 ? (
        <p className="mt-6 text-gray-900">{t('You are in no group yet.')}</p>
      ) : (
        <ul aria-label={t('Groups')} className="-mx-3 mt-4 grid gap-x-8 gap-y-1 lg:grid-cols-2">
          {data.groups.map(({ id, name, members, admin, ...others }) => (
            <li key={id}>
              <Link to="groups" suffix={`/${id}`} className={`${ROW} py-3.5 hover:bg-gray-50`}>
                <Faces people={[null, ...peopleIn(others)]} />
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold text-gray-900">{name}</span>
                  <span className="block text-sm text-gray-700">
                    {inMembers(members)}
                    {admin && ` · ${t('You are an admin.')}`}
                  </span>
                </span>
                <ChevronRightIcon
                  aria-hidden="true"
                  className="size-5 shrink-0 self-center text-gray-500"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {data && data.groups.length > 0 && !isAdding && (
        <div className="mt-6">
          <Button onClick={() => setIsAdding(true)}>{t('New group')}</Button>
        </div>
      )}
      {(error || data?.groups.length === 0 || isAdding) && (
        <div className="max-w-2xl">
          <NewGroup onSilence={retry} hasFocus={isAdding} />
        </div>
      )}
    </Page>
  )
}

function NewGroup({ onSilence, hasFocus }: { onSilence: () => void; hasFocus: boolean }) {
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
      if (isOpen())
        navigate(groupPath(id) + queryOfView('members'), { arrived: 'created' } satisfies Arrival)
    })
  return (
    <Section title={t('New group')}>
      <p className="text-sm text-gray-700">
        {t(
          'Then you invite friends in the app, and others with a link. To join a group of somebody else, ask them for an invitation.'
        )}
      </p>
      <Form onSubmit={() => void create()}>
        <GroupNameField value={name} onChange={setName} autoFocus={hasFocus} />
        {error && <ErrorText>{error}</ErrorText>}
        <Button submit look="primary">
          {busy ? t('Saving…') : t('Create group')}
        </Button>
      </Form>
    </Section>
  )
}
