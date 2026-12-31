import { t, type Text } from '../i18n'
import { useEffect, useRef, useState } from 'react'
import Link from '../Link'
import BlockedPeople from './BlockedPeople'
import { checkMe, hasAccount, useAccount } from './account'
import { call } from './api'
import ChangeAddress from './ChangeAddress'
import ChangeName from './ChangeName'
import UsageSection from './UsageSection'
import DeleteAccount from './DeleteAccount'
import ExportButton from './ExportButton'
import OwnPicture from './OwnPicture'
import PushSetting from './PushSetting'
import LogOut from './LogOut'
import { OfflineNote } from './notes'
import { asUser, refreshAccount } from './session'
import { Button, ErrorText, Page } from '../ui'
import Unsaved from './Unsaved'
import { Section } from './Section'
import { useView } from './useView'
import { useRequest } from './useRequest'
import Waiting from './Waiting'

const VIEWS = ['overview', 'name', 'username', 'email', 'delete'] as const

/** Also for somebody who has no username yet. */
export default function AccountPage() {
  const account = useAccount()
  const email = account.kind === 'out' ? undefined : account.email
  /** The server has said whose account it is, or cannot be reached */
  const [isChecked, setIsChecked] = useState(false)
  const { view, open, close } = useView(
    VIEWS,
    asked =>
      ((asked !== 'delete' && asked !== 'email') || !!email || !isChecked) &&
      ((asked !== 'name' && asked !== 'username') || hasAccount(account))
  )
  const [message, setMessage] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    refreshAccount()
      .catch(() => {}) // the note says it
      .finally(() => setIsChecked(true))
  }, [])

  // Back from a form, whose buttons are gone
  const lastView = useRef(view)
  useEffect(() => {
    if (view === 'overview' && lastView.current !== view) headingRef.current?.focus()
    lastView.current = view
  }, [view])

  const openForm = (form: Exclude<(typeof VIEWS)[number], 'overview'>) => {
    setMessage('')
    open(form)
  }
  if (view === 'name' && hasAccount(account)) {
    return (
      <ChangeName
        kind="displayName"
        present={account.displayName ?? ''}
        onChanged={name => {
          setMessage(
            name
              ? t('Your name is {name} now.', { name })
              : t('You have no name now, only your username.')
          )
          close()
        }}
        onCancel={close}
      />
    )
  }
  if (view === 'username' && hasAccount(account)) {
    return (
      <ChangeName
        kind="username"
        present={account.username}
        onChanged={username => {
          setMessage(t('Your username is {username} now.', { username }))
          close()
        }}
        onCancel={close}
      />
    )
  }
  if (view === 'email') {
    if (!email) {
      return (
        <Page title={t('Change email address')}>
          <OfflineNote>{t('You cannot change the address without it.')}</OfflineNote>
          <p className="mt-4 text-gray-600">{t('Loading…')}</p>
        </Page>
      )
    }
    return (
      <ChangeAddress
        present={email}
        onChanged={address => {
          setMessage(
            t(
              'Your address is changed. From now on, the mails to log in go to {address}. Your other devices are logged out.',
              { address }
            )
          )
          close()
        }}
        onCancel={close}
      />
    )
  }
  if (view === 'delete') {
    if (email) return <DeleteAccount email={email} onCancel={close} />
    return (
      <Page title={t('Delete account')}>
        <OfflineNote>{t('You cannot delete the account without it.')}</OfflineNote>
        <p className="mt-4 text-gray-600">{t('Loading…')}</p>
      </Page>
    )
  }
  return (
    <Page title={t('Account')} headingRef={headingRef}>
      <div role="status" className="text-sm wrap-anywhere text-gray-900">
        {message && <p className="mt-2">{message}</p>}
      </div>
      <OfflineNote>{t('You cannot change something here, or log out, without it.')}</OfflineNote>
      {hasAccount(account) && <OwnPicture username={account.username} />}
      <dl className="mt-4 space-y-3">
        {hasAccount(account) && (
          <div>
            <dt className="text-sm text-gray-600">{t('Name, shown instead of your username')}</dt>
            <dd className="flex flex-wrap items-center gap-x-4 text-gray-900">
              <span className="wrap-anywhere">{account.displayName ?? t('None yet')}</span>
              {account.displayName ? (
                <Button look="quiet" name={t('Change name')} onClick={() => openForm('name')}>
                  {t('Change')}
                </Button>
              ) : (
                <Button look="quiet" name={t('Add name')} onClick={() => openForm('name')}>
                  {t('Add')}
                </Button>
              )}
            </dd>
          </div>
        )}
        <div>
          <dt className="text-sm text-gray-600">{t('Username, nobody else has the same one')}</dt>
          <dd className="flex flex-wrap items-center gap-x-4 text-gray-900">
            {hasAccount(account) ? (
              <>
                <span className="break-all">{account.username}</span>
                <Button
                  look="quiet"
                  name={t('Change username')}
                  onClick={() => openForm('username')}
                >
                  {t('Change')}
                </Button>
              </>
            ) : (
              <>
                <span>{t('None yet.')}</span> <Link to="login">{t('Choose one')}</Link>
              </>
            )}
          </dd>
        </div>
        {email && (
          <div>
            <dt className="text-sm text-gray-600">{t('Email address, only you see it')}</dt>
            <dd className="flex flex-wrap items-center gap-x-4 text-gray-900">
              <span className="break-all">{email}</span>
              <Button
                look="quiet"
                name={t('Change email address')}
                onClick={() => openForm('email')}
              >
                {t('Change')}
              </Button>
            </dd>
          </div>
        )}
      </dl>
      {account.kind === 'in' && account.remindResult !== undefined && (
        <Section title={t('Mails')}>
          <MailSetting kind="remindResult" isOn={account.remindResult} onMessage={setMessage} />
          <MailSetting
            kind="mailInvitation"
            isOn={account.mailInvitation!}
            onMessage={setMessage}
          />
          <MailSetting kind="mailResult" isOn={account.mailResult!} onMessage={setMessage} />
        </Section>
      )}
      {account.kind === 'in' && <PushSetting onMessage={setMessage} />}
      <UsageSection />
      {account.kind === 'in' && <BlockedPeople />}
      <Section title={t('Log out')}>
        <Waiting>{t('Logging out deletes this.')}</Waiting>
        <Unsaved>{t('Logging out deletes this.')}</Unsaved>
        <LogOut />
      </Section>
      <Section title={t('Your data')}>
        <p className="text-sm text-gray-700">
          {t('One file with everything that this site has stored about you.')}
        </p>
        <ExportButton />
        {email && <Button onClick={() => openForm('delete')}>{t('Delete account')}</Button>}
      </Section>
    </Page>
  )
}

const MAILS: Record<
  'remindResult' | 'mailInvitation' | 'mailResult',
  { label: Text; on: Text; off: Text }
> = {
  remindResult: {
    label:
      'Send me a mail when the day has come on which I expect a result, one for each prediction or wager',
    on: 'You get a mail when a result is expected.',
    off: 'You get no mails about expected results any more.',
  },
  mailInvitation: {
    label: 'Send me a mail when somebody invites me to a wager',
    on: 'You get a mail when somebody invites you.',
    off: 'You get no mails about invitations any more. Your start page still shows them.',
  },
  mailResult: {
    label:
      'Send me a mail when somebody proposes the result of a wager in which I take part, another text for it or who sees it, and a reminder if I do not answer',
    on: 'You get a mail when somebody proposes a result or asks something else about a wager.',
    off: 'You get no mails about results and other questions any more. Your start page still shows them. If you do not answer for 7 days, that can count as a yes.',
  },
}

function MailSetting({
  kind,
  isOn,
  onMessage,
}: {
  kind: keyof typeof MAILS
  isOn: boolean
  onMessage: (text: string) => void
}) {
  const { error, run } = useRequest()
  /** What the user has just chosen, until the server has answered */
  const [chosen, setChosen] = useState<boolean | null>(null)
  const { label, on, off } = MAILS[kind]
  const change = () =>
    run(async () => {
      onMessage('')
      setChosen(!isOn)
      try {
        checkMe(await asUser(call('patch', '/me', { body: { [kind]: !isOn } })))
      } finally {
        setChosen(null)
      }
      onMessage(t(isOn ? off : on))
    })
  return (
    <>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-gray-900">
        <input
          type="checkbox"
          checked={chosen ?? isOn}
          onChange={change}
          className="mt-0.5 h-5 w-5 shrink-0 accent-blue-600"
        />
        <span>{t(label)}</span>
      </label>
      {error && <ErrorText>{error}</ErrorText>}
    </>
  )
}
