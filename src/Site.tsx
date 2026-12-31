import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import App from './App'
import Link from './Link'
import { t, useLanguage } from './i18n'
import { queryWithoutView } from './pageView'
import SiteMenu, { type MenuPage } from './SiteMenu'
import TopBar, { type Parent } from './TopBar'
import { TopBarSlot } from './topBarSlot'
import { useDateFormat } from './account/dateFormat'
import AccountPage from './account/AccountPage'
import AdminPage from './account/AdminPage'
import JoinPage from './account/JoinPage'
import LearnPage from './learn/LearnPage'
import LoginPage from './account/LoginPage'
import ClaimPage from './account/ClaimPage'
import ClaimsPage from './account/ClaimsPage'
import GroupJoinPage from './account/GroupJoinPage'
import GuestPage from './account/GuestPage'
import PublicPage from './account/PublicPage'
import GroupPage from './account/GroupPage'
import GroupsPage from './account/GroupsPage'
import { watchOutbox } from './account/delivery'
import NewPage from './account/NewPage'
import { watchCopies } from './account/preload'
import HelpPage from './account/help/HelpPage'
import PrivacyPage from './account/PrivacyPage'
import ContactPage from './account/ContactPage'
import MailsOffPage from './account/MailsOffPage'
import ResultsWithAccount from './account/ResultsWithAccount'
import { watchAccount } from './account/session'
import NotificationsPage from './account/NotificationsPage'
import PaymentsPage from './account/PaymentsPage'
import StatsPage from './account/StatsPage'
import SavePage from './account/SavePage'
import {
  AccountBar,
  AccountEnd,
  CalculatorOrNew,
  MembersOnly,
  SessionBanner,
} from './account/shell'
import StartPage from './account/StartPage'
import Footer from './components/Footer'
import ElicitPage from './components/elicit/ElicitPage'
import { ROUTE_CHANGE_EVENT } from './routeTable'
import LearnCard from './learn/LearnCard'
import { Page } from './ui'
import Face from './ui/Face'
import Wood from './ui/Wood'
import {
  claimIdFromPath,
  groupIdFromPath,
  legacyRedirect,
  routeFromPath,
  type RouteId,
} from './routes'

const BASE = import.meta.env.BASE_URL

function currentRoute(): RouteId {
  return routeFromPath(window.location.pathname, BASE)
}

/** Tells apart the pages of one route: two claims or groups, two wagers to save, two links, or the two lists. */
function currentAddress(): string {
  const route = currentRoute()
  if (
    [
      'save',
      'new',
      'reminders',
      'join',
      'groupJoin',
      'guest',
      'public',
      'invitations',
      'results',
    ].includes(route)
  )
    return queryWithoutView() + window.location.hash
  return ['claim', 'claims', 'group', 'publicClaim'].includes(route)
    ? window.location.pathname + queryWithoutView()
    : ''
}

function onRouteChange(sync: () => void): () => void {
  window.addEventListener('popstate', sync)
  window.addEventListener(ROUTE_CHANGE_EVENT, sync)
  return () => {
    window.removeEventListener('popstate', sync)
    window.removeEventListener(ROUTE_CHANGE_EVENT, sync)
  }
}

const TOOL =
  'relative space-y-1 rounded-3xl border border-gray-200 bg-white p-5 focus-within:ring-2 focus-within:ring-blue-500 hover:border-gray-400'

/** The whole card can be clicked, but only the name is the link. */
const TOOL_LINK =
  'text-lg font-semibold text-blue-700 underline after:absolute after:inset-0 focus:outline-none'

/** Two friends who see it differently */
const PAIR = ['Bob', 'Nora'].map(name => ({ key: name, name }))

function Landing() {
  return (
    <Page title={t('Betting is a tax on bullshit')} wide>
      <div className="mt-4 grid items-center gap-x-16 gap-y-8 lg:grid-cols-2">
        <div
          aria-hidden="true"
          className="relative mx-auto aspect-square w-full max-w-72 lg:max-w-md"
        >
          <Wood />
          <Face
            person={PAIR[0]}
            className="absolute top-1/2 left-0 size-16 -translate-y-1/2 text-xl"
          />
          <Face
            person={PAIR[1]}
            className="absolute top-1/2 right-0 size-16 -translate-y-1/2 text-xl"
          />
          <p className="absolute inset-0 flex items-center justify-center gap-8 text-xl font-semibold text-gray-900 lg:gap-10 lg:text-3xl">
            <span>80%</span>
            <span>45%</span>
          </p>
        </div>
        <div className="space-y-4">
          <p className="text-lg text-gray-900">
            {t(
              'Say how sure you are, bet a little with friends, and find out who sees it more clearly.'
            )}
          </p>
          <ul className="space-y-4">
            <li className={TOOL}>
              <Link to="wager" className={TOOL_LINK}>
                {t('Wager Calculator')}
              </Link>
              <p className="text-gray-700">
                {t('Settle a friendly wager fairly, whatever each side believes.')}
              </p>
            </li>
            <li className={TOOL}>
              <Link to="elicit" className={TOOL_LINK}>
                {t('How sure are you?')}
              </Link>
              <p className="text-gray-700">
                {t(
                  'Put a number on how likely you think something is, by comparing it with a spinner or a draw of balls.'
                )}
              </p>
            </li>
          </ul>
          <LearnCard />
        </div>
      </div>
    </Page>
  )
}

function NotFound() {
  return (
    <Page title={t('Page not found')}>
      <p className="mt-2 text-gray-700">
        {t('There is nothing at this address.')}{' '}
        <Link to="landing">{t('Go to the home page')}</Link>.
      </p>
    </Page>
  )
}

const SITE_NAME = 'HowSure Tools'

/** Tab title of the routes that do not set their own (the calculator shows its claim). */
function titleFor(route: RouteId): string {
  if (__ACCOUNTS__ && route === 'login') return `${t('Log in')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'account') return `${t('Account')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'admin') return `${t('Site admin')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'new') return `${t('New prediction')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'notifications') return `${t('Notifications')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'payments') return `${t('Open payments')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'stats') return `${t('My statistics')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'save') return `${t('Save to my account')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'reminders') return `${t('Reminders')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'invitations') return `${t('Invitations')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'results') return `${t('Results')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'join') return `${t('Invitation')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'guest') return `${t('Invitation')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && (route === 'public' || route === 'publicClaim'))
    return `${t('Public link')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'groupJoin') return `${t('Invitation')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'groups') return `${t('My groups')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'privacy') return `${t('Accounts and privacy')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'contact') return `${t('Contact')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'help') return `${t('Help')} – ${SITE_NAME}`
  if (route === 'learn') return `${t('Why all this?')} – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'claims') return `${t('Wagers and predictions')} – ${SITE_NAME}`
  switch (route) {
    case 'elicit':
      return `${t('How sure are you?')} – ${SITE_NAME}`
    case 'notFound':
      return `${t('Page not found')} – ${SITE_NAME}`
    case 'landing':
      return `${t('Home')} – ${SITE_NAME}`
    default:
      return SITE_NAME
  }
}

/** There are only two levels, so one link says where one is. All other pages are in the menu. */
const PARENTS: Partial<Record<RouteId, Parent>> = {
  claim: { to: 'claims', name: 'Wagers and predictions', hasIcon: true },
  group: { to: 'groups', name: 'My groups' },
}

/** What works without an account */
const TOOLS: MenuPage[] = [
  { to: 'wager', name: 'Wager Calculator' },
  { to: 'elicit', name: 'How sure are you?' },
  { to: 'learn', name: 'Why all this?' },
]

/** Sends keyboard and screen reader users to the new page. */
function announce(main: HTMLElement | null, status: HTMLElement | null, moveFocus: boolean) {
  const heading = main?.querySelector('h1')
  if (!heading) return
  heading.tabIndex = -1
  if (moveFocus) heading.focus()
  // Written to the DOM directly: a state update here would only re-render the same text
  if (status) status.textContent = heading.textContent
}

function Site() {
  useState(() => {
    // Old links keep the wager at the landing path: move them without a reload
    const target = legacyRedirect(window.location.pathname, window.location.hash, BASE)
    if (target) window.history.replaceState(null, '', target)
  })
  // Not effects that listen: a page can redirect while it opens, before they would run
  const route = useSyncExternalStore(onRouteChange, currentRoute)
  const address = useSyncExternalStore(onRouteChange, currentAddress)

  useEffect(() => {
    if (!__ACCOUNTS__) return
    const stops = [watchAccount(), watchOutbox(), watchCopies()]
    return () => stops.forEach(stop => stop())
  }, [])

  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const language = useLanguage()
  useDateFormat() // all pages write days
  const mainRef = useRef<HTMLElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)
  /** Null before the first render: the browser itself takes care of the page it opens */
  const navigated = useRef<boolean | null>(null)

  // The calculator titles the tab with its claim; the other routes get a fixed title
  useEffect(() => {
    if (route !== 'wager') document.title = titleFor(route)
  }, [route, address, language])

  useEffect(() => {
    if (navigated.current === null) {
      navigated.current = false
      return
    }
    navigated.current = true
    // Forms of the account area start in their first field
    const inField =
      __ACCOUNTS__ && route !== 'wager' && mainRef.current?.contains(document.activeElement)
    announce(mainRef.current, statusRef.current, !inField)
  }, [route, address])

  /** For a page that gets its heading late. The one before had the focus, if the user left it there. */
  const announceLate = () => {
    if (navigated.current)
      announce(mainRef.current, statusRef.current, document.activeElement === document.body)
  }

  let page: ReactNode
  switch (route) {
    case 'wager':
      page = __ACCOUNTS__ ? (
        <CalculatorOrNew>
          <App />
        </CalculatorOrNew>
      ) : (
        <App />
      )
      break
    case 'elicit':
      page = __ACCOUNTS__ ? (
        <ResultsWithAccount>
          <ElicitPage />
        </ResultsWithAccount>
      ) : (
        <ElicitPage />
      )
      break
    case 'landing':
      page = __ACCOUNTS__ ? (
        <StartPage>
          <Landing />
        </StartPage>
      ) : (
        <Landing />
      )
      break
    case 'login':
      page = __ACCOUNTS__ && <LoginPage />
      break
    case 'reminders':
      page = __ACCOUNTS__ && <MailsOffPage key={address} mails="reminders" />
      break
    case 'invitations':
      page = __ACCOUNTS__ && <MailsOffPage key={address} mails="invitations" />
      break
    case 'results':
      page = __ACCOUNTS__ && <MailsOffPage key={address} mails="results" />
      break
    case 'join':
      page = __ACCOUNTS__ && <JoinPage key={address} onLoaded={announceLate} />
      break
    case 'guest':
      page = __ACCOUNTS__ && <GuestPage key={address} onLoaded={announceLate} />
      break
    case 'public':
    case 'publicClaim':
      page = __ACCOUNTS__ && <PublicPage key={address} onLoaded={announceLate} />
      break
    case 'groupJoin':
      page = __ACCOUNTS__ && <GroupJoinPage key={address} onLoaded={announceLate} />
      break
    case 'groups':
      page = __ACCOUNTS__ && (
        <MembersOnly title={t('My groups')}>
          <GroupsPage />
        </MembersOnly>
      )
      break
    case 'group':
      page = __ACCOUNTS__ && (
        <MembersOnly title={t('Group')}>
          <GroupPage
            key={address}
            id={groupIdFromPath(window.location.pathname, BASE)!}
            onLoaded={announceLate}
          />
        </MembersOnly>
      )
      break
    case 'privacy':
      page = __ACCOUNTS__ && <PrivacyPage />
      break
    case 'contact':
      page = __ACCOUNTS__ && <ContactPage />
      break
    case 'help':
      page = __ACCOUNTS__ && <HelpPage />
      break
    case 'learn':
      page = <LearnPage />
      break
    case 'account':
      page = __ACCOUNTS__ && (
        <MembersOnly title={t('Account')} isForNew canLogOut>
          <AccountPage />
        </MembersOnly>
      )
      break
    case 'admin':
      page = __ACCOUNTS__ && (
        <MembersOnly title={t('Site admin')}>
          <AdminPage />
        </MembersOnly>
      )
      break
    case 'new':
      page = __ACCOUNTS__ && (
        <MembersOnly title={t('New prediction')}>
          <NewPage key={address} />
        </MembersOnly>
      )
      break
    case 'stats':
      page = __ACCOUNTS__ && (
        <MembersOnly title={t('My statistics')}>
          <StatsPage />
        </MembersOnly>
      )
      break
    case 'notifications':
      page = __ACCOUNTS__ && (
        <MembersOnly title={t('Notifications')}>
          <NotificationsPage />
        </MembersOnly>
      )
      break
    case 'payments':
      page = __ACCOUNTS__ && (
        <MembersOnly title={t('Open payments')}>
          <PaymentsPage />
        </MembersOnly>
      )
      break
    case 'save':
      page = __ACCOUNTS__ && (
        <MembersOnly title={t('Save to my account')}>
          <SavePage key={address} />
        </MembersOnly>
      )
      break
    case 'claims':
      page = __ACCOUNTS__ && (
        <MembersOnly title={t('Wagers and predictions')}>
          <ClaimsPage key={address} />
        </MembersOnly>
      )
      break
    case 'claim':
      page = __ACCOUNTS__ && (
        <MembersOnly title={t('Prediction')}>
          <ClaimPage
            key={address}
            id={claimIdFromPath(window.location.pathname, BASE)!}
            onLoaded={announceLate}
          />
        </MembersOnly>
      )
      break
    default:
      page = <NotFound />
  }

  return (
    // Another language is another page: what is typed is in the drafts
    <div key={language} className="bg-sun flex min-h-dvh flex-col">
      {__ACCOUNTS__ && <SessionBanner current={route} />}
      <div className="site flex flex-1 flex-col">
        <header>
          <TopBar current={route} parent={PARENTS[route]} slotRef={setSlot}>
            {__ACCOUNTS__ ? (
              <AccountBar current={route} pages={TOOLS} />
            ) : (
              <SiteMenu current={route} groups={[TOOLS]} />
            )}
          </TopBar>
        </header>
        <TopBarSlot value={slot}>
          <main
            ref={mainRef}
            className={`flex-1 rounded-t-[1.75rem] bg-white lg:rounded-none ${route === 'claim' ? 'flex flex-col' : ''}`}
          >
            {page}
          </main>
        </TopBarSlot>
      </div>
      {__ACCOUNTS__ ? <AccountEnd current={route} /> : <Footer />}
      <div role="status" ref={statusRef} className="sr-only" />
    </div>
  )
}

export default Site
