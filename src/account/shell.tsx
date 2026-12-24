import { Fragment, useEffect, useState, type ReactNode } from 'react'
import Link from '../Link'
import { redirect } from '../navigation'
import { pathFor, type RouteId } from '../routes'
import { freshWager } from '../storage/freshWager'
import { encodeWagerToHash } from '../storage/urlHash'
import { dismissNotice, getAccount, hasAccount, useAccount } from './account'
import { isWagers, WAGERS } from './claims'
import { loadNewVersion, useOutdated } from './connection'
import LogOut from './LogOut'
import { fromCalculator, fromHere } from './returnAddress'
import { Button, Page } from './ui'
import Unsaved from './Unsaved'

/** The links of the navigation. `children` are those without an account. */
export function AccountNav({ current, children }: { current: RouteId; children: ReactNode }) {
  if (!hasAccount(useAccount())) {
    return (
      <>
        {children}
        <Link to="login" current={current} state={fromCalculator}>
          Log in
        </Link>
      </>
    )
  }
  return (
    <>
      <Link to="landing" current={current}>
        Home
      </Link>
      <Link to="claims" current={isWagers() ? undefined : current}>
        Predictions
      </Link>
      <Link to="claims" suffix={WAGERS} current={isWagers() ? current : undefined}>
        Wagers
      </Link>
      <Link
        to="new"
        current={current}
        className="ml-auto rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
      >
        New
      </Link>
    </>
  )
}

/** For the pages that need an account. Nothing on them stays for the next user. */
export function MembersOnly({
  title,
  isForNew = false,
  canLogOut = false,
  children,
}: {
  title: string
  /** Also for somebody without a username */
  isForNew?: boolean
  /** Here one can log out, also after the end of the session: what one has written must not stay */
  canLogOut?: boolean
  children: ReactNode
}) {
  const account = useAccount()
  if (account.kind === 'new' && isForNew) return <Fragment key={account.key}>{children}</Fragment>
  if (hasAccount(account)) {
    if (!account.unconfirmed) return <Fragment key={account.username}>{children}</Fragment>
    if (account.kind === 'in') return <Page title="Loading…">{null}</Page>
    return (
      <Page title={title}>
        <p className="mt-2 text-gray-700">Log in again to see this page.</p>
        {canLogOut && (
          <div className="mt-6 space-y-3">
            <p className="text-gray-700">
              Logging out deletes what you wrote in this browser and have not saved.
            </p>
            <LogOut />
          </div>
        )}
      </Page>
    )
  }
  return (
    <Page title={title}>
      <p className="mt-2 text-gray-700">
        {account.kind === 'new' ? 'You have no username yet. ' : 'You are not logged in. '}
        <LoginLink>{account.kind === 'new' ? 'Choose a username' : 'Log in'}</LoginLink>
      </p>
    </Page>
  )
}

/** After the login, the user comes back to the present page. */
function LoginLink({ children }: { children: ReactNode }) {
  return (
    <Link to="login" state={fromHere}>
      {children}
    </Link>
  )
}

/**
 * The calculator, for a wager that came with a link. Without one, whoever has an account wants to write
 * something down that stays.
 */
export function CalculatorOrNew({ children }: { children: ReactNode }) {
  // Only when the page opens: the calculator empties its address when it is reset
  const [toNew] = useState(() => window.location.hash.length <= 1 && hasAccount(getAccount()))
  useEffect(() => {
    if (toNew) redirect(pathFor('new', import.meta.env.BASE_URL))
  }, [toNew])
  return toNew ? null : children
}

/** The start page. `children` is the one without an account. */
export function StartPage({ children }: { children: ReactNode }) {
  const account = useAccount()
  if (!hasAccount(account)) return children
  return (
    <Page title={`Hello, ${account.username}`}>
      <Unsaved>These are only on this device. Open them to save them.</Unsaved>
      <p className="mt-6">
        <Link to="new">New prediction</Link>
      </p>
      <p className="text-sm text-gray-600">
        Write down what you think will happen, and change your mind as often as you like.
      </p>
      <p className="mt-6">
        <Link to="elicit">How sure are you?</Link>
      </p>
      <p className="text-sm text-gray-600">
        Put a number on how likely you think something is, by comparing it with a spinner or a draw
        of balls.
      </p>
    </Page>
  )
}

/** What has happened to the account or the app without the user doing anything on this page. */
export function SessionBanner({ current }: { current: RouteId }) {
  const account = useAccount()
  if (useOutdated()) {
    return (
      <Banner>
        There is a new version of this app. What you have typed stays.{' '}
        <Button look="quiet" onClick={() => void loadNewVersion()}>
          Load it
        </Button>
      </Banner>
    )
  }
  if (account.kind === 'in' && account.insteadOf) {
    return (
      <Banner>
        This browser is logged in as <strong>{account.username}</strong> now, no longer as{' '}
        <strong>{account.insteadOf}</strong>.{' '}
        <Button look="quiet" onClick={dismissNotice}>
          OK
        </Button>
      </Banner>
    )
  }
  if (account.kind === 'out' && account.isDeleted) {
    return (
      <Banner>
        Your account is deleted, with everything that was in it.{' '}
        <Button look="quiet" onClick={dismissNotice}>
          OK
        </Button>
      </Banner>
    )
  }
  // Nothing can be saved without a session, so this one stays
  if (account.kind === 'expired' && current !== 'login') {
    return (
      <Banner>
        Your session has ended. <LoginLink>Log in again</LoginLink>
      </Banner>
    )
  }
  return null
}

function Banner({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="border-b border-amber-300 bg-amber-50 text-sm text-gray-900">
      <p className="mx-auto max-w-4xl px-4 py-2 sm:px-6 lg:px-8">{children}</p>
    </div>
  )
}

/** With an account, there is no room for these in the navigation. */
export function MoreLinks({ current }: { current: RouteId }) {
  if (!hasAccount(useAccount())) return null
  return (
    <nav aria-label="More" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
      <Link to="account" current={current}>
        Account
      </Link>
      <Link to="stats" current={current}>
        Statistics
      </Link>
      <Link to="elicit" current={current}>
        How sure are you?
      </Link>
      <Link to="wager" suffix={encodeWagerToHash(freshWager())} current={current}>
        Calculator without saving
      </Link>
    </nav>
  )
}
