import { useEffect, useRef, useState, type ReactNode } from 'react'
import App from './App'
import Link from './Link'
import { watchAccount } from './account/account'
import AccountPage from './account/AccountPage'
import LoginPage from './account/LoginPage'
import { AccountNav, CalculatorLink, SessionBanner, StartPage } from './account/shell'
import Footer from './components/Footer'
import ElicitPage from './components/elicit/ElicitPage'
import { ROUTE_CHANGE_EVENT } from './routeTable'
import { legacyRedirect, routeFromPath, type RouteId } from './routes'

const BASE = import.meta.env.BASE_URL

function currentRoute(): RouteId {
  return routeFromPath(window.location.pathname, BASE)
}

function Landing() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-['Space_Grotesk'] text-3xl font-bold text-gray-900">
        Betting is a tax on bullshit
      </h1>
      <ul className="mt-6 space-y-3">
        <li>
          <Link to="wager">Wager Calculator</Link>
          <p className="text-sm text-gray-600">
            Settle a friendly wager fairly, whatever each side believes.
          </p>
        </li>
        <li>
          <Link to="elicit">How sure are you?</Link>
          <p className="text-sm text-gray-600">
            Put a number on how likely you think something is, by comparing it with a spinner or a
            draw of balls.
          </p>
        </li>
      </ul>
    </div>
  )
}

function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Page not found</h1>
      <p className="mt-2 text-gray-700">
        There is nothing at this address. <Link to="landing">Go to the home page</Link>.
      </p>
    </div>
  )
}

const SITE_NAME = 'HowSure Tools'

/** Tab title of the routes that do not set their own (the calculator shows its claim). */
function titleFor(route: RouteId): string {
  if (__ACCOUNTS__ && route === 'login') return `Log in – ${SITE_NAME}`
  if (__ACCOUNTS__ && route === 'account') return `Account – ${SITE_NAME}`
  switch (route) {
    case 'elicit':
      return `How sure are you? – ${SITE_NAME}`
    case 'claim':
    case 'notFound':
      return `Page not found – ${SITE_NAME}`
    case 'landing':
      return `Home – ${SITE_NAME}`
    default:
      return SITE_NAME
  }
}

function Header({ current }: { current: RouteId }) {
  const links = (
    <>
      <Link to="landing" current={current}>
        Home
      </Link>
      <Link to="wager" current={current}>
        Wager Calculator
      </Link>
      <Link to="elicit" current={current}>
        How sure are you?
      </Link>
    </>
  )
  return (
    <header className="border-b border-gray-200 bg-white">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-4xl flex-wrap gap-x-6 gap-y-1 px-4 py-2 text-sm sm:px-6 lg:px-8"
      >
        {__ACCOUNTS__ ? <AccountNav current={current}>{links}</AccountNav> : links}
      </nav>
    </header>
  )
}

function Site() {
  const [route, setRoute] = useState<RouteId>(() => {
    // Old links keep the wager at the landing path: move them without a reload
    const target = legacyRedirect(window.location.pathname, window.location.hash, BASE)
    if (target) window.history.replaceState(null, '', target)
    return currentRoute()
  })

  useEffect(() => {
    const sync = () => setRoute(currentRoute())
    window.addEventListener('popstate', sync)
    window.addEventListener(ROUTE_CHANGE_EVENT, sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener(ROUTE_CHANGE_EVENT, sync)
    }
  }, [])

  useEffect(() => {
    if (__ACCOUNTS__) return watchAccount()
  }, [])

  const mainRef = useRef<HTMLElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)
  const isFirstRender = useRef(true)

  // The calculator titles the tab with its claim; the other routes get a fixed title
  useEffect(() => {
    if (route !== 'wager') document.title = titleFor(route)
  }, [route])

  // After a navigation, send keyboard and screen reader users to the new page
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const heading = mainRef.current?.querySelector('h1')
    if (!heading) return
    heading.tabIndex = -1
    heading.focus()
    // Written to the DOM directly: a state update here would only re-render the same text
    if (statusRef.current) statusRef.current.textContent = heading.textContent
  }, [route])

  let page: ReactNode
  switch (route) {
    case 'wager':
      page = <App />
      break
    case 'elicit':
      page = <ElicitPage />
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
    case 'account':
      page = __ACCOUNTS__ && <AccountPage />
      break
    default:
      page = <NotFound />
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Header current={route} />
      {__ACCOUNTS__ && <SessionBanner current={route} />}
      <main ref={mainRef} className="flex-1">
        {page}
      </main>
      <Footer commitDate={__COMMIT_DATE__} commitHash={__COMMIT_HASH__} repoUrl={__REPO_URL__}>
        {__ACCOUNTS__ && <CalculatorLink />}
      </Footer>
      <div role="status" ref={statusRef} className="sr-only" />
    </div>
  )
}

export default Site
