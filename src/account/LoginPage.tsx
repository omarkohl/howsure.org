import Trans from '../i18n/Trans'
import { t, type Text } from '../i18n'
import { useEffect, useEffectEvent, useState, type ReactNode } from 'react'
import Link from '../Link'
import { redirect } from '../navigation'
import { pathFor, routeFromPath } from '../routes'
import { getAccount, setMe, useAccount } from './account'
import { ApiError, call } from './api'
import CodeField from './CodeField'
import { PATIENCE } from './connection'
import { OfflineNote } from './notes'
import {
  dropLoginToken,
  readPendingLogin,
  savePendingLogin,
  takeLoginToken,
  type PendingLogin,
} from './pendingLogin'
import {
  contentOf,
  isReturnFor,
  isSameEmail,
  plannedReturn,
  planReturn,
  returnFor,
  type Owned,
  type Return,
} from './returnAddress'
import { asUser, refreshAccount, startSession } from './session'
import { Button, ErrorText, Form, FormButtons, Page, TextField } from '../ui'
import { requireCode } from './useMailedCode'
import { useRequest } from './useRequest'
import { DisplayNameField, UsernameField } from './nameFields'

/**
 * The mail that is on its way. It may have been asked for before there was something to go on with, or before
 * that has changed: the link from the mail must lead to the present state.
 */
function openPendingLogin(): PendingLogin | null {
  const pending = readPendingLogin()
  const planned = plannedReturn()
  if (!pending || !planned) return pending
  const updated = { ...pending, next: returnFor(planned, pending.email) }
  savePendingLogin(updated)
  return updated
}

/** Whether the page that asked for the login is one for the person who is logged in now. */
async function mayReturn(next: Return): Promise<boolean> {
  const isTheirs = () => {
    const now = getAccount()
    return now.kind === 'in' && isReturnFor(next, now.key, now.email)
  }
  // After a login in another tab, only the server knows the address of the account
  if (!isTheirs()) await refreshAccount().catch(() => {})
  return isTheirs()
}

/** Log in with a mail: ask for the address, then take the code or the link from the mail. */
export default function LoginPage() {
  const account = useAccount()
  const [token, setToken] = useState(takeLoginToken)
  const [pending, setPending] = useState(openPendingLogin)
  const [email, setEmail] = useState(pending?.email ?? '')
  /** Another mail is wanted, but the code of the last one still works */
  const [sendAgain, setSendAgain] = useState(false)
  /** What the user tried is over */
  const [failure, setFailure] = useState<string | null>(null)

  /** The server has said whether the user is logged in, or takes too long */
  const [isChecked, setIsChecked] = useState(false)

  useEffect(() => {
    // Perhaps logged in already, without this browser remembering it; or not any more
    const goOn = () => setIsChecked(true)
    const timer = setTimeout(goOn, PATIENCE)
    refreshAccount()
      .catch(() => {})
      .finally(goOn)
    const onHashChange = () => setToken(takeLoginToken())
    window.addEventListener('hashchange', onHashChange)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  const isIn = account.kind === 'in' && !token
  const done = isIn && isChecked
  const goOn = useEffectEvent(async () => {
    const next = plannedReturn()
    const isTheirs = next !== null && (await mayReturn(next))
    if (isTheirs) redirect(next.returnTo, { key: next.key } satisfies Owned)
    else redirect(pathFor('landing', import.meta.env.BASE_URL))
  })
  useEffect(() => {
    if (done) void goOn()
  }, [done])

  const changePending = (next: PendingLogin | null) => {
    savePendingLogin(next)
    setPending(next)
    setSendAgain(false)
    setFailure(null)
  }
  const forgetToken = () => {
    dropLoginToken()
    setToken(null)
  }

  /** Sends the proof. If it is over, `retire` forgets it, and the user reads why. */
  const confirm = async (
    proof: { token: string } | { confirmation: string; code: string },
    retire: () => void
  ) => {
    try {
      const me = await call('post', '/login/confirm', { body: proof })
      if (!plannedReturn() && pending?.next) planReturn(pending.next)
      forgetToken()
      changePending(null)
      startSession(me)
    } catch (error) {
      if (!(error instanceof ApiError && error.code === 'confirmation_over')) throw error
      retire()
      setFailure(error.message)
    }
  }

  if (token) {
    return (
      <LinkStep
        key={token}
        token={token}
        loggedInAs={
          (account.kind === 'in' || account.kind === 'new') && account.email
            ? {
                name: account.kind === 'in' ? account.username : account.email,
                email: account.email,
              }
            : null
        }
        onOver={reason => {
          forgetToken()
          setFailure(reason)
        }}
        onConfirm={() => confirm({ token }, forgetToken)}
        onCancel={forgetToken}
      />
    )
  }
  if (isIn) return <Page title={t('Loading…')}>{null}</Page>
  if (account.kind === 'new') return <UsernameStep email={account.email} />
  if (pending && !sendAgain) {
    const { confirmation } = pending
    return (
      <CodeStep
        email={pending.email}
        toSave={pending.next ? contentOf(pending.next.returnTo) : null}
        failure={failure}
        onConfirm={code => {
          requireCode(code)
          return confirm({ confirmation, code }, () => changePending(null))
        }}
        onSendAgain={() => setSendAgain(true)}
      />
    )
  }
  return (
    <AddressStep
      email={email}
      onEmail={setEmail}
      failure={failure}
      onSent={sent => {
        // In a new tab, somebody else could go on with a login that was started before
        const earlier = isSameEmail(pending?.email, sent.email) ? pending?.next : undefined
        const planned = plannedReturn() ?? earlier
        const next = planned && returnFor(planned, sent.email)
        if (next) planReturn(next)
        changePending({ ...sent, next })
      }}
      onBack={pending ? () => setSendAgain(false) : undefined}
    />
  )
}

/** Whether the login is on the way to an invitation, which would else be out of sight */
function isForInvitation(): boolean {
  const next = plannedReturn()
  if (!next) return false
  const { pathname } = new URL(next.returnTo, window.location.origin)
  const route = routeFromPath(pathname, import.meta.env.BASE_URL)
  return route === 'join' || route === 'groupJoin' || route === 'guest'
}

function Step({
  title,
  onSubmit,
  children,
}: {
  title: string
  onSubmit: () => void
  children: ReactNode
}) {
  return (
    <Page title={title}>
      <OfflineNote>{t('You cannot log in without it.')}</OfflineNote>
      <Form onSubmit={onSubmit}>{children}</Form>
    </Page>
  )
}

function AddressStep({
  email,
  onEmail,
  failure,
  onSent,
  onBack,
}: {
  email: string
  onEmail: (email: string) => void
  failure: string | null
  onSent: (pending: PendingLogin) => void
  onBack?: () => void
}) {
  const { busy, error, run } = useRequest()
  const send = () =>
    run(async () => {
      const address = email.trim()
      const { confirmation } = await call('post', '/login', { body: { email: address } })
      onSent({ confirmation, email: address, sentAt: Date.now() })
    })
  const problem = error ?? failure
  return (
    <Step title={t('Log in')} onSubmit={send}>
      {isForInvitation() && (
        <p className="font-medium text-gray-900">
          {t('After the login, you are back at your invitation.')}
        </p>
      )}
      <p className="text-gray-700">
        <Trans
          text="We send you a mail with a code. You need no password. If you have no account yet, this creates one: see what it stores and {link}."
          link={<Link to="privacy">{t('who can read it')}</Link>}
        />
      </p>
      <TextField
        label={t('Email address')}
        type="email"
        autoComplete="email"
        autoFocus
        value={email}
        onChange={onEmail}
      />
      {problem && <ErrorText>{problem}</ErrorText>}
      <FormButtons>
        <Button submit look="primary">
          {busy ? t('Sending…') : t('Send mail')}
        </Button>
        {onBack && (
          <Button look="quiet" onClick={onBack}>
            {t('Enter the code of the last mail')}
          </Button>
        )}
      </FormButtons>
    </Step>
  )
}

const ONLY_HERE: Record<'wager' | 'result' | 'prediction', Text> = {
  wager: 'Your wager is only in this browser: to save it, log in here, not on another device.',
  result: 'Your result is only in this browser: to save it, log in here, not on another device.',
  prediction:
    'Your prediction is only in this browser: to save it, log in here, not on another device.',
}

function CodeStep({
  email,
  toSave,
  failure,
  onConfirm,
  onSendAgain,
}: {
  email: string
  /** What the user wants to save afterwards */
  toSave: ReturnType<typeof contentOf>
  failure: string | null
  onConfirm: (code: string) => Promise<void>
  onSendAgain: () => void
}) {
  const [code, setCode] = useState('')
  const { busy, error, run } = useRequest()
  const problem = error ?? failure
  return (
    <Step title={t('Look into your mail')} onSubmit={() => run(async () => onConfirm(code))}>
      <CodeField email={email} orLink value={code} onChange={setCode}>
        {toSave && <>{t(ONLY_HERE[toSave])}</>}
      </CodeField>
      {problem && <ErrorText>{problem}</ErrorText>}
      <FormButtons>
        <Button submit look="primary">
          {busy ? t('Checking…') : t('Log in')}
        </Button>
        <Button look="quiet" onClick={onSendAgain}>
          {t('Send again or change the address')}
        </Button>
      </FormButtons>
    </Step>
  )
}

/**
 * The link alone does not log in, as programs that check mails for viruses open it too. It could also
 * be a link that somebody sent the user into another account, so the page says whose it is.
 */
function LinkStep({
  token,
  loggedInAs,
  onOver,
  onConfirm,
  onCancel,
}: {
  token: string
  /** Who is logged in in this browser at present, as soon as the address is known */
  loggedInAs: { name: string; email: string } | null
  onOver: (reason: string) => void
  onConfirm: () => Promise<void>
  onCancel: () => void
}) {
  const [email, setEmail] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(1)
  const { busy, error, run } = useRequest()

  const lookUp = useEffectEvent(() =>
    run(async () => {
      try {
        setEmail((await call('post', '/login/lookup', { body: { token } })).email)
      } catch (e) {
        if (!(e instanceof ApiError && e.code === 'confirmation_over')) throw e
        onOver(e.message)
      }
    })
  )
  useEffect(() => {
    void lookUp()
  }, [attempt])

  return (
    <Step title={t('Log in')} onSubmit={() => run(onConfirm)}>
      <p className="text-gray-700">{t('You opened the link from your mail.')}</p>
      {!email && !error && <p className="text-gray-700">{t('Checking the link…')}</p>}
      {email && loggedInAs && loggedInAs.email !== email && (
        <p className="text-gray-900">
          <Trans
            text="You are logged in as {username} now."
            username={<strong>{loggedInAs.name}</strong>}
          />
        </p>
      )}
      {error && <ErrorText>{error}</ErrorText>}
      <FormButtons>
        {email ? (
          <Button submit look="primary">
            {busy ? t('Checking…') : t('Log in as {email}', { email })}
          </Button>
        ) : (
          error && <Button onClick={() => setAttempt(n => n + 1)}>{t('Try again')}</Button>
        )}
        <Button look="quiet" onClick={onCancel}>
          {t('Cancel')}
        </Button>
      </FormButtons>
    </Step>
  )
}

function UsernameStep({ email }: { email: string }) {
  const [username, setUsername] = useState('')
  const [name, setName] = useState('')
  const displayName = name.trim() || undefined
  const { busy, error, run } = useRequest()
  const save = () =>
    run(async () => setMe(await asUser(call('patch', '/me', { body: { username, displayName } }))))
  return (
    <Step title={t('Choose a username')} onSubmit={save}>
      <p className="break-words text-gray-700">
        <Trans
          text="You are logged in as {email}. You do not want an account? {link}"
          email={email}
          link={<Link to="account">{t('Log out or delete the account')}</Link>}
        />
      </p>
      <UsernameField value={username} onChange={setUsername} />
      <DisplayNameField value={name} onChange={setName} autoFocus={false} />
      {error && <ErrorText>{error}</ErrorText>}
      <Button submit look="primary">
        {busy ? t('Saving…') : t('Save')}
      </Button>
    </Step>
  )
}
