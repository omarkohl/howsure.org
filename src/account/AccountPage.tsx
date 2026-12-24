import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import Link from '../Link'
import { checkMe, hasAccount, useAccount } from './account'
import { call } from './api'
import ChangeAddress from './ChangeAddress'
import ChangeUsername from './ChangeUsername'
import DeleteAccount from './DeleteAccount'
import ExportButton from './ExportButton'
import LogOut from './LogOut'
import { OfflineNote } from './notes'
import { asUser, refreshAccount } from './session'
import { Button, ErrorText, Page } from './ui'
import Unsaved from './Unsaved'
import { useHashView } from './useHashView'
import { useRequest } from './useRequest'
import Waiting from './Waiting'

const VIEWS = ['overview', 'username', 'email', 'delete'] as const

/** Also for somebody who has no username yet. */
export default function AccountPage() {
  const account = useAccount()
  const email = account.kind === 'out' ? undefined : account.email
  /** The server has said whose account it is, or cannot be reached */
  const [isChecked, setIsChecked] = useState(false)
  const { view, open, close } = useHashView(
    VIEWS,
    asked =>
      (asked !== 'delete' || !!email || !isChecked) && (asked !== 'username' || hasAccount(account))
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

  const openForm = (form: 'username' | 'email' | 'delete') => {
    setMessage('')
    open(form)
  }
  if (view === 'username' && hasAccount(account)) {
    return (
      <ChangeUsername
        present={account.username}
        onChanged={username => {
          setMessage(`Your username is ${username} now.`)
          close()
        }}
        onCancel={close}
      />
    )
  }
  if (view === 'email') {
    return (
      <ChangeAddress
        onChanged={address => {
          setMessage(
            `Your address is changed. From now on, the mails to log in go to ${address}. Devices that are logged in stay so.`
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
      <Page title="Delete account">
        <OfflineNote>You cannot delete the account without it.</OfflineNote>
        <p className="mt-4 text-gray-600">Loading…</p>
      </Page>
    )
  }
  return (
    <Page title="Account" headingRef={headingRef}>
      <div role="status" className="text-sm wrap-anywhere text-gray-900">
        {message && <p className="mt-2">{message}</p>}
      </div>
      <OfflineNote>You cannot change something here, or log out, without it.</OfflineNote>
      <dl className="mt-4 space-y-3">
        <div>
          <dt className="text-sm text-gray-600">Username, how other people know you</dt>
          <dd className="flex flex-wrap items-center gap-x-4 text-gray-900">
            {hasAccount(account) ? (
              <>
                <span className="break-all">{account.username}</span>
                <Button look="quiet" name="Change username" onClick={() => openForm('username')}>
                  Change
                </Button>
              </>
            ) : (
              <>
                <span>None yet.</span> <Link to="login">Choose one</Link>
              </>
            )}
          </dd>
        </div>
        {email && (
          <div>
            <dt className="text-sm text-gray-600">Email address, only you see it</dt>
            <dd className="flex flex-wrap items-center gap-x-4 text-gray-900">
              <span className="break-all">{email}</span>
              <Button look="quiet" name="Change email address" onClick={() => openForm('email')}>
                Change
              </Button>
            </dd>
          </div>
        )}
      </dl>
      {account.kind === 'in' && account.remindResult !== undefined && (
        <Section title="Mails">
          <Reminder isOn={account.remindResult} onMessage={setMessage} />
        </Section>
      )}
      <Section title="Log out">
        <Waiting>Logging out deletes this.</Waiting>
        <Unsaved>Logging out deletes this.</Unsaved>
        <LogOut />
      </Section>
      <Section title="Your data">
        <p className="text-sm text-gray-700">
          One file with everything that this site has stored about you.
        </p>
        <ExportButton />
        {email && <Button onClick={() => openForm('delete')}>Delete account</Button>}
      </Section>
    </Page>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="mt-8 space-y-3">
      <h2 id={id} className="font-semibold text-gray-900">
        {title}
      </h2>
      {children}
    </section>
  )
}

function Reminder({ isOn, onMessage }: { isOn: boolean; onMessage: (text: string) => void }) {
  const { error, run } = useRequest()
  /** What the user has just chosen, until the server has answered */
  const [chosen, setChosen] = useState<boolean | null>(null)
  const change = () =>
    run(async () => {
      onMessage('')
      const remindResult = !isOn
      setChosen(remindResult)
      try {
        checkMe(await asUser(call('patch', '/me', { body: { remindResult } })))
      } finally {
        setChosen(null)
      }
      onMessage(
        remindResult
          ? 'You get a mail when a result is expected.'
          : 'You get no mails about expected results any more.'
      )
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
        <span>
          Send me a mail when the day has come on which I expect a result, one for each prediction
          or wager
        </span>
      </label>
      {error && <ErrorText>{error}</ErrorText>}
    </>
  )
}
