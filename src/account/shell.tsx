import { Fragment, useEffect, useState, type ReactNode } from 'react'
import Link from '../Link'
import NavBar from '../NavBar'
import { redirect } from '../navigation'
import { pathFor, type RouteId } from '../routes'
import { freshWager } from '../storage/freshWager'
import { encodeWagerToHash } from '../storage/urlHash'
import { dismissNotice, getAccount, hasAccount, nameOf, useAccount } from './account'
import { claimPath, isWagers, WAGERS } from './claims'
import { loadNewVersion, useOutdated } from './connection'
import KeyboardShortcuts from './KeyboardShortcuts'
import LogOut from './LogOut'
import NavMenu from './NavMenu'
import { claimIdOf, type Waiting } from './outbox'
import { fromCalculator, fromHere } from './returnAddress'
import { Button, Page } from '../ui'
import UserMenu from './UserMenu'
import { useWaiting } from './useWaiting'

/** The present page stands out from the links. */
const NAV_LINK =
  'py-2 font-medium text-blue-700 underline aria-[current=page]:text-gray-900 aria-[current=page]:no-underline'
/** On a phone, these are only in the menu. */
const ROOMY_LINK = `${NAV_LINK} max-sm:hidden`

/** The navigation. `children` are the links without an account. */
export function AccountNav({ current, children }: { current: RouteId; children: ReactNode }) {
  const account = useAccount()
  if (!hasAccount(account)) {
    return (
      <NavBar>
        {children}
        <Link to="login" current={current} state={fromCalculator}>
          Log in
        </Link>
      </NavBar>
    )
  }
  return (
    <NavBar wide>
      <NavMenu current={current} />
      <Link to="landing" current={current} className={ROOMY_LINK}>
        Home
      </Link>
      <Link to="claims" current={isWagers() ? undefined : current} className={NAV_LINK}>
        Predictions
      </Link>
      <Link
        to="claims"
        suffix={WAGERS}
        current={isWagers() ? current : undefined}
        className={NAV_LINK}
      >
        Wagers
      </Link>
      <Link to="groups" current={current} className={ROOMY_LINK}>
        Groups
      </Link>
      <Link to="stats" current={current} className={ROOMY_LINK}>
        Stats
      </Link>
      <Link
        to="new"
        current={current}
        className="ml-auto rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
      >
        New
      </Link>
      <UserMenu name={nameOf(account)} current={current} />
    </NavBar>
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
    if (!account.unconfirmed) return <Fragment key={account.key}>{children}</Fragment>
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

/** What has happened to the account or the app without the user doing anything on this page. */
export function SessionBanner({ current }: { current: RouteId }) {
  const account = useAccount()
  const isRefused = useWaiting().some(w => w.problem && !isShown(w, current))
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
  if (isRefused) {
    return (
      <Banner>
        Something could not be saved. <Link to="landing">Look at it</Link>
      </Banner>
    )
  }
  return null
}

/** Whether the page shows it itself, see Waiting.tsx. */
function isShown(waiting: Waiting, current: RouteId): boolean {
  const id = claimIdOf(waiting)
  return (
    ['landing', 'claims', 'new', 'account'].includes(current) ||
    (id !== undefined && window.location.pathname === claimPath(id))
  )
}

function Banner({ children }: { children: ReactNode }) {
  const width = hasAccount(useAccount()) ? 'max-w-6xl' : 'max-w-4xl' // like the navigation
  return (
    <div role="alert" className="border-b border-amber-300 bg-amber-50 text-sm text-gray-900">
      <p className={`mx-auto ${width} px-4 py-2 sm:px-6 lg:px-8`}>{children}</p>
    </div>
  )
}

/** The links in the footer. With an account, there is no room for them in the navigation. */
export function MoreLinks({ current }: { current: RouteId }) {
  const privacy = (
    <Link to="privacy" current={current}>
      Accounts and privacy
    </Link>
  )
  const look = 'flex flex-wrap justify-center gap-x-6 gap-y-2'
  if (!hasAccount(useAccount())) {
    return (
      <nav aria-label="More" className={look}>
        {privacy}
      </nav>
    )
  }
  return (
    <nav aria-label="More" className={look}>
      <Link to="account" current={current}>
        Account
      </Link>
      <Link to="stats" current={current}>
        Stats
      </Link>
      <Link to="elicit" current={current}>
        How sure are you?
      </Link>
      <Link to="wager" suffix={encodeWagerToHash(freshWager())} current={current}>
        Calculator without saving
      </Link>
      {privacy}
      <KeyboardShortcuts />
    </nav>
  )
}
