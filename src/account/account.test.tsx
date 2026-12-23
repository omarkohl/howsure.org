import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Answer = { status: number; body?: unknown } | 'offline'

const ok = (body: unknown): Answer => ({ status: 200, body })
const refused = (status: number, code: string, message = `Message of ${code}`): Answer => ({
  status,
  body: { error: { code, message } },
})

const OMAR = { username: 'omar', email: 'omar@example.org' }
const NOT_LOGGED_IN = refused(401, 'not_logged_in')

/** Answers for "METHOD /path"; a test changes them as it goes. */
let server: Record<string, Answer>
let requests: { request: string; body: unknown }[]

const sent = (request: string) => requests.filter(r => r.request === request).map(r => r.body)

const STORED = 'howsure.account'

/** Opens the page anew, as after a reload: only localStorage remains. */
async function visit(url: string) {
  window.history.replaceState(null, '', url)
  vi.resetModules()
  const { default: Site } = await import('../Site')
  return render(<Site />)
}

const nav = () => screen.getByRole('navigation', { name: 'Main' })
const navLinks = () =>
  within(nav())
    .getAllByRole('link')
    .map(link => link.textContent)

const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })

describe('with accounts', () => {
  beforeEach(() => {
    vi.stubGlobal('__ACCOUNTS__', true)
    server = { 'GET /api/me': NOT_LOGGED_IN }
    requests = []
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      const request = `${init.method} ${url}`
      requests.push({ request, body: init.body ? JSON.parse(init.body as string) : undefined })
      const answer = server[request]
      if (!answer) throw new Error(`the test has no answer to ${request}`)
      if (answer === 'offline') throw new TypeError('Failed to fetch')
      return new Response(answer.body === undefined ? null : JSON.stringify(answer.body), {
        status: answer.status,
      })
    })
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('logged out', () => {
    it('adds "Log in" to the navigation and asks the server nothing', async () => {
      await visit('/')
      expect(navLinks()).toEqual(['Home', 'Wager Calculator', 'How sure are you?', 'Log in'])
      expect(within(nav()).getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login')
      expect(await heading('Betting is a tax on bullshit')).toBeVisible()
      expect(screen.queryByRole('link', { name: 'Calculator without saving' })).toBeNull()
      expect(requests).toEqual([])
    })

    it('sends to the login from the account page', async () => {
      await visit('/account')
      expect(await screen.findByText(/you are not logged in/i)).toBeVisible()
    })
  })

  describe('login', () => {
    const askForMail = async (address = 'omar@example.org') => {
      await userEvent.type(await screen.findByRole('textbox', { name: 'Email address' }), address)
      await userEvent.click(screen.getByRole('button', { name: 'Send mail' }))
    }

    const enterCode = async (code: string) => {
      const field = await screen.findByRole('textbox', { name: 'Code' })
      await userEvent.clear(field)
      await userEvent.type(field, code)
      await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    }

    it('takes the code from the mail and opens the start page', async () => {
      server['POST /api/login'] = ok({ confirmation: 'ID' })
      server['POST /api/login/confirm'] = ok(OMAR)
      await visit('/login')
      await askForMail(' omar@example.org ')
      expect(await heading('Look into your mail')).toBeVisible()
      expect(screen.getByText('omar@example.org')).toBeVisible()
      expect(screen.getByRole('textbox', { name: 'Code' })).toHaveFocus()
      await enterCode('123 456')

      expect(await heading('Hello, omar')).toHaveFocus()
      expect(window.location.pathname).toBe('/')
      expect(sent('POST /api/login')).toEqual([{ email: 'omar@example.org' }])
      expect(sent('POST /api/login/confirm')).toEqual([{ confirmation: 'ID', code: '123456' }])
    })

    it('asks for a username after the first login', async () => {
      server['POST /api/login'] = ok({ confirmation: 'ID' })
      server['POST /api/login/confirm'] = ok({ ...OMAR, username: null })
      server['PATCH /api/me'] = refused(409, 'username_taken', 'Somebody else has this name.')
      await visit('/login')
      await askForMail()
      await enterCode('123456')

      expect(await heading('Choose a username')).toBeVisible()
      const field = screen.getByRole('textbox', { name: 'Username' })
      expect(field).toHaveFocus()
      await userEvent.type(field, 'Omar')
      expect(field).toHaveValue('omar')
      await userEvent.click(screen.getByRole('button', { name: 'Save' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('Somebody else has this name.')

      server['PATCH /api/me'] = ok({ ...OMAR, username: 'omar2' })
      await userEvent.type(field, '2')
      await userEvent.click(screen.getByRole('button', { name: 'Save' }))
      expect(await heading('Hello, omar2')).toBeVisible()
      expect(sent('PATCH /api/me')).toEqual([{ username: 'omar' }, { username: 'omar2' }])
    })

    it('goes on with the username after a reload', async () => {
      server['GET /api/me'] = ok({ ...OMAR, username: null })
      await visit('/login')
      expect(await heading('Choose a username')).toBeVisible()
    })

    it('keeps waiting for the code after a reload, but not for longer than it works', async () => {
      localStorage.setItem(
        'howsure.login',
        JSON.stringify({ confirmation: 'ID', email: 'omar@example.org', sentAt: Date.now() })
      )
      await visit('/login')
      expect(await heading('Look into your mail')).toBeVisible()
    })

    it('forgets a mail that is too old', async () => {
      localStorage.setItem(
        'howsure.login',
        JSON.stringify({
          confirmation: 'ID',
          email: 'omar@example.org',
          sentAt: Date.now() - 15 * 60 * 1000,
        })
      )
      await visit('/login')
      expect(await heading('Log in')).toBeVisible()
      expect(localStorage.getItem('howsure.login')).toBeNull()
    })

    it('says what is wrong with an address or that the server cannot be reached', async () => {
      server['POST /api/login'] = refused(400, 'invalid_address', 'This is not an email address.')
      await visit('/login')
      await askForMail('omar@')
      expect(await screen.findByRole('alert')).toHaveTextContent('This is not an email address.')
      server['POST /api/login'] = 'offline'
      await askForMail('example.org')
      expect(await screen.findByText(/the server cannot be reached/i)).toBeVisible()
      expect(screen.getByRole('textbox', { name: 'Email address' })).toHaveValue('omar@example.org')
    })

    it('lets the user try a wrong code again, and start again when it is over', async () => {
      server['POST /api/login'] = ok({ confirmation: 'ID' })
      server['POST /api/login/confirm'] = refused(400, 'wrong_code')
      await visit('/login')
      await askForMail()
      await enterCode('111111')
      expect(await screen.findByRole('alert')).toHaveTextContent('Message of wrong_code')

      server['POST /api/login/confirm'] = refused(410, 'confirmation_over')
      await enterCode('222222')
      expect(await heading('Log in')).toBeVisible()
      expect(screen.getByRole('alert')).toHaveTextContent('Message of confirmation_over')
      expect(screen.getByRole('textbox', { name: 'Email address' })).toHaveValue('omar@example.org')
    })

    it('keeps the last code while another mail is asked for', async () => {
      server['POST /api/login'] = ok({ confirmation: 'ID' })
      server['POST /api/login/confirm'] = ok(OMAR)
      await visit('/login')
      await askForMail()
      await userEvent.click(await screen.findByRole('button', { name: /send again/i }))
      server['POST /api/login'] = refused(429, 'too_many_mails')
      await userEvent.click(await screen.findByRole('button', { name: 'Send mail' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('Message of too_many_mails')
      await userEvent.click(screen.getByRole('button', { name: 'Enter the code of the last mail' }))
      await enterCode('123456')
      expect(await heading('Hello, omar')).toBeVisible()
    })

    it('logs in with the link only after a click, and takes the token out of the address', async () => {
      server['POST /api/login/lookup'] = ok({ email: OMAR.email })
      server['POST /api/login/confirm'] = ok(OMAR)
      await visit('/login#TOKEN')
      expect(window.location.href).toMatch(/\/login$/)
      expect(await screen.findByText('You opened the link from your mail.')).toBeVisible()
      await userEvent.click(
        await screen.findByRole('button', { name: 'Log in as omar@example.org' })
      )
      expect(await heading('Hello, omar')).toBeVisible()
      expect(sent('POST /api/login/lookup')[0]).toEqual({ token: 'TOKEN' })
      expect(sent('POST /api/login/confirm')).toEqual([{ token: 'TOKEN' }])
    })

    it('does not log in before the click, nor offer it before it knows whose link it is', async () => {
      server['POST /api/login/lookup'] = 'offline'
      await visit('/login#TOKEN')
      expect(await screen.findByRole('alert')).toHaveTextContent(/cannot be reached/)
      expect(screen.queryByRole('button', { name: /log in/i })).toBeNull()

      server['POST /api/login/lookup'] = ok({ email: OMAR.email })
      await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
      expect(
        await screen.findByRole('button', { name: 'Log in as omar@example.org' })
      ).toBeVisible()
      expect(screen.queryByText(/you are logged in as/i)).toBeNull()
      expect(sent('POST /api/login/confirm')).toEqual([])
    })

    it('warns before a link replaces the login of somebody else', async () => {
      localStorage.setItem(STORED, 'baani')
      server['GET /api/me'] = ok({ username: 'baani', email: 'baani@example.org' })
      server['POST /api/login/lookup'] = ok({ email: OMAR.email })
      await visit('/login#TOKEN')
      expect(await screen.findByText(/you are logged in as/i)).toHaveTextContent(
        'You are logged in as baani now.'
      )
      expect(screen.getByRole('button', { name: 'Log in as omar@example.org' })).toBeVisible()
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
      expect(await heading('Hello, baani')).toBeVisible()
      expect(sent('POST /api/login/confirm')).toEqual([])
    })

    it('does not warn about the own login', async () => {
      localStorage.setItem(STORED, 'omar')
      server['GET /api/me'] = ok(OMAR)
      server['POST /api/login/lookup'] = ok({ email: OMAR.email })
      await visit('/login#TOKEN')
      expect(
        await screen.findByRole('button', { name: 'Log in as omar@example.org' })
      ).toBeVisible()
      expect(screen.queryByText(/you are logged in as/i)).toBeNull()
    })

    it('takes a link that is opened while the login page is open', async () => {
      server['POST /api/login/lookup'] = ok({ email: OMAR.email })
      await visit('/login')
      expect(await screen.findByRole('textbox', { name: 'Email address' })).toBeVisible()
      window.location.hash = '#TOKEN'
      expect(await screen.findByText('You opened the link from your mail.')).toBeVisible()
      expect(window.location.hash).toBe('')
    })

    it.each(['lookup', 'confirm'])('says that a link is over (%s)', async request => {
      server['POST /api/login/lookup'] = ok({ email: OMAR.email })
      server[`POST /api/login/${request}`] = refused(410, 'confirmation_over')
      await visit('/login#TOKEN')
      if (request === 'confirm')
        await userEvent.click(await screen.findByRole('button', { name: /^Log in as/ }))
      expect(await screen.findByRole('alert')).toHaveTextContent('Message of confirmation_over')
      expect(screen.getByRole('textbox', { name: 'Email address' })).toBeVisible()
    })

    it('does not ask somebody who is logged in already', async () => {
      server['GET /api/me'] = ok(OMAR)
      await visit('/login')
      expect(await heading('Hello, omar')).toBeVisible()
      expect(window.location.pathname).toBe('/')
    })
  })

  describe('logged in', () => {
    beforeEach(() => {
      localStorage.setItem(STORED, 'omar')
      server['GET /api/me'] = ok(OMAR)
    })

    it('shows the navigation for the account before the server answers', async () => {
      server['GET /api/me'] = 'offline'
      await visit('/')
      expect(navLinks()).toEqual(['Home', 'How sure are you?', 'Account'])
      expect(
        within(screen.getByRole('contentinfo')).getByRole('link', {
          name: 'Calculator without saving',
        })
      ).toHaveAttribute('href', '/wager')
      expect(await heading('Hello, omar')).toBeVisible()
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('shows the account', async () => {
      await visit('/account')
      expect(await screen.findByText('omar@example.org')).toBeVisible()
      expect(screen.getByText('omar')).toBeVisible()
      expect(document.title).toBe('Account – HowSure Tools')
    })

    it.each([
      ['Log out', { all: false }],
      ['Log out on all devices', { all: true }],
    ])('%s', async (name, body) => {
      server['POST /api/logout'] = 'offline'
      await visit('/account')
      await userEvent.click(await screen.findByRole('button', { name }))
      expect(await screen.findByRole('alert')).toHaveTextContent(/cannot be reached/)
      expect(navLinks()).toContain('Account')

      server['POST /api/logout'] = { status: 204 }
      await userEvent.click(screen.getByRole('button', { name }))
      expect(await heading('Betting is a tax on bullshit')).toBeVisible()
      expect(navLinks()).toContain('Log in')
      expect(localStorage.getItem(STORED)).toBeNull()
      expect(sent('POST /api/logout')).toEqual([body, body])
    })

    it('asks to log in again when the session has ended', async () => {
      server['GET /api/me'] = NOT_LOGGED_IN
      await visit('/')
      expect(await screen.findByRole('alert')).toHaveTextContent('Your session has ended')
      expect(navLinks()).toContain('Account')
      await userEvent.click(screen.getByRole('link', { name: 'Log in again' }))
      expect(await screen.findByRole('textbox', { name: 'Email address' })).toBeVisible()
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('follows a logout in another tab', async () => {
      await visit('/')
      expect(await heading('Hello, omar')).toBeVisible()
      localStorage.removeItem(STORED)
      act(() => {
        window.dispatchEvent(new StorageEvent('storage', { key: STORED }))
      })
      await waitFor(() => expect(navLinks()).toContain('Log in'))
    })
  })
})

describe('the static build', () => {
  it('has no login, no account and asks no server', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    localStorage.setItem(STORED, 'omar')
    for (const url of ['/', '/login', '/account', '/claims/abc']) {
      const { unmount } = await visit(url)
      expect(navLinks()).toEqual(['Home', 'Wager Calculator', 'How sure are you?'])
      expect(screen.queryByText(/log in|hello/i)).toBeNull()
      if (url !== '/')
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Page not found')
      unmount()
    }
    expect(fetch).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
