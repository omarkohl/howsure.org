import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  delayed,
  heading,
  logIn,
  inAnotherTab,
  NOT_LOGGED_IN,
  ok,
  OMAR,
  refused,
  senders,
  sent,
  server,
  startFakeServer,
  STORED,
  visit,
  BAANI,
  remember,
} from '../test/fakeServer'
import { keepOnDevice } from './drafts'

const nav = () => screen.getByRole('navigation', { name: 'Main' })
const navLinks = () =>
  within(nav())
    .getAllByRole('link')
    .map(link => link.textContent)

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

describe('with accounts', () => {
  beforeEach(startFakeServer)

  describe('logged out', () => {
    it('adds "Log in" to the navigation and asks the server nothing', async () => {
      await visit('/')
      expect(navLinks()).toEqual([
        'Home',
        'Wager Calculator',
        'How sure are you?',
        'Good thinking',
        'Log in',
      ])
      expect(within(nav()).getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login')
      expect(await heading('Betting is a tax on bullshit')).toBeVisible()
      expect(screen.queryByRole('link', { name: 'Calculator without saving' })).toBeNull()
      expect(fetch).not.toHaveBeenCalled()
    })

    it('sends to the login from the account page', async () => {
      await visit('/account')
      expect(await screen.findByText(/you are not logged in/i)).toBeVisible()
    })
  })

  describe('login', () => {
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

    it('leads whoever is logged in already to the start page', async () => {
      logIn()
      await visit('/login')
      expect(await heading('Hello, omar')).toBeVisible()
      expect(window.location.pathname).toBe('/')
    })

    it('asks for a username after the first login', async () => {
      server['POST /api/login'] = ok({ confirmation: 'ID' })
      server['POST /api/login/confirm'] = ok({ ...OMAR, username: null })
      server['PATCH /api/me'] = refused(409, 'username_taken', 'This name is taken.')
      await visit('/login')
      await askForMail()
      await enterCode('123456')

      expect(await heading('Choose a username')).toBeVisible()
      const field = screen.getByRole('textbox', { name: 'Username' })
      expect(field).toHaveFocus()
      await userEvent.type(field, 'Omar')
      expect(field).toHaveValue('omar')
      await userEvent.click(screen.getByRole('button', { name: 'Save' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('This name is taken.')

      server['PATCH /api/me'] = ok({ ...OMAR, username: 'omar2', displayName: 'Bob' })
      await userEvent.type(field, '2')
      await userEvent.type(screen.getByRole('textbox', { name: /^Your name/ }), ' Bob ')
      await userEvent.click(screen.getByRole('button', { name: 'Save' }))
      expect(await heading('Hello, Bob')).toBeVisible()
      expect(sent('PATCH /api/me')).toEqual([
        { username: 'omar' },
        { username: 'omar2', displayName: 'Bob' },
      ])
    })

    it('does not give the username to another new account', async () => {
      server['GET /api/me'] = ok({ ...OMAR, username: null })
      await visit('/login')
      expect(await screen.findByText(/^You are logged in as/)).toHaveTextContent(OMAR.email)
      // In another tab, somebody else logs in for the first time
      server['PATCH /api/me'] = refused(409, 'other_account')
      server['GET /api/me'] = ok({ ...BAANI, username: null })
      await userEvent.type(screen.getByRole('textbox', { name: 'Username' }), 'omar')
      await userEvent.click(screen.getByRole('button', { name: 'Save' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('Message of other_account')
      expect(screen.getByText(/^You are logged in as/)).toHaveTextContent('baani@example.org')
      expect(senders('PATCH /api/me')).toEqual([OMAR.key])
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

    it('keeps waiting for the code after a reload also if the session has ended', async () => {
      logIn()
      const { answer, arrive } = delayed(
        { error: { code: 'not_logged_in', message: 'You are not logged in.' } },
        401
      )
      server['GET /api/me'] = answer
      localStorage.setItem(
        'howsure.login',
        JSON.stringify({ confirmation: 'ID', email: 'omar@example.org', sentAt: Date.now() })
      )
      await visit('/login')
      await arrive()
      expect(await heading('Look into your mail')).toBeVisible()
      expect(window.location.pathname).toBe('/login')
    })

    it('does not wait for a server that hangs to lead on who is logged in', async () => {
      logIn()
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      server['GET /api/me'] = delayed(OMAR).answer
      await visit('/login')
      expect(screen.queryByRole('textbox')).toBeNull()
      await act(() => vi.advanceTimersByTimeAsync(3100))
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Hello, omar')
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
      // One that is not complete costs no try
      await userEvent.click(await screen.findByRole('button', { name: 'Log in' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('Enter the 6 digits')
      expect(sent('POST /api/login/confirm')).toEqual([])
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
      remember(BAANI)
      server['GET /api/me'] = ok(BAANI)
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
      remember(OMAR)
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
      remember(OMAR)
      server['GET /api/me'] = ok(OMAR)
    })

    it('has a menu with every page, for narrow screens', async () => {
      server['GET /api/claims?kind=wagers'] = ok({ claims: [] })
      await visit('/')
      const menu = await screen.findByRole('button', { name: 'Menu' })
      const inMenu = () => within(screen.getByRole('list', { name: 'All pages' }))
      await userEvent.click(menu)
      expect(
        inMenu()
          .getAllByRole('link')
          .map(link => link.textContent)
      ).toEqual([
        'Home',
        'My predictions',
        'My wagers',
        'My groups',
        'Open payments',
        'My statistics',
        'Good thinking',
        'Account',
      ])
      expect(inMenu().getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
      await userEvent.keyboard('{Escape}')
      expect(menu).toHaveFocus()
      expect(menu).toHaveAttribute('aria-expanded', 'false')

      await userEvent.click(menu)
      await userEvent.click(inMenu().getByRole('link', { name: 'My wagers' }))
      expect(await heading('My wagers')).toHaveFocus()
      expect(screen.queryByRole('list', { name: 'All pages' })).toBeNull()

      // The present page again: only the menu goes
      await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
      expect(inMenu().getByRole('link', { current: 'page' })).toHaveTextContent('My wagers')
      await userEvent.click(inMenu().getByRole('link', { name: 'My wagers' }))
      expect(screen.queryByRole('list', { name: 'All pages' })).toBeNull()
    })

    describe.each([
      ['on a wide screen', 'Account of omar'],
      ['on a narrow screen', 'Menu'],
    ])('the menu %s', (_, name) => {
      const open = async () => userEvent.click(await screen.findByRole('button', { name }))
      const logOut = () => userEvent.click(screen.getByRole('button', { name: 'Log out' }))

      it('logs out', async () => {
        server['POST /api/logout'] = 'offline'
        await visit('/')
        await waitFor(() => expect(sent('GET /api/me')).toHaveLength(1))
        await open()
        await logOut()
        expect(await screen.findByRole('alert')).toHaveTextContent(/cannot be reached/)

        server['POST /api/logout'] = { status: 204 }
        await logOut()
        expect(await heading('Betting is a tax on bullshit')).toBeVisible()
        expect(navLinks()).toContain('Log in')
        expect(localStorage.getItem(STORED)).toBeNull()
        expect(sent('POST /api/logout')).toEqual([{ all: false }, { all: false }])
      })

      it('shows first what would be lost', async () => {
        keepOnDevice(OMAR.key, { key: 'k', text: 'It rains' } as { key: string })
        await visit('/')
        await open()
        await logOut()
        expect(await heading('Account')).toHaveFocus()
        expect(await screen.findByRole('region', { name: 'Not saved yet' })).toHaveTextContent(
          /Logging out deletes this.*It rains/
        )
        expect(sent('POST /api/logout')).toEqual([])
      })
    })

    it('leads to the account from the menu', async () => {
      await visit('/')
      await userEvent.click(await screen.findByRole('button', { name: 'Account of omar' }))
      const main = within(screen.getByRole('navigation', { name: 'Main' }))
      await userEvent.click(main.getByRole('link', { name: 'Account' }))
      expect(await heading('Account')).toHaveFocus()
      expect(main.queryByRole('link', { name: 'Account' })).toBeNull()
    })

    it('shows the navigation for the account before the server answers', async () => {
      server['GET /api/me'] = 'offline'
      await visit('/')
      expect(navLinks()).toEqual(['Home', 'Predictions', 'Wagers', 'Groups', 'Stats', 'New'])
      const more = within(screen.getByRole('navigation', { name: 'More' }))
      expect(more.getAllByRole('link').map(link => link.getAttribute('href'))).toEqual([
        '/account',
        '/elicit',
        '/learn',
        expect.stringMatching(/^\/wager#v=2&/), // without the hash, it would lead to "New"
        '/privacy',
      ])
      expect(await heading('Hello, omar')).toBeVisible()
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('shows the account', async () => {
      await visit('/account')
      expect(await screen.findByText('omar@example.org')).toBeVisible()
      expect(screen.getByText('omar', { selector: 'dd, dd *' })).toBeVisible()
      await waitFor(() => expect(document.title).toBe('Account – HowSure Tools'))
    })

    it.each([
      ['Log out', { all: false }],
      ['Log out on all devices', { all: true }],
    ])('%s', async (name, body) => {
      server['POST /api/logout'] = 'offline'
      await visit('/account')
      await userEvent.click(await screen.findByRole('button', { name }))
      expect(await screen.findByRole('alert')).toHaveTextContent(/cannot be reached/)
      expect(navLinks()).toContain('New')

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
      expect(navLinks()).toContain('New')
      await userEvent.click(screen.getByRole('link', { name: 'Log in again' }))
      expect(await screen.findByRole('textbox', { name: 'Email address' })).toBeVisible()
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('does not believe an old answer that the session has ended', async () => {
      const { answer, arrive } = delayed(
        { error: { code: 'not_logged_in', message: 'You are not logged in.' } },
        401
      )
      server['GET /api/claims?kind=predictions'] = answer
      await visit('/claims')
      await waitFor(() => expect(sent('GET /api/me')).toHaveLength(1))
      await arrive()
      expect(await screen.findByRole('alert')).toHaveTextContent('You are not logged in.')
      expect(screen.queryByText(/session has ended/)).toBeNull()
    })

    it('does not end a new session with an answer from before the login', async () => {
      server['GET /api/me'] = NOT_LOGGED_IN
      server['POST /api/login'] = ok({ confirmation: 'ID' })
      server['POST /api/login/confirm'] = ok(OMAR)
      await visit('/')
      const again = await screen.findByRole('link', { name: 'Log in again' })
      const { answer, arrive } = delayed(
        { error: { code: 'not_logged_in', message: 'You are not logged in.' } },
        401
      )
      server['GET /api/me'] = answer
      await userEvent.click(again)
      await askForMail()
      await enterCode('123456')
      await waitFor(() => expect(sent('POST /api/login/confirm')).toHaveLength(1))
      await arrive()
      expect(await heading('Hello, omar')).toBeVisible()
      expect(screen.queryByText(/session has ended/)).toBeNull()
    })

    it('goes on without a word when the session is back', async () => {
      server['GET /api/me'] = NOT_LOGGED_IN
      await visit('/')
      expect(await screen.findByRole('alert')).toHaveTextContent('Your session has ended')
      // The same user logs in in another tab, which changes nothing in the storage
      server['GET /api/claims?kind=predictions'] = ok({ claims: [] })
      await userEvent.click(within(nav()).getByRole('link', { name: 'Predictions' }))
      expect(await screen.findByText(/^You have no open predictions/)).toBeVisible()
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('says who is logged in until the user has read it, also on the account page', async () => {
      await visit('/account')
      expect(await screen.findByText(OMAR.email)).toBeVisible()
      server['GET /api/me'] = ok(BAANI)
      inAnotherTab(BAANI)
      expect(await screen.findByText('baani@example.org')).toBeVisible()
      expect(screen.queryByText(OMAR.email)).toBeNull()
      expect(screen.getByRole('alert')).toHaveTextContent('logged in as baani now')
      await userEvent.click(screen.getByRole('button', { name: 'OK' }))
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('ignores an old answer about who is logged in', async () => {
      const { answer, arrive } = delayed(OMAR)
      server['GET /api/me'] = answer
      await visit('/')
      inAnotherTab(BAANI)
      expect(await heading('Hello, baani')).toBeVisible()
      await arrive()
      expect(await heading('Hello, baani')).toBeVisible()
      expect(localStorage.getItem(STORED)).toContain('baani')
    })

    it('does not believe an old answer that there is a session', async () => {
      const { answer, arrive } = delayed(OMAR)
      server['GET /api/me'] = answer
      server['GET /api/claims?kind=predictions'] = NOT_LOGGED_IN
      await visit('/')
      await waitFor(() => expect(sent('GET /api/me')).toHaveLength(1))
      await userEvent.click(within(nav()).getByRole('link', { name: 'Predictions' }))
      expect(await screen.findByText(/session has ended/)).toBeVisible()
      await arrive()
      expect(screen.getByText(/session has ended/)).toBeVisible()
    })

    it('follows a logout in another tab', async () => {
      await visit('/')
      expect(await heading('Hello, omar')).toBeVisible()
      inAnotherTab(null)
      await waitFor(() => expect(navLinks()).toContain('Log in'))
      expect(screen.queryByRole('alert')).toBeNull()
    })
  })
})

describe('the static build', () => {
  it('has no login, no account and asks no server', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    remember(OMAR)
    for (const url of ['/', '/login', '/account', '/new', '/claims', '/claims/abc']) {
      const { unmount } = await visit(url)
      expect(navLinks()).toEqual(['Home', 'Wager Calculator', 'How sure are you?', 'Good thinking'])
      expect(screen.queryByText(/log in|hello/i)).toBeNull()
      if (url !== '/')
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Page not found')
      unmount()
    }
    expect(fetch).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
