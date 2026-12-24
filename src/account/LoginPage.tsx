import { useEffect, useEffectEvent, useState, type FormEvent, type ReactNode } from 'react'
import { redirect } from '../navigation'
import { pathFor } from '../routes'
import { getAccount, setMe, useAccount } from './account'
import { ApiError, call } from './api'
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
import { Button, ErrorText, Page, TextField } from './ui'
import { useRequest } from './useRequest'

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
  if (isIn) return <Page title="Loading…">{null}</Page>
  if (account.kind === 'new') return <UsernameStep email={account.email} />
  if (pending && !sendAgain) {
    const { confirmation } = pending
    return (
      <CodeStep
        email={pending.email}
        toSave={pending.next ? contentOf(pending.next.returnTo) : null}
        failure={failure}
        onConfirm={code => confirm({ confirmation, code }, () => changePending(null))}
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

function Step({
  title,
  onSubmit,
  children,
}: {
  title: string
  onSubmit: () => void
  children: ReactNode
}) {
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSubmit()
  }
  return (
    <Page title={title}>
      <OfflineNote>You cannot log in without it.</OfflineNote>
      <form noValidate onSubmit={submit} className="mt-4 space-y-4">
        {children}
      </form>
    </Page>
  )
}

function Buttons({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-x-6 gap-y-2">{children}</div>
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
    <Step title="Log in" onSubmit={send}>
      <p className="text-gray-700">
        We send you a mail with a code. You need no password. If you have no account yet, this
        creates one.
      </p>
      <TextField
        label="Email address"
        type="email"
        autoComplete="email"
        autoFocus
        value={email}
        onChange={onEmail}
      />
      {problem && <ErrorText>{problem}</ErrorText>}
      <Buttons>
        <Button submit look="primary">
          {busy ? 'Sending…' : 'Send mail'}
        </Button>
        {onBack && (
          <Button look="quiet" onClick={onBack}>
            Enter the code of the last mail
          </Button>
        )}
      </Buttons>
    </Step>
  )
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
    <Step title="Look into your mail" onSubmit={() => run(() => onConfirm(code))}>
      <TextField
        label="Code"
        hint={
          <>
            We sent a mail to <strong>{email}</strong>. Enter the 6 digits, or open the link in it.
            It can take a minute; look in the spam folder too.
            {toSave && (
              <>
                {' '}
                Your {toSave} is only in this browser: to save it, log in here, not on another
                device.
              </>
            )}
          </>
        }
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        value={code}
        // Mail programs like to add spaces to what is copied
        onChange={value => setCode(value.replace(/\D/g, ''))}
      />
      {problem && <ErrorText>{problem}</ErrorText>}
      <Buttons>
        <Button submit look="primary">
          {busy ? 'Checking…' : 'Log in'}
        </Button>
        <Button look="quiet" onClick={onSendAgain}>
          Send again or change the address
        </Button>
      </Buttons>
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
    <Step title="Log in" onSubmit={() => run(onConfirm)}>
      <p className="text-gray-700">You opened the link from your mail.</p>
      {!email && !error && <p className="text-gray-700">Checking the link…</p>}
      {email && loggedInAs && loggedInAs.email !== email && (
        <p className="text-gray-900">
          You are logged in as <strong>{loggedInAs.name}</strong> now.
        </p>
      )}
      {error && <ErrorText>{error}</ErrorText>}
      <Buttons>
        {email ? (
          <Button submit look="primary">
            {busy ? 'Checking…' : `Log in as ${email}`}
          </Button>
        ) : (
          error && <Button onClick={() => setAttempt(n => n + 1)}>Try again</Button>
        )}
        <Button look="quiet" onClick={onCancel}>
          Cancel
        </Button>
      </Buttons>
    </Step>
  )
}

function UsernameStep({ email }: { email: string }) {
  const [username, setUsername] = useState('')
  const { busy, error, run } = useRequest()
  const save = () =>
    run(async () => setMe(await asUser(call('patch', '/me', { body: { username } }))))
  return (
    <Step title="Choose a username" onSubmit={save}>
      <p className="break-words text-gray-700">You are logged in as {email}.</p>
      <TextField
        label="Username"
        hint="3 to 20 characters: a-z, 0-9, - and _. Other people know you by it, and you cannot change it later. They never see your email address."
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        autoFocus
        value={username}
        onChange={value => setUsername(value.trim().toLowerCase())}
      />
      {error && <ErrorText>{error}</ErrorText>}
      <Button submit look="primary">
        {busy ? 'Saving…' : 'Save'}
      </Button>
    </Step>
  )
}
