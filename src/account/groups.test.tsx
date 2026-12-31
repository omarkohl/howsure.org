import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  BAANI,
  connect,
  delayed,
  heading,
  inAnotherTab,
  logIn,
  NOT_LOGGED_IN,
  OMAR,
  ok,
  refused,
  remember,
  senders,
  sent,
  server,
  startFakeServer,
  visit,
  goByMenu,
} from '../test/fakeServer'
import type { Group } from './groups'

const LATER = 4_000_000_000
const TOKEN = 'SECRETTOKEN'
const member = (id: number, username: string, rest: Partial<Group['members'][number]> = {}) => ({
  ...{ id, name: username, username, admin: false, you: false },
  ...rest,
})
const ME = member(1, 'omar', { you: true, admin: true })
const BAANI_K = member(2, 'baani', { name: 'Baani K.' })
const TOM = member(3, 'tom')
const group = (members: Group['members'], rest: Partial<Group> = {}): Group => ({
  ...{ id: 'CHOIR', name: 'Choir', members, link: null, shared: [], withdrawn: [], invited: [] },
  admin: members.some(m => m.you && m.admin),
  ...rest,
})
const ALL = group([ME, BAANI_K, TOM])
const WITH_LINK = { ...ALL, link: { token: TOKEN, expiresAt: LATER } }

const LIST = 'GET /api/groups'
const GROUP = 'GET /api/groups/CHOIR'
const LINK = 'POST /api/groups/CHOIR/link'
const LOOKUP = 'POST /api/groups/lookup'
const JOIN = 'POST /api/groups/join'
const memberPath = (method: string, id: number) => `${method} /api/groups/CHOIR/members/${id}`

const list = (...groups: object[]) => ok({ groups })
const summary = {
  id: 'CHOIR',
  name: 'Choir',
  members: 3,
  admin: true,
  usernames: ['baani', 'chau'],
  names: ['baani', 'chau'],
  lastWagerAt: null,
}

const click = async (role: 'button' | 'link' | 'tab', name: string | RegExp) =>
  userEvent.click(await screen.findByRole(role, { name }))
const button = (name: string | RegExp) => screen.queryByRole('button', { name })
const dialog = () => screen.findByRole('dialog')
const confirm = async (name: string) =>
  userEvent.click(within(await dialog()).getByRole('button', { name }))
const people = async () =>
  within(await screen.findByRole('list', { name: 'Members' }))
    .getAllByRole('listitem')
    .map(item => item.textContent)
/** Everything that the browser has kept of this address */
const copyOf = async (path: string) => {
  for (const name of await caches.keys()) {
    const found = await (await caches.open(name)).match(path)
    if (found) return found.text()
  }
  return null
}

beforeEach(() => {
  const cleanUp = startFakeServer()
  logIn()
  return cleanUp
})

describe('the list of groups', () => {
  it('is in the menu, and leads to each group', async () => {
    server[LIST] = list(summary, {
      id: 'QUIZ',
      name: 'Quiz',
      members: 1,
      admin: false,
      usernames: [],
      names: [],
      lastWagerAt: null,
    })
    server[GROUP] = ok(ALL)
    await visit('/')
    await goByMenu('My groups')
    await heading('My groups')
    expect(document.title).toBe('My groups – HowSure Tools')
    const all = await screen.findByRole('list', { name: 'Groups' })
    const texts = within(all)
      .getAllByRole('listitem')
      .map(item => item.textContent)
    expect(texts).toEqual([
      expect.stringMatching(/Choir3 members · You are an admin\.$/),
      expect.stringMatching(/Quiz1 member$/),
    ])
    await click('link', /Choir/)
    await heading('Choir')
    expect(window.location.pathname).toBe('/groups/CHOIR')
    expect(document.title).toBe('Choir – HowSure Tools')
  })

  it('says what a group is for if there is none, and makes one', async () => {
    server[LIST] = list()
    server['POST /api/groups'] = ok(group([ME]))
    server[GROUP] = ok(group([ME]))
    await visit('/groups')
    expect(await screen.findByText('You are in no group yet.')).toBeVisible()
    expect(
      screen.getByText(/show each other their predictions and wagers.*only what is shared/)
    ).toBeVisible()

    await click('button', 'Create group')
    expect(await screen.findByRole('alert')).toHaveTextContent('The group needs a name.')
    expect(sent('POST /api/groups')).toEqual([])

    await userEvent.type(screen.getByRole('textbox', { name: 'Name of the group' }), ' Choir ')
    await click('button', 'Create group')
    await heading('Choir')
    expect(sent('POST /api/groups')).toEqual([{ name: 'Choir' }])
    expect(await screen.findByText(/^The group is there\. .*invite/)).toBeVisible()
    expect(await screen.findByRole('button', { name: 'Make a link' })).toBeVisible()
  })

  it('says why no group can be made, and keeps the name', async () => {
    server[LIST] = list(summary)
    server['POST /api/groups'] = refused(409, 'too_many_groups', 'You are in 50 groups.')
    await visit('/groups')
    await click('button', 'New group')
    const name = await screen.findByRole('textbox', { name: 'Name of the group' })
    await userEvent.type(name, 'Quiz{Enter}')
    expect(await screen.findByText('You are in 50 groups.')).toBeVisible()
    expect(name).toHaveValue('Quiz')
  })
})

describe('the page of a group', () => {
  it('shows who is in it, and offers a member nothing that only admins can do', async () => {
    server[GROUP] = ok(
      group([{ ...BAANI_K, admin: true }, { ...ME, admin: false }, TOM], { admin: false })
    )
    await visit('/groups/CHOIR?view=members')
    await heading('Choir')
    expect(await people()).toEqual(['BKBaani K. (baani)Admin', 'YouomarYou', 'Ttom'])
    expect(screen.getByText(/Only an admin can invite people/)).toBeVisible()
    expect(button(/admin|Remove|link|Rename/)).toBeNull()
    expect(button('Leave the group')).toBeVisible()
  })

  it('has a link for admins, who can replace it', async () => {
    server[GROUP] = ok(ALL)
    server[LINK] = ok(WITH_LINK)
    await visit('/groups/CHOIR?view=members')
    await click('button', 'Make a link')
    expect(await screen.findByText(/^There is a new link\./)).toBeVisible()
    expect(screen.getByText(/works for several people until 2 Oct 2096/)).toBeVisible()
    const user = userEvent.setup() // with a clipboard
    await user.click(button('Copy invitation link for Choir')!)
    expect(await screen.findByText('Copied.')).toBeVisible()
    expect(await navigator.clipboard.readText()).toBe(
      `${window.location.origin}/groups/join#${TOKEN}`
    )

    server[LINK] = ok({ ...ALL, link: { token: 'ANOTHER', expiresAt: LATER } })
    await click('button', 'Replace the link')
    expect(await dialog()).toHaveTextContent('The present link does not work any more.')
    expect(sent(LINK)).toHaveLength(1)
    await confirm('Replace')
    await waitFor(() => expect(sent(LINK)).toHaveLength(2))
  })

  it('does not show a link that is too old', async () => {
    server[GROUP] = ok({ ...ALL, link: { token: TOKEN, expiresAt: 1_790_000_000 } })
    await visit('/groups/CHOIR?view=members')
    expect(await screen.findByRole('button', { name: 'Make a link' })).toBeVisible()
    expect(button(/^Copy invitation link/)).toBeNull()
  })

  it('makes somebody an admin after saying that it stays so', async () => {
    server[GROUP] = ok(ALL)
    server[memberPath('PATCH', 2)] = ok(group([ME, { ...BAANI_K, admin: true }, TOM]))
    await visit('/groups/CHOIR?view=members')
    await click('button', 'Make Baani K. (baani) an admin')
    expect(await dialog()).toHaveTextContent(/invite and remove people, also you.*cannot take/)
    await confirm('Make admin')
    expect(await screen.findByText('Baani K. (baani) is an admin now.')).toBeVisible()
    expect(sent(memberPath('PATCH', 2))).toEqual([{ admin: true }])
    expect((await people())[1]).toMatch(/Baani K\. \(baani\)Admin/)
    expect(button('Make Baani K. (baani) an admin')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Members' })).toHaveFocus()
  })

  it('says before removing somebody that the link ends', async () => {
    server[GROUP] = ok(WITH_LINK)
    server[memberPath('DELETE', 3)] = ok(group([ME, BAANI_K]))
    await visit('/groups/CHOIR?view=members')
    await click('button', 'Remove tom')
    expect(await dialog()).toHaveTextContent('The link ends too')
    await confirm('Remove')
    expect(await screen.findByText('tom is not in the group any more.')).toBeVisible()
    expect(await people()).toHaveLength(2)
    expect(button('Make a link')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Members' })).toHaveFocus()

    server[memberPath('DELETE', 2)] = ok(group([ME]))
    server[GROUP] = ok(group([ME, BAANI_K]))
    await click('button', 'Remove Baani K. (baani)')
    expect(await dialog()).not.toHaveTextContent('The link ends')
  })

  it('shows the present state if somebody else was faster', async () => {
    server[GROUP] = ok(ALL)
    server[memberPath('PATCH', 3)] = refused(404, 'not_found', 'This person is not in the group.')
    await visit('/groups/CHOIR?view=members')
    await click('button', 'Make tom an admin')
    server[GROUP] = ok(group([ME, BAANI_K]))
    await confirm('Make admin')
    expect(await screen.findByText('This person is not in the group.')).toBeVisible()
    await waitFor(async () => expect(await people()).toHaveLength(2))
  })

  it('can be renamed', async () => {
    server[GROUP] = ok(ALL)
    server['PATCH /api/groups/CHOIR'] = ok({ ...ALL, name: 'Good choir' })
    await visit('/groups/CHOIR?view=members')
    await click('tab', 'Members')
    await click('button', 'Rename the group')
    await heading('Rename the group')
    const name = screen.getByRole('textbox', { name: 'Name of the group' })
    expect(name).toHaveValue('Choir')
    await userEvent.clear(name)
    await userEvent.type(name, 'Good choir{Enter}')
    await heading('Good choir')
    expect(sent('PATCH /api/groups/CHOIR')).toEqual([{ name: 'Good choir' }])
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    expect(document.title).toBe('Good choir – HowSure Tools')
  })

  it('leaves the page alone that is open when the new name is saved', async () => {
    server[GROUP] = ok(ALL)
    await visit('/groups/CHOIR?view=members')
    await click('tab', 'Members')
    await click('button', 'Rename the group')
    const { answer, arrive } = delayed({ ...ALL, name: 'Good choir' })
    server['PATCH /api/groups/CHOIR'] = answer
    await click('button', 'Save')
    await goByMenu('Calculator without an account')
    await heading('Wager Calculator')
    const { hash } = window.location
    expect(hash).toMatch(/^#v=2/)
    await arrive()
    expect(window.location.hash).toBe(hash)
  })

  it('takes one change at a time, and says so', async () => {
    server[GROUP] = ok(ALL)
    const { answer, arrive } = delayed(group([ME, BAANI_K]))
    server[memberPath('DELETE', 3)] = answer
    await visit('/groups/CHOIR?view=members')
    await click('button', 'Remove tom')
    await confirm('Remove')
    expect(await screen.findByText('Saving…')).toBeVisible()
    expect(button('Remove Baani K. (baani)')).toHaveAttribute('aria-disabled', 'true')
    await click('button', 'Remove Baani K. (baani)')
    expect(screen.queryByRole('dialog')).toBeNull()
    await arrive()
    expect(screen.queryByText('Saving…')).toBeNull()
    await click('button', 'Remove Baani K. (baani)')
    expect(await dialog()).toBeVisible()
  })

  it('says nothing of a new link once it has ended', async () => {
    server[GROUP] = ok(ALL)
    server[LINK] = ok(WITH_LINK)
    server[memberPath('DELETE', 3)] = ok(group([ME, BAANI_K]))
    await visit('/groups/CHOIR?view=members')
    await click('button', 'Make a link')
    await screen.findByText(/^There is a new link\./)
    await click('button', 'Remove tom')
    await confirm('Remove')
    await screen.findByText('tom is not in the group any more.')
    expect(screen.queryByText(/^There is a new link\./)).toBeNull()
  })

  it('warns also of a link that another admin has made since', async () => {
    server[GROUP] = ok(ALL)
    await visit('/groups/CHOIR?view=members')
    await screen.findByRole('button', { name: 'Remove tom' })
    server[GROUP] = ok(WITH_LINK)
    await click('button', 'Remove tom')
    await waitFor(async () => expect(await dialog()).toHaveTextContent('The link ends too'))
  })

  it('is not there for somebody who is not in it any more, and stays nowhere', async () => {
    server[GROUP] = ok(WITH_LINK)
    server[LIST] = list(summary)
    const { unmount } = await visit('/groups/CHOIR?view=members')
    await heading('Choir')
    await waitFor(async () => expect(await copyOf('/groups/CHOIR')).toContain('baani'))
    unmount()
    server[GROUP] = refused(404, 'not_found')
    await visit('/groups/CHOIR?view=members')
    await heading('Page not found')
    expect(screen.getByText(/or you are not in it/)).toBeVisible()
    await waitFor(async () => expect(await copyOf('/groups/CHOIR')).toBeNull())
  })
})

describe('leaving a group', () => {
  const leave = async (members: Group['members']) => {
    server[GROUP] = ok(group(members))
    server[LIST] = list(summary)
    server[memberPath('DELETE', 1)] = { status: 204 }
    await visit('/groups/CHOIR?view=members')
    await click('button', 'Leave the group')
    return dialog()
  }

  it('says who becomes admin after the last one', async () => {
    const asked = await leave([BAANI_K, ME, TOM])
    expect(asked).toHaveTextContent(/Baani K\. \(baani\), who .* longest time, becomes admin\./)
    server[LIST] = list()
    await confirm('Leave')
    await heading('My groups')
    expect(await screen.findByText('You have left the group.')).toBeVisible()
    expect(await screen.findByText('You are in no group yet.')).toBeVisible()
    expect(await copyOf('/groups/CHOIR')).toBeNull()
    expect(sent(memberPath('DELETE', 1))).toHaveLength(1)
  })

  it('says nothing of that if there is another admin', async () => {
    const asked = await leave([ME, BAANI_K, { ...TOM, admin: true }])
    expect(asked).not.toHaveTextContent('becomes admin')
    expect(asked).toHaveTextContent('need a link or an invitation to come back')
  })

  it('says nothing of that to a member', async () => {
    const asked = await leave([
      { ...ME, admin: false },
      { ...TOM, admin: true },
    ])
    expect(asked).not.toHaveTextContent('becomes admin')
  })

  it('deletes the group with the last one', async () => {
    const asked = await leave([ME])
    expect(asked).toHaveTextContent('The group is deleted')
    await confirm('Leave and delete')
    expect(await screen.findByText('The group is deleted.')).toBeVisible()
  })

  it('has worked if only the answer was lost', async () => {
    await leave([ME, TOM])
    server[memberPath('DELETE', 1)] = 'offline'
    await confirm('Leave')
    expect(await screen.findByRole('alert')).toBeVisible()
    server[memberPath('DELETE', 1)] = refused(404, 'not_found')
    await click('button', 'Leave the group')
    await confirm('Leave')
    await heading('My groups')
  })

  it('does not take away the page that is open by then', async () => {
    await leave([ME, TOM])
    const { answer, arrive } = delayed(undefined, 204)
    server[memberPath('DELETE', 1)] = answer
    server['GET /api/claims?kind=predictions'] = ok({ claims: [] })
    await confirm('Leave')
    await goByMenu('Wagers and predictions')
    await heading('Wagers and predictions')
    await arrive()
    await heading('Wagers and predictions')
  })
})

describe('without a connection', () => {
  it('a group can be read, without its link and without buttons', async () => {
    server[GROUP] = ok(WITH_LINK)
    server[LIST] = list(summary)
    const first = await visit('/groups/CHOIR?view=members')
    await heading('Choir')
    await waitFor(async () => expect(await copyOf('/groups/CHOIR')).toContain('baani'))
    expect(await copyOf('/groups/CHOIR')).not.toContain(TOKEN)
    first.unmount()
    const second = await visit('/groups')
    await screen.findByRole('link', { name: /Choir/ })
    await waitFor(async () => expect(await copyOf('/groups')).toContain('Choir'))
    second.unmount()

    connect(false)
    await visit('/groups')
    await click('link', /Choir/)
    await heading('Choir')
    expect(await screen.findByText(/can be out of date\. You cannot change/)).toBeVisible()
    await click('tab', 'Members')
    expect(await people()).toHaveLength(3)
    expect(button(/Remove|Make|Leave|Rename|link/)).toBeNull()
  })
})

describe('an invitation in the app', () => {
  const INVITE = 'POST /api/groups/CHOIR/invitations'
  const chau = {
    id: 5,
    name: 'Chau N.',
    username: 'chau',
    token: null,
    open: true,
    expiresAt: LATER,
  }
  const listOfInvited = () => screen.queryByRole('list', { name: 'Invited' })
  const field = () => screen.findByRole('combobox', { name: 'Whom do you want in the group?' })
  beforeEach(() => {
    server['GET /api/people'] = ok({
      people: [
        { name: 'Chau N.', username: 'chau' },
        { name: 'Baani K.', username: 'baani' },
      ],
    })
  })

  it('is for people whom an admin knows and who are not in the group', async () => {
    server[GROUP] = ok(ALL)
    server[INVITE] = ok({ ...ALL, invited: [chau] })
    await visit('/groups/CHOIR?view=members')
    await userEvent.click(await field())
    expect((await screen.findAllByRole('option')).map(o => o.textContent)).toEqual([
      expect.stringContaining('Chau N.'),
    ])
    await click('button', 'Invite')
    expect(await screen.findByText('Say whom you invite.')).toBeVisible()
    expect(sent(INVITE)).toEqual([])

    await userEvent.type(await field(), 'cha')
    await userEvent.click(await screen.findByRole('option', { name: /Chau N\./ }))
    await click('button', 'Invite')
    expect(await screen.findByText('Chau N. sees the invitation in the app.')).toBeVisible()
    expect(sent(INVITE)).toEqual([{ username: 'chau' }])
    expect(listOfInvited()).toHaveTextContent(/Chau N\. \(chau\)Invited until 2 Oct 2096/)
    expect(screen.getByRole('heading', { name: 'Invite friends' })).toHaveFocus()
    await userEvent.click(await field())
    expect(screen.queryAllByRole('option')).toEqual([]) // nobody else is known
  })

  it('is for anybody with a username, and says if nobody has it', async () => {
    server[GROUP] = ok(ALL)
    server['POST /api/people/lookup'] = refused(
      400,
      'invalid_input',
      'Nobody has the username eve.'
    )
    await visit('/groups/CHOIR?view=members')
    await userEvent.type(await field(), 'Eve')
    await userEvent.click(await screen.findByRole('option', { name: 'Invite the user eve' }))
    expect(await screen.findByText('Nobody has the username eve.')).toBeVisible()
    expect(button('Remove eve')).toBeNull()

    server['POST /api/people/lookup'] = { status: 204 }
    server[INVITE] = ok({ ...ALL, invited: [{ ...chau, name: 'eve', username: 'eve' }] })
    await userEvent.type(await field(), 'eve')
    await userEvent.click(await screen.findByRole('option', { name: 'Invite the user eve' }))
    await click('button', 'Invite')
    expect(await screen.findByText('eve sees the invitation in the app.')).toBeVisible()
    expect(sent(INVITE)).toEqual([{ username: 'eve' }])
  })

  it('is a link for one person without an account', async () => {
    const zoe = { ...chau, name: 'Zoe', username: null, token: 'ZOE' }
    server[GROUP] = ok(ALL)
    server[INVITE] = ok({ ...ALL, invited: [zoe] })
    await visit('/groups/CHOIR?view=members')
    await userEvent.type(await field(), 'Zoe')
    await userEvent.click(await screen.findByRole('option', { name: 'Invite Zoe with a link' }))
    await click('button', 'Invite')
    expect(await screen.findByText(/^The link for Zoe is below/)).toBeVisible()
    expect(sent(INVITE)).toEqual([{ name: 'Zoe' }])
    expect(button('Copy invitation link for Zoe')).toBeVisible()
    expect(button('Send by email to Zoe')).toBeVisible()
  })

  it('asks for the name of an address, and the cursor stays there', async () => {
    server[GROUP] = ok(ALL)
    await visit('/groups/CHOIR?view=members')
    await userEvent.type(await field(), 'zoe@example.org')
    await userEvent.click(await screen.findByRole('option', { name: /by mail$/ }))
    const name = await screen.findByRole('textbox', { name: /^What do/ })
    // The list gives the focus back to its field in the next frame
    for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
    expect(name).toHaveFocus()
  })

  it('goes to an address, which only this browser knows', async () => {
    const zoe = { ...chau, name: 'Zoe', username: null, token: 'ZOE' }
    const MAIL = 'POST /api/links/mail'
    server[GROUP] = ok(ALL)
    server[INVITE] = ok({ ...ALL, invited: [chau, { ...zoe, id: 9 }] })
    server[MAIL] = { status: 204 }
    await visit('/groups/CHOIR?view=members')
    const invite = async () => {
      await userEvent.type(await field(), 'zoe@example.org')
      await userEvent.click(await screen.findByRole('option', { name: /by mail$/ }))
      await userEvent.type(await screen.findByRole('textbox', { name: /^What do/ }), 'Zoe{Enter}')
    }
    await invite()
    await click('button', 'Invite')
    expect(await screen.findByText('It is on its way to zoe@example.org.')).toBeVisible()
    expect(sent(INVITE)).toEqual([{ name: 'Zoe' }])
    expect(sent(MAIL)).toEqual([{ token: 'ZOE', email: 'zoe@example.org' }])

    server[MAIL] = refused(409, 'mail_refused', 'This person wants no mails from here.')
    await invite()
    await click('button', 'Invite')
    expect(await screen.findByText('This person wants no mails from here.')).toBeVisible()
    expect(button('Copy invitation link for Zoe')).toBeVisible()
  })

  it('can be withdrawn, and shows who has not joined', async () => {
    const tom = {
      id: 6,
      name: 'tina',
      username: 'tina',
      token: null,
      open: false,
      expiresAt: LATER,
    }
    server[GROUP] = ok({ ...ALL, invited: [chau, tom] })
    server['DELETE /api/groups/CHOIR/invitations/5'] = ok({ ...ALL, invited: [tom] })
    server['DELETE /api/groups/CHOIR/invitations/6'] = ok(ALL)
    await visit('/groups/CHOIR?view=members')
    await screen.findByText('Has not joined')
    await click('button', 'Withdraw the invitation of Chau N. (chau)')
    expect(await screen.findByText('Chau N. (chau) is not invited any more.')).toBeVisible()
    await click('button', 'Remove tina')
    await waitFor(() => expect(listOfInvited()).toBeNull())
  })

  it('says why it cannot be given', async () => {
    server[GROUP] = ok(ALL)
    server[INVITE] = refused(429, 'too_many_invitations', 'You can give 20 invitations a day.')
    await visit('/groups/CHOIR?view=members')
    await userEvent.type(await field(), 'cha')
    await userEvent.click(await screen.findByRole('option', { name: /Chau/ }))
    await click('button', 'Invite')
    expect(await screen.findByText('You can give 20 invitations a day.')).toBeVisible()
    expect(button('Remove Chau N.')).toBeVisible()
  })

  it('is not offered to a member who is no admin', async () => {
    server[GROUP] = ok(group([{ ...ME, admin: false }, BAANI_K]))
    await visit('/groups/CHOIR?view=members')
    await people()
    expect(screen.queryByRole('combobox')).toBeNull()
  })

  const OFFER = {
    joined: null,
    forOne: true,
    group: { name: 'Choir', members: [{ name: 'Baani K.', username: 'baani' }] },
  }

  it('leads into the group', async () => {
    server[LOOKUP] = ok(OFFER)
    server[JOIN] = ok(ALL)
    server[GROUP] = ok(ALL)
    await visit('/groups/join?invitation=5')
    await heading('You are invited to the group “Choir”')
    expect(sent(LOOKUP)).toEqual([{ invitation: 5 }])
    await click('button', 'Join the group')
    await heading('Choir')
    expect(sent(JOIN)).toEqual([{ invitation: 5 }])
  })

  it('can be declined', async () => {
    server[LOOKUP] = ok(OFFER)
    server['POST /api/groups/decline'] = { status: 204 }
    await visit('/groups/join?invitation=5')
    await click('button', 'Do not join')
    expect(await dialog()).toHaveTextContent('see that you have not joined')
    await confirm('Do not join')
    await heading('You have not joined the group')
    expect(sent('POST /api/groups/decline')).toEqual([{ invitation: 5 }])
  })

  it('says what has happened if it is over', async () => {
    server[LOOKUP] = refused(410, 'invitation_over')
    await visit('/groups/join?invitation=5')
    await heading('This invitation does not work any more')
    expect(screen.getByText(/^You have answered it/)).toBeVisible()
  })

  it('needs the login first', async () => {
    localStorage.clear()
    server['GET /api/me'] = NOT_LOGGED_IN
    await visit('/groups/join?invitation=5')
    expect(await screen.findByRole('main')).not.toHaveTextContent('Choir')
    expect(sent(LOOKUP)).toEqual([])
  })
})

describe('the link of a group', () => {
  const OFFER = {
    joined: null,
    forOne: false,
    group: { name: 'Choir', members: [{ name: 'Baani K.', username: 'baani' }] },
  }
  const joined = group([
    { ...BAANI_K, admin: true },
    { ...ME, admin: false },
  ])

  it('says before the login only that it works, and leads back after it', async () => {
    localStorage.clear()
    server['GET /api/me'] = NOT_LOGGED_IN
    server[LOOKUP] = ok({ joined: null, group: null, forOne: false })
    await visit(`/groups/join#${TOKEN}`)
    await heading('You are invited to a group')
    expect(sent(LOOKUP)).toEqual([{ token: TOKEN }])
    expect(screen.getByText(/after you have logged in/)).toBeVisible()
    await click('link', 'Log in or create an account')
    await heading('Log in')
    expect(window.location.href).not.toContain(TOKEN)
    expect(window.history.state).toMatchObject({ returnTo: `/groups/join#${TOKEN}` })
  })

  it('asks a new account for the username first, also after “back”', async () => {
    localStorage.clear()
    const NEW = { ...OMAR, username: null }
    server['GET /api/me'] = NOT_LOGGED_IN
    server[LOOKUP] = ok({ joined: null, group: null, forOne: false })
    await visit(`/groups/join#${TOKEN}`)
    await click('link', 'Log in or create an account')
    server['GET /api/me'] = ok(NEW)
    act(() => window.history.back())
    await heading('You are invited to a group')
    // The login page finds out who is there by now
    await click('link', 'Log in or create an account')
    await heading('Choose a username')
    act(() => window.history.back())
    await click('link', 'Choose a username')
    await heading('Choose a username')
    server['PATCH /api/me'] = ok(OMAR)
    server[LOOKUP] = ok(OFFER)
    await userEvent.type(screen.getByRole('textbox', { name: 'Username' }), 'omar')
    await click('button', 'Save')
    await heading('You are invited to the group “Choir”')
  })

  it('shows the group, and what the others see, before one joins', async () => {
    server[LOOKUP] = ok(OFFER)
    server[JOIN] = ok(joined)
    server[GROUP] = ok(joined)
    await visit(`/groups/join#${TOKEN}`)
    await heading('You are invited to the group “Choir”')
    expect(await people()).toEqual(['Baani K. (baani)'])
    expect(screen.getByText(/see your name and username/)).toHaveTextContent('omar')
    expect(sent(JOIN)).toEqual([])
    await click('button', 'Join the group')
    await heading('Choir')
    expect(sent(JOIN)).toEqual([{ token: TOKEN }])
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(
      '/groups/CHOIR'
    )
    expect(await screen.findByText('You are in the group now.')).toBeVisible()
  })

  it('leads whoever is in the group already straight to it', async () => {
    server[LOOKUP] = ok({ ...OFFER, joined: 'CHOIR' })
    server[GROUP] = ok(joined)
    await visit(`/groups/join#${TOKEN}`)
    await heading('Choir')
    expect(await screen.findByText('You are in this group already.')).toBeVisible()
    expect(window.location.search + window.location.hash).toBe('')
    expect(sent(JOIN)).toEqual([])
  })

  it.each(['full', 'over'])('says why one cannot join: %s', async why => {
    server[LOOKUP] = ok(OFFER)
    server[JOIN] =
      why === 'full'
        ? refused(409, 'group_full', 'The group has 100 members.')
        : refused(410, 'invitation_over')
    await visit(`/groups/join#${TOKEN}`)
    await click('button', 'Join the group')
    if (why === 'full') {
      expect(await screen.findByText('The group has 100 members.')).toBeVisible()
      expect(button('Join the group')).toBeVisible()
    } else {
      await heading('This link does not work any more')
    }
  })

  it.each([true, false])('says that it is over, logged in: %s', async isIn => {
    if (!isIn) {
      localStorage.clear()
      server['GET /api/me'] = NOT_LOGGED_IN
    }
    server[LOOKUP] = refused(410, 'invitation_over')
    await visit(`/groups/join#${TOKEN}`)
    await heading('This link does not work any more')
    expect(screen.getByText(/Ask an admin of the group for a new one/)).toBeVisible()
  })

  it('can be tried again after the connection was gone', async () => {
    connect(false)
    await visit(`/groups/join#${TOKEN}`)
    await heading('This invitation could not be loaded')
    connect(true)
    server[LOOKUP] = ok(OFFER)
    await click('button', 'Try again')
    await heading(/“Choir”/)
  })

  it('stays with the account that has opened it', async () => {
    server[LOOKUP] = ok(OFFER)
    const { unmount } = await visit(`/groups/join#${TOKEN}`)
    await heading(/“Choir”/)
    const state = window.history.state
    unmount()
    remember(BAANI)
    server['GET /api/me'] = ok(BAANI)
    await visit(`/groups/join#${TOKEN}`, state)
    await waitFor(() => expect(window.location.pathname).toBe('/'))
    expect(window.location.href).not.toContain(TOKEN)
    expect(senders(LOOKUP)).toEqual([OMAR.key])
  })

  it('shows nothing of the group after a logout in another tab', async () => {
    server[LOOKUP] = ok(OFFER)
    await visit(`/groups/join#${TOKEN}`)
    await heading(/“Choir”/)
    inAnotherTab(null)
    await waitFor(() => expect(screen.queryByText(/baani/)).toBeNull())
  })
})

describe('a link to a group for one person', () => {
  it('can be declined without an account', async () => {
    localStorage.clear()
    server['GET /api/me'] = NOT_LOGGED_IN
    server[LOOKUP] = ok({ joined: null, group: null, forOne: true })
    server['POST /api/groups/decline'] = { status: 204 }
    await visit('/groups/join#ZOE')
    await heading('You are invited to a group')
    await click('button', 'Do not join')
    await confirm('Do not join')
    await heading('You have not joined the group')
    expect(sent('POST /api/groups/decline')).toEqual([{ token: 'ZOE' }])
  })
})
