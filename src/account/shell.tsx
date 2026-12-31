import { TableCellsIcon } from '@heroicons/react/24/outline'
import { Fragment, useEffect, useState, type ReactNode } from 'react'
import Footer from '../components/Footer'
import Link from '../Link'
import KeyboardShortcuts from './KeyboardShortcuts'
import { t } from '../i18n'
import Trans from '../i18n/Trans'
import SiteMenu, { MENU_ITEM, type MenuPage } from '../SiteMenu'
import { redirect } from '../navigation'
import { pathFor, type RouteId } from '../routes'
import { freshWager } from '../storage/freshWager'
import { encodeWagerToHash } from '../storage/urlHash'
import { dismissNotice, getAccount, hasAccount, nameOf, useAccount } from './account'
import { claimPath } from './claims'
import { loadNewVersion, useOutdated } from './connection'
import LoadPictures from './LoadPictures'
import LogOut from './LogOut'
import { useHasNews } from './notifications'
import { LogOutItem } from './MenuParts'
import { claimIdOf, type Waiting } from './outbox'
import { fromCalculator, fromHere } from './returnAddress'
import { Button, Page } from '../ui'
import Face from '../ui/Face'
import { isTurnedOn } from './userSettings'
import { showShortcuts } from './shortcuts'
import { useWaiting } from './useWaiting'

/** At the end of the bar: for a visitor the login, else the table with everything and the menu behind the own face. */
export function AccountBar({ current, pages }: { current: RouteId; pages: MenuPage[] }) {
  const account = useAccount()
  if (!hasAccount(account)) {
    return (
      <>
        {current !== 'login' && (
          <Link
            to="login"
            state={fromCalculator}
            className="flex min-h-11 shrink-0 items-center rounded-xl px-3 font-semibold text-gray-900 hover:bg-white/50"
          >
            {t('Log in')}
          </Link>
        )}
        <SiteMenu
          current={current}
          groups={[
            pages,
            [
              { to: 'help', name: 'Help' },
              { to: 'privacy', name: 'Accounts and privacy' },
              { to: 'contact', name: 'Contact' },
            ],
          ]}
        />
      </>
    )
  }
  return <MemberBar key={account.key} current={current} account={account} />
}

function MemberBar({
  current,
  account,
}: {
  current: RouteId
  account: Extract<ReturnType<typeof useAccount>, { kind: 'in' | 'expired' }>
}) {
  const hasNews = useHasNews(account.kind === 'in' && !account.unconfirmed)
  return (
    <>
      {!account.unconfirmed && <LoadPictures key={account.key} username={account.username} />}
      <Link
        to="claims"
        current={current}
        className="flex size-11 shrink-0 items-center justify-center rounded-xl text-gray-900 hover:bg-white/50 aria-[current=page]:bg-gray-900 aria-[current=page]:text-white"
      >
        <TableCellsIcon aria-hidden="true" className="size-7" />
        <span className="sr-only">{t('Wagers and predictions')}</span>
      </Link>
      <SiteMenu
        current={current}
        name={t('Menu of {name}', { name: nameOf(account) })}
        face={<Face person={null} className="size-10 text-sm" />}
        news={hasNews ? t('new notifications') : undefined}
        groups={[
          [
            { to: 'new', name: 'New wager' },
            { to: 'notifications', name: 'Notifications' },
            { to: 'claims', name: 'Wagers and predictions' },
            { to: 'groups', name: 'My groups' },
            { to: 'payments', name: 'Open payments' },
            { to: 'stats', name: 'My statistics' },
          ],
          [
            { to: 'help', name: 'Help' },
            { to: 'learn', name: 'Why all this?' },
            { to: 'elicit', name: 'How sure are you?' },
            {
              to: 'wager',
              suffix: encodeWagerToHash(freshWager()),
              name: 'Calculator without an account',
            },
          ],
          [
            { to: 'account', name: 'Account' },
            ...(account.admin ? [{ to: 'admin', name: 'Site admin' } as const] : []),
            { to: 'privacy', name: 'Accounts and privacy' },
            { to: 'contact', name: 'Contact' },
          ],
        ]}
        more={close => (
          <div className="break-inside-avoid">
            {isTurnedOn('shortcuts') && (
              <button
                type="button"
                onClick={() => {
                  close()
                  showShortcuts()
                }}
                // Not on devices that have only a touch screen
                className={`${MENU_ITEM} not-any-pointer-fine:hidden`}
              >
                {t('Keyboard shortcuts')}
              </button>
            )}
            <LogOutItem close={close} />
          </div>
        )}
      />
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
    if (!account.unconfirmed) return <Fragment key={account.key}>{children}</Fragment>
    if (account.kind === 'in') return <Page title={t('Loading…')}>{null}</Page>
    return (
      <Page title={title}>
        <p className="mt-2 text-gray-700">{t('Log in again to see this page.')}</p>
        {canLogOut && (
          <div className="mt-6 space-y-3">
            <p className="text-gray-700">
              {t('Logging out deletes what you wrote in this browser and have not saved.')}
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
        {account.kind === 'new' ? t('You have no username yet.') : t('You are not logged in.')}{' '}
        <LoginLink>{account.kind === 'new' ? t('Choose a username') : t('Log in')}</LoginLink>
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
        {t('There is a new version of this app. What you have typed stays.')}{' '}
        <Button look="quiet" onClick={() => void loadNewVersion()}>
          {t('Load it')}
        </Button>
      </Banner>
    )
  }
  if (account.kind === 'in' && account.insteadOf) {
    return (
      <Banner>
        <Trans
          text="This browser is logged in as {name} now, no longer as {before}."
          name={<strong>{account.username}</strong>}
          before={<strong>{account.insteadOf}</strong>}
        />{' '}
        <Button look="quiet" onClick={dismissNotice}>
          OK
        </Button>
      </Banner>
    )
  }
  if (account.kind === 'out' && account.isDeleted) {
    return (
      <Banner>
        {t('Your account is deleted, with everything that was in it.')}{' '}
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
        {t('Your session has ended.')} <LoginLink>{t('Log in again')}</LoginLink>
      </Banner>
    )
  }
  if (isRefused) {
    return (
      <Banner>
        {t('Something could not be saved.')} <Link to="landing">{t('Look at it')}</Link>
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
  return (
    <div role="alert" className="border-b border-amber-300 bg-amber-50 text-sm text-gray-900">
      <p className="px-4 py-2 sm:px-6">{children}</p>
    </div>
  )
}

/** Below every page: a line for visitors. Whoever has an account finds the same in the menu. */
export function AccountEnd({ current }: { current: RouteId }) {
  if (hasAccount(useAccount())) return <KeyboardShortcuts />
  return (
    <Footer>
      <Link to="privacy" current={current}>
        {t('Accounts and privacy')}
      </Link>
      <Link to="contact" current={current}>
        {t('Contact')}
      </Link>
    </Footer>
  )
}
