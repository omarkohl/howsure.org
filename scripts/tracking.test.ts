import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ROUTE_CHANGE_EVENT } from '../src/routeTable'
import { COUNTER_PLACE, trackingScript, trackingTags } from './tracking'

const TOKEN = 'QXWERTZTOKEN'
const CLAIM_ID = 'k3jxsecretid'
const CLAIM = 'Jane and Bo split up'

describe('trackingScript', () => {
  let count: ReturnType<typeof vi.fn>
  let listeners: [string, EventListener][]

  /** Runs the script like the page would. */
  function start(basePath: string, accounts: boolean) {
    const add = vi.spyOn(window, 'addEventListener')
    new Function(trackingScript(basePath, accounts))()
    listeners = add.mock.calls as [string, EventListener][]
    add.mockRestore()
    vi.stubGlobal('goatcounter', { count })
    window.dispatchEvent(new Event('load'))
  }

  function open(url: string) {
    window.history.pushState(null, '', url)
    window.dispatchEvent(new Event(ROUTE_CHANGE_EVENT))
  }

  const counted = () => count.mock.calls.map(([data]) => data.path)

  beforeEach(() => {
    count = vi.fn()
    listeners = []
    window.history.replaceState(null, '', '/')
  })

  afterEach(() => {
    listeners.forEach(([type, listener]) => window.removeEventListener(type, listener))
    vi.unstubAllGlobals()
  })

  it('counts each page once, also after a navigation', () => {
    start('/', false)
    open('/wager')
    open('/wager#v=2&c=x')
    open('/elicit/')
    open('/wager#faq=brier')
    expect(counted()).toEqual(['/', '/wager', '/elicit', '/faq/brier'])
  })

  it('counts below a base path', () => {
    start('/app/', false)
    open('/app/wager')
    expect(counted()).toEqual(['/not-found', '/wager'])
  })

  it('counts everything unknown as one page', () => {
    start('/', false)
    open('/login')
    open(`/wagers/${CLAIM_ID}`)
    open(`/${CLAIM}`)
    expect(counted()).toEqual(['/', '/not-found'])
  })

  it('counts the pages of the accounts, all claims as one', () => {
    start('/', true)
    open('/login')
    open('/account')
    open('/new')
    open(`/wagers/${CLAIM_ID}`)
    open('/wagers/another')
    open('/wagers?kind=wagers')
    open('/groups')
    open('/groups/ABCDEFGH')
    open('/groups/another/')
    open(`/groups/join#${TOKEN}`)
    open(`/public/${TOKEN}`)
    open('/stats')
    open('/payments')
    open('/reminders')
    open('/join')
    open('/invitations')
    open('/results')
    expect(counted()).toEqual([
      ...[
        '/',
        '/login',
        '/account',
        '/new',
        '/wagers',
        '/groups',
        '/groups/join',
        '/public',
        '/stats',
        '/payments',
        '/reminders',
        '/join',
      ],
      ...['/invitations', '/results'],
    ])
  })

  it('never sends a claim, its id or a login link', () => {
    document.title = `${CLAIM} – Wager Calculator`
    start('/', true)
    for (const url of [
      `/wager#v=2&c=${encodeURIComponent(CLAIM)}`,
      `/wager#faq=${encodeURIComponent(CLAIM)}`,
      `/login#${TOKEN}`,
      `/reminders#${TOKEN}`,
      `/join#${TOKEN}`,
      `/groups/join#${TOKEN}`,
      `/groups/${CLAIM_ID}`,
      `/groups/${CLAIM_ID}/`,
      `/groups/${CLAIM_ID}/${CLAIM_ID}`,
      `/groups/join/${CLAIM_ID}`,
      `/invitations#${TOKEN}`,
      `/results#${TOKEN}`,
      `/wagers/${CLAIM_ID}`,
      `/wagers/${CLAIM_ID}/`,
      `/wagers/${CLAIM_ID}/rounds`,
      `/wagers//${CLAIM_ID}`,
      `/${CLAIM_ID}`,
    ]) {
      open(url)
    }
    expect(count).toHaveBeenCalled()
    for (const [data] of count.mock.calls) {
      // The path and title are all that is given: without the title, GoatCounter takes the tab's
      expect(data).toEqual({ path: data.path, title: data.path })
      expect([
        ...['/', '/wager', '/login', '/reminders', '/join', '/wagers', '/not-found'],
        ...['/invitations', '/results', '/groups', '/groups/join'],
      ]).toContain(data.path)
    }
  })
})

// Without the settings of the first script, count.js counts by itself, with the whole path
it('has its script in the page, so that count.js never runs without it', () => {
  const tags = trackingTags('/', true, COUNTER_PLACE)
  expect(tags).toContain(`<script>${trackingScript('/', true)}</script>`)
  expect(tags).toContain('data-goatcounter="https://{{GOATCOUNTER_SITE}}.goatcounter.com/count"')
  expect(tags.match(/ src="[^"]*"/g)).toEqual([' src="/count.js"'])
})
