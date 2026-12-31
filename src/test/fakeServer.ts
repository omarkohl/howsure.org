import type { DateFormat } from '../account/dateFormat'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createElement } from 'react'
import { vi } from 'vitest'

/** For the unit tests: the whole site with a server that gives prepared answers. */

export type Answer = { status: number; body?: unknown; after?: Promise<void> } | 'offline'

export const ok = (body: unknown): Answer => ({ status: 200, body })
export const refused = (status: number, code: string, message = `Message of ${code}`): Answer => ({
  status,
  body: { error: { code, message } },
})

/** An answer that arrives only when the test says so. */
export function delayed(
  body: unknown,
  status = 200
): { answer: Answer; arrive: () => Promise<void> } {
  let arrive = () => {}
  const after = new Promise<void>(resolve => (arrive = resolve))
  return { answer: { status, body, after }, arrive: () => act(async () => arrive()) }
}

/** For a claim that is as it was created */
export const UNCHANGED = {
  ...{ version: 1, editedAt: null, editedMadeAt: null, atRisk: 0 },
  ...{ versions: [], logMovedTo: null, copyOf: null, askAgain: null },
}

export const OMAR = {
  key: 'key-of-omar',
  username: 'omar',
  displayName: null as string | null,
  email: 'omar@example.org',
  remindResult: true,
  mailInvitation: true,
  mailResult: true,
  language: 'en' as 'en' | 'de' | 'es' | 'fr' | 'pt' | null,
  stakes: null as string | null,
  amount: null as number | null,
  shortcuts: false,
  startsWithTable: false,
  dateFormat: 'auto' as DateFormat,
  admin: false,
}
export const BAANI = { ...OMAR, key: 'key-of-baani', username: 'baani', email: 'baani@example.org' }
export const NOT_LOGGED_IN = refused(401, 'not_logged_in')
export const STORED = 'howsure.account'

let connected = true

/** The browser notices that the connection is gone or back. */
export function connect(on: boolean) {
  connected = on
  act(() => void window.dispatchEvent(new Event(on ? 'online' : 'offline')))
}

/** The part of the Cache API that the app uses, which jsdom does not have. */
function fakeCaches() {
  const all = new Map<string, Map<string, Response>>()
  const pathOf = (asked: string | Request) =>
    typeof asked === 'string' ? asked : asked.url.replace(location.origin, '')
  return {
    open: async (name: string) => {
      const entries = all.get(name) ?? new Map<string, Response>()
      all.set(name, entries)
      return {
        put: async (url: string, response: Response) => void entries.set(url, response),
        match: async (asked: string | Request) => entries.get(pathOf(asked))?.clone(),
        keys: async () => [...entries.keys()].map(url => new Request(new URL(url, location.href))),
        delete: async (request: Request) => entries.delete(pathOf(request)),
      }
    },
    has: async (name: string) => all.has(name),
    keys: async () => [...all.keys()],
    delete: async (name: string) => all.delete(name),
  }
}

let width: number
/** Before a page opens: how wide the window is, in px. It is a phone otherwise. */
export const setWidth = (px: number) => (width = px)

const matchMedia = (query: string) => {
  const least = /^\(min-width: (\d+)rem\)$/.exec(query)
  return {
    matches: least !== null && width >= Number(least[1]) * 16,
    addEventListener: () => {},
    removeEventListener: () => {},
  }
}

/** Answers for "METHOD /path", also by what was sent; a test changes them as it goes. */
export let server: Record<string, Answer | ((body: unknown) => Answer)>
let requests: { request: string; body: unknown; account: string | undefined }[]

/** The bodies that were sent to "METHOD /path". */
export const sent = (request: string) =>
  requests.filter(r => r.request === request).map(r => r.body)

/** Whose page sent "METHOD /path" */
export const senders = (request: string) =>
  requests.filter(r => r.request === request).map(r => r.account)

/** For `beforeEach`. Returns the clean-up. */
export function startFakeServer() {
  vi.stubGlobal('__ACCOUNTS__', true)
  server = {
    'GET /api/me': NOT_LOGGED_IN,
    // Whatever a test has not opened is not there without a connection, unless it says so
    'GET /api/me/offline': refused(500, 'internal'),
    'GET /api/blocks': ok({ people: [] }),
    'GET /api/groups': ok({ groups: [] }),
    'GET /api/me/stats': ok({ claims: [] }),
    'GET /api/people': ok({ people: [] }),
    'GET /api/pictures': ok({ pictures: [] }),
    'GET /api/notifications': ok({ notifications: [] }),
    'GET /api/claims?kind=wagers': ok({ claims: [] }),
    'GET /api/claims?kind=predictions': ok({ claims: [] }),
    'GET /api/shared': ok({ groups: [] }),
    'GET /api/tasks': ok({
      invitations: [],
      groupInvitations: [],
      notices: [],
      rounds: [],
      proposals: [],
      results: [],
      latest: [],
      payments: { toGet: 0, toPay: 0, forOthers: 0 },
      hasClaims: true,
    }),
  }
  requests = []
  connected = true
  setWidth(390)
  vi.stubGlobal('matchMedia', matchMedia)
  vi.spyOn(navigator, 'onLine', 'get').mockImplementation(() => connected)
  vi.stubGlobal('caches', fakeCaches())
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      if (!connected) throw new TypeError('Failed to fetch')
      const request = `${init.method} ${url}`
      const body = init.body ? JSON.parse(init.body as string) : undefined
      requests.push({
        request,
        body,
        account: (init.headers as Record<string, string>)['X-Account'],
      })
      const prepared = server[request]
      if (!prepared) throw new Error(`the test has no answer to ${request}`)
      const answer = typeof prepared === 'function' ? prepared(body) : prepared
      if (answer === 'offline') throw new TypeError('Failed to fetch')
      await answer.after
      return new Response(answer.body === undefined ? null : JSON.stringify(answer.body), {
        status: answer.status,
      })
    })
  )
  localStorage.clear()
  sessionStorage.clear()
  return () => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    vi.useRealTimers()
  }
}

/** As the browser does after a login */
export const remember = ({ key, username, displayName }: typeof OMAR) =>
  localStorage.setItem(STORED, JSON.stringify({ key, username, displayName }))

export function logIn() {
  remember(OMAR)
  server['GET /api/me'] = ok(OMAR)
}

/** In the account, and so also in this browser */
export function turnOnShortcuts() {
  localStorage.setItem('howsure.shortcuts', 'on')
  server['GET /api/me'] = ok({ ...OMAR, shortcuts: true })
}

/** Somebody logs in or out in another tab. Pages that are not shown may miss that. */
export function inAnotherTab(me: typeof OMAR | null, noticed = true) {
  if (me) remember(me)
  else localStorage.removeItem(STORED)
  server['GET /api/me'] = me ? ok(me) : NOT_LOGGED_IN
  if (noticed) act(() => void window.dispatchEvent(new StorageEvent('storage', { key: STORED })))
}

/** Opens the page anew, as after a reload: only what the browser stores remains. */
export async function visit(url: string, state: unknown = null) {
  window.history.replaceState(state, '', url)
  vi.resetModules()
  const { default: Site } = await import('../Site')
  return render(createElement(Site))
}

export const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })

/** What is behind the own face, or behind the icon without an account */
export async function openMenu() {
  await userEvent.click(await screen.findByRole('button', { name: /^Menu/ }))
}

export async function goByMenu(name: string) {
  await openMenu()
  const bar = within(screen.getByRole('navigation', { name: 'Main' }))
  // An icon in the bar can lead there too
  const links = bar.getAllByRole('link', { name })
  await userEvent.click(links[links.length - 1])
}

/** Opens the list of what one can do now and then with a claim. A click on what is open would close it. */
export const openMore = async () => {
  const more = await screen.findByRole('button', { name: 'More' })
  if (more.getAttribute('aria-expanded') !== 'true') await userEvent.click(more)
}
/** Something from that list */
export const choose = async (name: string) => {
  await openMore()
  await userEvent.click(await screen.findByRole('button', { name }))
}
