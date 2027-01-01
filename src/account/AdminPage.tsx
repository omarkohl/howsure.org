import { useState } from 'react'
import { locale, t } from '../i18n'
import type { Text } from '../i18n'
import { Button, ErrorText, Form, FormButtons, Page, TextField } from '../ui'
import { useAccount } from './account'
import { call, type ResultOf } from './api'
import CodeField from './CodeField'
import { CopyNote } from './notes'
import { Section } from './Section'
import { asUser } from './session'
import { useLoad } from './useLoad'
import { useMailedCode } from './useMailedCode'
import { useRequest } from './useRequest'

/** For who runs the site: totals, and help for those who cannot help themselves. */
export default function AdminPage() {
  const loaded = useLoad('/admin/statistics', undefined)
  const { data, error, code, retry } = loaded
  const [message, setMessage] = useState('')
  return (
    <Page title={t('Site admin')}>
      <div role="status" className="text-sm wrap-anywhere text-gray-900">
        {message && <p className="mt-2">{message}</p>}
      </div>
      <CopyNote {...loaded}>{t('You cannot change something here without it.')}</CopyNote>
      {error ? (
        <div className="mt-6 space-y-3">
          <ErrorText>{error}</ErrorText>
          {code !== 'not_allowed' && <Button onClick={retry}>{t('Try again')}</Button>}
        </div>
      ) : !data ? (
        <p className="mt-6 text-gray-600">{t('Loading…')}</p>
      ) : (
        <Statistics {...data} />
      )}
      {code !== 'not_allowed' && (
        <>
          <ChangeForUser onStart={() => setMessage('')} onDone={setMessage} />
          <AppointInGroup onStart={() => setMessage('')} onDone={setMessage} />
        </>
      )}
    </Page>
  )
}

const COLUMNS = [
  ['accounts', 'New accounts'],
  ['wagers', 'Wagers'],
  ['predictions', 'Predictions'],
] as const satisfies [string, Text][]

function Statistics({
  active,
  total,
  accepted,
  returning,
  months,
}: ResultOf<'/admin/statistics', 'get'>) {
  const month = new Intl.DateTimeFormat(locale(), {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  const rows = [
    ...months.map(m => ({ ...m, name: month.format(new Date(`${m.month}-01T00:00:00Z`)) })),
    { ...total, month: 'total', name: t('In total') },
  ]
  return (
    <Section title={t('How much the site is used')}>
      <p className="text-gray-700">
        {t(
          '{active} of {accounts} accounts were here in the last 30 days and are still logged in.',
          {
            active,
            accounts: total.accounts,
          }
        )}
      </p>
      <ul className="text-gray-700">
        <li>{t('Accepted invitations to wagers: {count}', { count: accepted })}</li>
        <li>{t('Accounts in two or more wagers: {count}', { count: returning })}</li>
      </ul>
      <table className="w-full max-w-lg text-sm text-gray-900">
        <caption className="sr-only">{t('What was made in each month')}</caption>
        <thead>
          <tr className="border-b border-gray-300 text-gray-600">
            <th scope="col" className="py-1 text-left font-normal">
              {t('Month')}
            </th>
            {COLUMNS.map(([key, name]) => (
              <th key={key} scope="col" className="py-1 text-right font-normal">
                {t(name)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map(row => (
            <tr
              key={row.month}
              className={row.month === 'total' ? 'font-semibold' : 'border-b border-gray-200'}
            >
              <th
                scope="row"
                className={`py-1 text-left ${row.month === 'total' ? '' : 'font-normal'}`}
              >
                {row.name}
              </th>
              {COLUMNS.map(([key]) => (
                <td key={key} className="py-1 text-right">
                  {row[key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-gray-600">
        {t('What was deleted does not count any more, also not in earlier months.')}
      </p>
    </Section>
  )
}

interface Told {
  onStart: () => void
  onDone: (message: string) => void
}

/** Asks whose address it is, then for a code that goes to the admin. */
function ChangeForUser({ onStart, onDone }: Told) {
  const account = useAccount()
  const mail = useMailedCode('admin')
  const { sentTo, busy, problem } = mail
  const [username, setUsername] = useState(mail.username ?? '')
  const [email, setEmail] = useState(mail.next ?? '')
  const own = account.kind === 'out' ? undefined : account.email

  const ask = () => {
    onStart()
    const body = { username: username.trim(), email: email.trim() }
    return mail.ask(own!, () => call('post', '/admin/address', { body }), {
      next: body.email,
      username: body.username,
    })
  }
  const confirm = () =>
    mail.confirm(async code => {
      const body = { username: mail.username!, email: mail.next!, ...code }
      const changed = await asUser(call('post', '/admin/address/confirm', { body }))
      mail.forget()
      setUsername('')
      setEmail('')
      const done = t('{username} logs in with {email} now, and is logged out on all devices.', {
        username: changed.username,
        email: changed.email,
      })
      onDone(
        changed.told ? done : `${done} ${t('The notice to the old address has not gone out yet.')}`
      )
    })
  return (
    <Section title={t('Somebody has lost their mailbox')}>
      {sentTo ? (
        <Form onSubmit={confirm}>
          <p className="wrap-anywhere text-gray-700">
            {t('{username} gets the address {email}.', {
              username: mail.username!,
              email: mail.next!,
            })}
          </p>
          <CodeField email={sentTo} value={mail.code} onChange={mail.setCode} />
          {problem && <ErrorText>{problem}</ErrorText>}
          <FormButtons>
            <Button submit look="primary">
              {busy ? t('Checking…') : t('Change address')}
            </Button>
            <Button look="quiet" onClick={mail.forget}>
              {t('Cancel')}
            </Button>
          </FormButtons>
        </Form>
      ) : (
        <Form onSubmit={ask}>
          <p className="text-gray-700">
            {t(
              'Whoever has the new address gets the whole account, with all private predictions. First make sure who is asking, and that the address is right: let them write to you from it, and call them.'
            )}
          </p>
          <TextField
            label={t('Username')}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={setUsername}
          />
          <TextField
            label={t('New email address')}
            type="email"
            autoComplete="off"
            value={email}
            onChange={setEmail}
          />
          <p className="text-sm text-gray-600">
            {t(
              'We send a code to your own address. After the change, the old address gets a notice, if it still works.'
            )}
          </p>
          {problem && <ErrorText>{problem}</ErrorText>}
          <Button submit disabled={!own}>
            {busy ? t('Sending…') : t('Send me a code')}
          </Button>
        </Form>
      )}
    </Section>
  )
}

/** The id of a group, also from the address of its page */
const idOfGroup = (typed: string) =>
  typed
    .trim()
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '')
    .split('/')
    .pop()!

function AppointInGroup({ onStart, onDone }: Told) {
  const [group, setGroup] = useState('')
  const [username, setUsername] = useState('')
  const { busy, error, run } = useRequest()
  const appoint = () => {
    onStart()
    return run(async () => {
      const body = { group: idOfGroup(group), username: username.trim() }
      await asUser(call('post', '/admin/group-admins', { body }))
      setGroup('')
      setUsername('')
      onDone(t('{username} is an admin of this group now.', { username: body.username }))
    })
  }
  return (
    <Section title={t('The admins of a group do not answer')}>
      <Form onSubmit={() => void appoint()}>
        <p className="text-gray-700">
          {t('Make another member an admin. Ask them for the address of the page of the group.')}
        </p>
        <TextField
          label={t('Address of the group')}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={group}
          onChange={setGroup}
        />
        <TextField
          label={t('Username of the member')}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={username}
          onChange={setUsername}
        />
        {error && <ErrorText>{error}</ErrorText>}
        <Button submit>{busy ? t('Saving…') : t('Make admin')}</Button>
      </Form>
    </Section>
  )
}
