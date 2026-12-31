import { act, cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BAANI,
  delayed,
  heading,
  inAnotherTab,
  logIn,
  NOT_LOGGED_IN,
  ok,
  OMAR,
  refused,
  remember,
  sent,
  server,
  startFakeServer,
  visit,
  goByMenu,
} from '../test/fakeServer'

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const field = (name: string) => screen.findByRole('textbox', { name })
const status = (text: RegExp) => screen.findByText(text, { selector: '[role=status] *' })

const NEW = 'new@example.org'
const CODE = { confirmation: 'ID', code: '123456' }

/** The keys of everything that is stored. */
const stored = () => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]

beforeEach(startFakeServer)

describe('the account page', () => {
  beforeEach(logIn)

  it('turns the reminder off and on', async () => {
    let me = OMAR
    server['PATCH /api/me'] = body => {
      me = { ...me, ...(body as object) }
      return ok(me)
    }
    await visit('/account')
    const reminder = await screen.findByRole('checkbox', { name: /^Send me a mail when the day/ })
    expect(reminder).toBeChecked()
    await userEvent.click(reminder)
    expect(await status(/^You get no mails about expected results any more/)).toBeVisible()
    expect(reminder).not.toBeChecked()
    expect(reminder).toHaveFocus()
    expect(sent('PATCH /api/me')).toEqual([{ remindResult: false }])

    server['PATCH /api/me'] = 'offline'
    await userEvent.click(reminder)
    expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
    expect(reminder).not.toBeChecked()
  })

  it('says nothing about the reminder until it knows it', async () => {
    server['GET /api/me'] = 'offline'
    await visit('/account')
    expect(await heading('Account')).toBeVisible()
    expect(screen.queryByRole('checkbox', { name: /mail/ })).toBeNull()
  })

  it('gives everything as a file', async () => {
    const files: { name: string; text: Promise<string> }[] = []
    let last: Blob
    vi.stubGlobal(
      'URL',
      Object.assign(URL, {
        createObjectURL: (blob: Blob) => {
          last = blob
          return 'blob:file'
        },
        revokeObjectURL: () => {},
      })
    )
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      files.push({ name: this.download, text: last.text() })
    })
    const everything = { account: { ...OMAR }, claims: [{ text: 'It rains' }] }
    server['GET /api/me/export'] = refused(500, 'internal')
    await visit('/account')
    await userEvent.click(await screen.findByRole('button', { name: 'Download everything' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Message of internal')
    expect(files).toEqual([])

    server['GET /api/me/export'] = ok(everything)
    await userEvent.click(button('Download everything'))
    await waitFor(() => expect(files).toHaveLength(1))
    expect(files[0].name).toMatch(/^howsure-omar-\d{4}-\d\d-\d\d\.json$/)
    expect(await files[0].text).toBe(JSON.stringify(everything, null, 2))
  })

  describe('a new username', () => {
    const openForm = async () => {
      await visit('/account')
      await userEvent.click(await screen.findByRole('button', { name: 'Change username' }))
      expect(await heading('Change username')).toBeVisible()
      expect(await field('Username')).toHaveFocus()
      expect(await field('Username')).toHaveValue('omar')
    }

    it('says before that nobody gets the old one', async () => {
      await openForm()
      expect(await field('Username')).toHaveAccessibleDescription(
        /Nobody can take “omar” again after a change, not even you\. So nobody is mistaken for you\./
      )
      await userEvent.click(button('Cancel'))
      await userEvent.click(await screen.findByRole('button', { name: /^(Add|Change) name$/ }))
      expect(screen.getByRole('main')).not.toHaveTextContent('Nobody can take')
    })

    it('shows everywhere', async () => {
      server['PATCH /api/me'] = refused(409, 'username_taken', 'This name is taken.')
      await openForm()
      await userEvent.clear(await field('Username'))
      await userEvent.keyboard('Baani{Enter}')
      expect(await screen.findByRole('alert')).toHaveTextContent('This name is taken.')

      server['PATCH /api/me'] = () => (server['GET /api/me'] = ok({ ...OMAR, username: 'baani2' }))
      await userEvent.type(await field('Username'), '2{Enter}')
      expect(await status(/^Your username is baani2 now/)).toBeVisible()
      expect(await heading('Account')).toHaveFocus()
      expect(button('Menu of baani2')).toBeVisible()
      expect(sent('PATCH /api/me')).toEqual([{ username: 'baani' }, { username: 'baani2' }])
      expect(localStorage.getItem('howsure.account')).toContain('baani2')
    })

    it('leaves the page alone that is open when it is saved', async () => {
      await openForm()
      const { answer, arrive } = delayed({ ...OMAR, username: 'omar2' })
      server['PATCH /api/me'] = answer
      await userEvent.type(await field('Username'), '2{Enter}')
      await goByMenu('Calculator without an account')
      await heading('Wager Calculator')
      const { hash } = window.location
      expect(hash).toMatch(/^#v=2/)
      await arrive()
      expect(button('Menu of omar2')).toBeVisible()
      expect(window.location.hash).toBe(hash)
    })

    it('can be left as it is', async () => {
      await openForm()
      await userEvent.click(button('Cancel'))
      expect(await heading('Account')).toHaveFocus()
      expect(sent('PATCH /api/me')).toEqual([])
    })

    it('reaches the other tabs, which lose nothing', async () => {
      await openForm()
      await userEvent.type(await field('Username'), '-typed')
      inAnotherTab({ ...OMAR, username: 'renamed' })
      expect(await screen.findByRole('button', { name: 'Menu of renamed' })).toBeVisible()
      expect(await field('Username')).toHaveValue('omar-typed')
      expect(screen.queryByRole('alert')).toBeNull()
    })
  })

  describe('a name', () => {
    it('shows instead of the username, and can be taken away', async () => {
      server['PATCH /api/me'] = refused(400, 'invalid_display_name')
      await visit('/account')
      await userEvent.click(await screen.findByRole('button', { name: 'Add name' }))
      expect(await heading('Change name')).toBeVisible()
      expect(await field('Your name (optional)')).toHaveFocus()
      await userEvent.keyboard('Bob Müller {Enter}')
      expect(await screen.findByRole('alert')).toHaveTextContent('Message of invalid_display_name')

      const change = (displayName: string | null) => () =>
        (server['GET /api/me'] = ok({ ...OMAR, displayName }))
      server['PATCH /api/me'] = change('Bob Müller')
      await userEvent.click(button('Save'))
      expect(await status(/^Your name is Bob Müller now/)).toBeVisible()
      expect(button('Menu of Bob Müller')).toBeVisible()
      expect(screen.getByText('omar', { selector: 'dd *' })).toBeVisible()

      server['PATCH /api/me'] = change(null)
      await userEvent.click(button('Change name'))
      await userEvent.clear(await field('Your name (optional)'))
      await userEvent.keyboard('{Enter}')
      expect(await status(/^You have no name now/)).toBeVisible()
      expect(button('Menu of omar')).toBeVisible()
      expect(sent('PATCH /api/me')).toEqual([
        { displayName: 'Bob Müller' },
        { displayName: 'Bob Müller' },
        { displayName: '' },
      ])
    })

    it('greets, also without a connection and in other tabs', async () => {
      remember({ ...OMAR, displayName: 'Bob' })
      server['GET /api/me'] = 'offline'
      await visit('/')
      expect(await heading('Hello, Bob')).toBeVisible()
      inAnotherTab({ ...OMAR, displayName: 'Bobby' })
      expect(await heading('Hello, Bobby')).toBeVisible()
    })
  })

  describe('a new address', () => {
    async function askForCode() {
      server['POST /api/me/email'] = ok({ confirmation: 'ID' })
      await userEvent.click(await screen.findByRole('button', { name: 'Change email address' }))
      expect(await heading('Change email address')).toBeVisible()
      expect(await field('New email address')).toHaveFocus()
      await userEvent.keyboard(` ${NEW} {Enter}`)
      expect(await field('Code')).toHaveFocus()
    }
    /** Enters the code from the present address too */
    async function askForNewCode() {
      server['POST /api/me/email/new'] = ok({ confirmation: 'ID' })
      await askForCode()
      await userEvent.keyboard('654321{Enter}')
      expect(await screen.findByText(NEW)).toBeVisible()
      await waitFor(async () => expect(await field('Code')).toHaveFocus())
      expect(await field('Code')).toHaveValue('')
    }

    it('needs the code from the present address first', async () => {
      server['POST /api/me/email/new'] = refused(400, 'wrong_code')
      await visit('/account')
      await askForCode()
      expect(screen.getByText(OMAR.email)).toBeVisible()
      await userEvent.keyboard('123456{Enter}')
      expect(await screen.findByRole('alert')).toHaveTextContent('Message of wrong_code')
      cleanup() // the phone drops the app
      await visit('/account?view=email')
      expect(await screen.findByText(/^First the code from your present address/)).toBeVisible()
      server['POST /api/me/email/new'] = ok({ confirmation: 'ID2' })
      await userEvent.type(await field('Code'), '123456{Enter}')
      expect(await screen.findByText('Now the code from your new address.')).toBeVisible()
      const body = { ...CODE, email: NEW }
      expect(sent('POST /api/me/email/new')).toEqual([body, body])
      expect(sent('POST /api/me/email/confirm')).toEqual([])
    })

    it('works after the code from the mail', async () => {
      server['POST /api/me/email/confirm'] = refused(400, 'wrong_code')
      await visit('/account')
      await askForNewCode()
      expect(sent('POST /api/me/email')).toEqual([{ email: NEW }])
      expect(screen.getByText(NEW)).toBeVisible()
      await userEvent.keyboard('123 456{Enter}')
      expect(await screen.findByRole('alert')).toHaveTextContent('Message of wrong_code')

      server['POST /api/me/email/confirm'] = () => {
        server['GET /api/me'] = ok({ ...OMAR, email: NEW })
        return server['GET /api/me'] as ReturnType<typeof ok>
      }
      await userEvent.click(button('Change address'))
      expect(await status(/^Your address is changed/)).toHaveTextContent(
        `From now on, the mails to log in go to ${NEW}.`
      )
      expect(await heading('Account')).toHaveFocus()
      expect(screen.getByText(NEW, { selector: 'dd *, dd' })).toBeVisible()
      expect(sent('POST /api/me/email/confirm')).toEqual([CODE, CODE])
      expect(window.location.search + window.location.hash).toBe('')
      expect(stored()).not.toContain('howsure.code')
    })

    it('leaves the page alone that is open when it is saved', async () => {
      const { answer, arrive } = delayed({ ...OMAR, email: NEW })
      server['POST /api/me/email/confirm'] = answer
      await visit('/account')
      await askForNewCode()
      await userEvent.keyboard('123456{Enter}')
      await goByMenu('Calculator without an account')
      await heading('Wager Calculator')
      const { hash } = window.location
      await arrive()
      await waitFor(() => expect(stored()).not.toContain('howsure.code'))
      expect(window.location.hash).toBe(hash)
    })

    it('still waits for the code after a restart, but not for another user nor for too long', async () => {
      await visit('/account')
      await askForNewCode()
      const reopen = async (url = '/account?view=email') => {
        cleanup()
        sessionStorage.clear()
        await visit(url)
      }
      await reopen()
      expect(await field('Code')).toBeVisible()
      expect(screen.getByText(NEW)).toBeVisible()
      expect(stored()).toContain('howsure.code')

      vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 16 * 60_000)
      await reopen('/')
      expect(stored()).not.toContain('howsure.code')
      await reopen()
      expect(await field('New email address')).toBeVisible()

      vi.mocked(Date.now).mockRestore()
      await userEvent.keyboard(`${NEW}{Enter}`)
      expect(await field('Code')).toBeVisible()
      inAnotherTab(BAANI)
      expect(await field('New email address')).toHaveValue('')
      expect(stored()).not.toContain('howsure.code')
    })

    it('takes only a complete code, as a wrong one costs a try', async () => {
      await visit('/account')
      await askForNewCode()
      for (const typed of ['', '12345']) {
        if (typed) await userEvent.type(await field('Code'), typed)
        await userEvent.click(button('Change address'))
        expect(await screen.findByRole('alert')).toHaveTextContent('Enter the 6 digits')
      }
      expect(sent('POST /api/me/email/confirm')).toEqual([])
    })

    it('does not wait for the code of another account', async () => {
      const pending = { ...CODE, purpose: 'email', email: NEW, sentAt: Date.now() }
      localStorage.setItem('howsure.code', JSON.stringify({ ...pending, owner: BAANI.key }))
      await visit('/account?view=email')
      expect(await field('New email address')).toHaveValue('')
    })

    it.each(['confirmation_over', 'address_taken'])(
      'starts again if it is over (%s)',
      async code => {
        server['POST /api/me/email/confirm'] = refused(410, code)
        await visit('/account')
        await askForNewCode()
        await userEvent.keyboard('123456{Enter}')
        expect(await screen.findByRole('alert')).toHaveTextContent(`Message of ${code}`)
        expect(await field('New email address')).toHaveValue(NEW)
        expect(await field('New email address')).toHaveFocus()
      }
    )

    it('has worked if only the answer was lost', async () => {
      server['POST /api/me/email/confirm'] = 'offline'
      await visit('/account')
      await askForNewCode()
      await userEvent.keyboard('123456{Enter}')
      expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
      server['GET /api/me'] = ok({ ...OMAR, email: NEW })
      server['POST /api/me/email/confirm'] = refused(410, 'confirmation_over')
      await userEvent.click(button('Change address'))
      expect(await status(/^Your address is changed/)).toBeVisible()
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('can be sent again to another address, or left alone', async () => {
      await visit('/account')
      await askForNewCode()
      await userEvent.click(button('Send again or change the address'))
      expect(await field('New email address')).toHaveValue(NEW)
      server['POST /api/me/email'] = refused(429, 'too_many_mails')
      await userEvent.click(button('Send code'))
      expect(await screen.findByRole('alert')).toHaveTextContent('Message of too_many_mails')
      await userEvent.click(button('Cancel'))
      expect(await heading('Account')).toHaveFocus()
      expect(screen.queryByRole('status', { name: /changed/ })).toBeNull()
      act(() => window.history.back())
    })
  })

  describe('deletion', () => {
    async function askForCode() {
      server['POST /api/me/deletion'] = ok({ confirmation: 'ID' })
      await userEvent.click(await screen.findByRole('button', { name: 'Delete account' }))
      expect(await heading('Delete account')).toHaveFocus()
      expect(button('Download everything')).toBeVisible()
      expect(screen.getByText(/nobody can take your username again, not even you/)).toBeVisible()
      await userEvent.click(button('Send me a code'))
      expect(await field('Code')).toHaveFocus()
      expect(screen.getByText(OMAR.email)).toBeVisible()
    }

    it('takes the code from the mail and leaves nothing in the browser', async () => {
      localStorage.setItem('howsure.stakes', 'cookies')
      localStorage.setItem('howsure.login', '{}')
      localStorage.setItem('other.app', 'stays')
      sessionStorage.setItem('howsure.draft.new', '{}')
      server['POST /api/me/deletion/confirm'] = refused(400, 'wrong_code')
      await visit('/account')
      await askForCode()
      await userEvent.keyboard('123456{Enter}')
      expect(await screen.findByRole('alert')).toHaveTextContent('Message of wrong_code')

      server['POST /api/me/deletion/confirm'] = { status: 204 }
      server['GET /api/me'] = NOT_LOGGED_IN
      await userEvent.click(button('Delete my account'))
      expect(await heading('Betting is a tax on bullshit')).toBeVisible()
      expect(screen.getByRole('alert')).toHaveTextContent('Your account is deleted')
      expect(sent('POST /api/me/deletion/confirm')).toEqual([CODE, CODE])
      expect(stored()).toEqual(['other.app'])
      expect(await caches.keys()).toEqual([])
      expect(window.location.pathname + window.location.search + window.location.hash).toBe('/')
      await userEvent.click(button('OK'))
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('still waits for the code after a reload', async () => {
      await visit('/account')
      await askForCode()
      cleanup()
      const { answer, arrive } = delayed(OMAR)
      server['GET /api/me'] = answer
      await visit('/account?view=delete')
      await heading('Delete account')
      expect(screen.queryByRole('textbox')).toBeNull()
      await arrive()
      expect(await field('Code')).toBeVisible()
      expect(window.location.search).toBe('?view=delete')
    })

    it('does not open while the server cannot be reached', async () => {
      server['GET /api/me'] = 'offline'
      await visit('/account?view=delete')
      await heading('Account')
      expect(window.location.search + window.location.hash).toBe('')
    })

    it('has worked if only the answer was lost', async () => {
      server['POST /api/me/deletion/confirm'] = 'offline'
      await visit('/account')
      await askForCode()
      await userEvent.keyboard('123456{Enter}')
      expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
      server['POST /api/me/deletion/confirm'] = NOT_LOGGED_IN
      server['GET /api/me'] = NOT_LOGGED_IN
      await userEvent.click(button('Delete my account'))
      expect(await screen.findByText(/^Your account is deleted/)).toBeVisible()
      expect(stored()).toEqual([])
    })

    it('says nothing of the kind if the session had only ended', async () => {
      server['POST /api/me/deletion/confirm'] = NOT_LOGGED_IN
      await visit('/account')
      await askForCode()
      await userEvent.keyboard('123456{Enter}')
      expect(await screen.findByText(/^Your session has ended/)).toBeVisible()
      expect(stored()).toContain('howsure.account')
    })

    it('starts again if the code is over, or for another mail', async () => {
      server['POST /api/me/deletion/confirm'] = refused(410, 'confirmation_over')
      await visit('/account')
      await askForCode()
      await userEvent.keyboard('123456')
      await userEvent.click(button('Delete my account'))
      expect(await screen.findByRole('alert')).toHaveTextContent('Message of confirmation_over')
      expect(await heading('Delete account')).toHaveFocus()
      await userEvent.click(button('Send me a code'))
      expect(await field('Code')).toHaveValue('')
      expect(screen.queryByRole('alert')).toBeNull()
      await userEvent.click(button('Send again'))
      expect(await heading('Delete account')).toHaveFocus()
      expect(button('Send me a code')).toBeVisible()
    })

    it('forgets the code when the user has second thoughts', async () => {
      await visit('/account')
      await askForCode()
      await userEvent.click(button('Cancel'))
      expect(await heading('Account')).toHaveFocus()
      await askForCode()
      expect(sent('POST /api/me/deletion')).toHaveLength(2)
    })
  })
})

it('lets somebody without a username log out or delete the account', async () => {
  server['GET /api/me'] = ok({ ...OMAR, username: null })
  server['POST /api/me/deletion'] = ok({ confirmation: 'ID' })
  await visit('/login')
  expect(await heading('Choose a username')).toBeVisible()
  await userEvent.click(screen.getByRole('link', { name: 'Log out or delete the account' }))
  expect(await heading('Account')).toBeVisible()
  expect(screen.getByText(OMAR.email)).toBeVisible()
  expect(screen.getByRole('link', { name: 'Choose one' })).toBeVisible()
  expect(button('Log out')).toBeVisible()
  await userEvent.click(button('Delete account'))
  await userEvent.click(button('Send me a code'))
  expect(await field('Code')).toBeVisible()
})
