import type { ReactNode } from 'react'
import Link from '../Link'
import type { RouteId } from '../routes'
import { hasAccount, useAccount } from './account'
import { Page } from './ui'

/** The links of the navigation. `children` are those without an account. */
export function AccountNav({ current, children }: { current: RouteId; children: ReactNode }) {
  if (!hasAccount(useAccount())) {
    return (
      <>
        {children}
        <Link to="login" current={current}>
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
      <Link to="elicit" current={current}>
        How sure are you?
      </Link>
      <Link to="account" current={current}>
        Account
      </Link>
    </>
  )
}

/** The start page. `children` is the one without an account. */
export function StartPage({ children }: { children: ReactNode }) {
  const account = useAccount()
  if (!hasAccount(account)) return children
  return (
    <Page title={`Hello, ${account.username}`}>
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

/** Stays until the user logs in again or out: nothing can be saved without a session. */
export function SessionBanner({ current }: { current: RouteId }) {
  if (useAccount().kind !== 'expired' || current === 'login') return null
  return (
    <div role="alert" className="border-b border-amber-300 bg-amber-50 text-sm text-gray-900">
      <p className="mx-auto max-w-4xl px-4 py-2 sm:px-6 lg:px-8">
        Your session has ended. <Link to="login">Log in again</Link>
      </p>
    </div>
  )
}

/** With an account, the calculator is no longer in the navigation. */
export function CalculatorLink() {
  if (!hasAccount(useAccount())) return null
  return (
    <div className="text-center">
      <Link to="wager">Calculator without saving</Link>
    </div>
  )
}
