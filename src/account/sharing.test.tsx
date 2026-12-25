import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  BAANI,
  connect,
  delayed,
  heading,
  inAnotherTab,
  logIn,
  ok,
  refused,
  remember,
  sent,
  server,
  setWidth,
  startFakeServer,
  UNCHANGED,
  visit,
} from '../test/fakeServer'
import { NO_ROUND_WAITS, NOT_SHARED, NOTHING_ALLOWED } from '../test/noRound'
import type { Claim } from './claims'
import type { Group } from './groups'

/** Predictions that somebody shares with a group */

const STARTED = Date.parse('2026-10-10T12:00:00Z') / 1000
const HOUR = 3600
const entry = (id: number, participant: number, yes: number, rest: object = {}) => ({
  ...{ id, participant, round: null, note: '', createdAt: STARTED + id * HOUR, madeAt: null },
  ...{ mayDelete: false, probabilities: [yes, 10_000 - yes] },
  ...rest,
})
const CHOIR = { id: 'CHOIR', name: 'Choir', members: 3, member: true, sharedAt: STARTED + 5 * HOUR }
const QUIZ = { ...CHOIR, id: 'QUIZ', name: 'Quiz', members: 2 }

const MINE: Claim = {
  ...NOT_SHARED,
  ...{ id: 'SNOW', text: 'It snows', details: 'In the city', expectedOn: null, createdAt: STARTED },
  ...UNCHANGED,
  ...{ version: 1, stakes: null },
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [{ id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null }],
  entries: [entry(1, 5, 7000), entry(2, 5, 8000, { note: 'The sky is grey', mayDelete: true })],
  ...{ rounds: [], atRisk: 0, waiting: null, result: null, score: null },
  ...{ settlements: [], proposals: [] },
  may: {
    ...{ ...NO_ROUND_WAITS, addEntry: true, addRound: true, edit: true, changeOutcomes: false },
    ...{ setResult: true, delete: true },
  },
}
const SHARED: Claim = { ...MINE, logGroups: [CHOIR] }

/** What a member of the group gets of a prediction of Baani */
const OF_BAANI: Claim = {
  ...MINE,
  ...{ version: 0, createdAt: null, takesPart: false, may: NOTHING_ALLOWED },
  participants: [{ id: 8, kind: 'account', name: 'Baani K.', username: 'baani', leftAt: null }],
  entries: [entry(1, 8, 7000), entry(3, 8, 4500, { note: 'It gets warmer' })],
  logs: [{ participant: 8, score: null, waits: false, groups: [CHOIR] }],
  deletedEntries: [{ participant: 8, createdAt: STARTED + 2 * HOUR, madeAt: null }],
}
const RESULT = {
  ...{ outcome: 1, knownOn: '2026-10-12', knownAt: STARTED + 48 * HOUR },
  ...{ setAt: STARTED + 48 * HOUR, madeAt: null },
}

/** Omar and Baani, who shares her log with the group in which both are */
const WAGER: Claim = {
  ...MINE,
  stakes: 'eur',
  participants: [...MINE.participants, ...OF_BAANI.participants],
  entries: [
    entry(1, 5, 7000),
    entry(2, 8, 1500),
    entry(3, 5, 8000, { round: 1 }),
    entry(4, 8, 3000, { round: 1 }),
    entry(5, 8, 2500, { note: 'I have changed my mind' }),
  ],
  rounds: [
    {
      ...{ number: 1, createdAt: STARTED, revealedAt: STARTED + 4 * HOUR, counts: true },
      ...{ cancelledAt: null, mayCancel: false },
      participants: [5, 8].map(participant => ({
        ...{ participant, maxBet: 1000, brier: null, payout: null },
      })),
    },
  ],
  atRisk: 1000,
  logs: OF_BAANI.logs,
  may: {
    ...{ ...MINE.may, addRound: false, edit: false, setResult: false, delete: false, copy: true },
    ...{ proposeResult: true, proposeChange: true, changeText: false, shareLogAnywhere: false },
  },
}

const SNOW = 'GET /api/claims/SNOW'
const GROUPS = 'GET /api/groups'
const SHARE = 'PUT /api/claims/SNOW/shares/CHOIR'
const UNSHARE = 'DELETE /api/claims/SNOW/shares/CHOIR'
const GROUP = 'GET /api/groups/CHOIR'

const groups = (...list: { id: string; name: string; members: number }[]) =>
  ok({ groups: list.map(({ id, name, members }) => ({ id, name, members, admin: false })) })
const party = (kind: 'you' | 'account', name: string, username: string) => ({
  kind,
  name,
  username,
})
const LINE = {
  ...{ id: 'SNOW', text: 'It snows', expectedOn: '2026-12-31', outcomes: MINE.outcomes },
  ...{ result: null, sharedAt: CHOIR.sharedAt, wager: null },
  logs: [party('account', 'Baani K.', 'baani')],
}
const group = (rest: Partial<Group> = {}): Group => ({
  ...{ id: 'CHOIR', name: 'Choir', admin: true, link: null, shared: [], withdrawn: [] },
  members: [
    { id: 1, name: 'omar', username: 'omar', admin: true, you: true },
    { id: 2, name: 'Baani K.', username: 'baani', admin: false, you: false },
  ],
  ...rest,
})

const click = async (role: 'button' | 'link' | 'tab', name: string | RegExp) =>
  userEvent.click(await screen.findByRole(role, { name }))
const button = (name: string | RegExp) => screen.queryByRole('button', { name })
const dialog = () => screen.findByRole('dialog')
const confirm = async (name: string) =>
  userEvent.click(within(await dialog()).getByRole('button', { name }))
const page = () => screen.getByRole('main')
const items = async (name: string) =>
  within(await screen.findByRole('list', { name }))
    .getAllByRole('listitem')
    .map(item => item.textContent)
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

describe('sharing a prediction', () => {
  it('says first what the group sees, then shares it, and says so', async () => {
    server[SNOW] = ok(MINE)
    server[GROUPS] = groups(CHOIR, QUIZ)
    server[SHARE] = ok(SHARED)
    await visit('/claims/SNOW')
    expect(await screen.findByText(/Only you see it/)).toBeVisible()
    await click('tab', 'Details')
    expect(screen.getByText('No group sees this.')).toBeVisible()
    await click('button', 'Share with a group')

    await heading('Share with a group')
    expect(page()).toHaveTextContent(/All your numbers and notes.*earlier.*add later/)
    expect(page()).toHaveTextContent(/people who join later/)
    expect(page()).toHaveTextContent(/stop sharing.*see that you have withdrawn a prediction/)
    expect(page()).toHaveTextContent(/opened.*can stay on their device/)
    expect(page()).not.toHaveTextContent('bet')
    const choices = await screen.findByRole('group', { name: 'Which group?' })
    expect(within(choices).getAllByRole('radio')).toHaveLength(2)
    await click('button', 'Share')
    expect(await screen.findByRole('alert')).toHaveTextContent('Choose a group.')
    expect(sent(SHARE)).toEqual([])

    await userEvent.click(screen.getByRole('radio', { name: 'Choir, 3 members' }))
    await click('button', 'Share')
    await heading('It snows')
    expect(await screen.findByText('Choir sees this now.')).toBeVisible()
    expect(sent(SHARE)).toHaveLength(1)
    expect(screen.getByText(/Only you and Choir see it/)).toBeVisible()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('chooses the only group', async () => {
    server[SNOW] = ok(MINE)
    server[GROUPS] = groups(QUIZ)
    await visit('/claims/SNOW#share')
    expect(await screen.findByRole('radio', { name: 'Quiz, 2 members' })).toBeChecked()
  })

  describe('if the list is out of date', () => {
    /** The copy of the list is there while the server takes its time */
    const openWithCopy = async (now: ReturnType<typeof groups>, ...before: (typeof CHOIR)[]) => {
      server[SNOW] = ok(MINE)
      server[GROUPS] = groups(...before)
      const { unmount } = await visit('/groups')
      await waitFor(async () => expect(await copyOf('/groups')).toContain(before[0].name))
      unmount()
      const late = delayed((now as { body: unknown }).body)
      server[GROUPS] = late.answer
      await visit('/claims/SNOW#share')
      await screen.findByRole('radio', { name: /^Choir/ }, { timeout: 5000 })
      return late
    }

    it('never takes another group than the chosen one', async () => {
      const late = await openWithCopy(groups(QUIZ), CHOIR, QUIZ)
      await userEvent.click(screen.getByRole('radio', { name: /^Choir/ }))
      await late.arrive()
      expect(await screen.findByText(/You are not in Choir any more\./)).toBeVisible()
      expect(screen.queryByRole('radio', { name: /^Choir/ })).toBeNull()
      expect(screen.getByRole('radio', { name: /^Quiz/ })).not.toBeChecked()
      await click('button', 'Share')
      expect(await screen.findByText('Choose a group.')).toBeVisible()
      await userEvent.click(screen.getByRole('radio', { name: /^Quiz/ }))
      expect(screen.queryByText(/You are not in/)).toBeNull()
    })

    it('does the same with the only one, which it has chosen itself', async () => {
      const late = await openWithCopy(groups(QUIZ), CHOIR)
      expect(screen.getByRole('radio', { name: /^Choir/ })).toBeChecked()
      await late.arrive()
      expect(await screen.findByRole('radio', { name: /^Quiz/ })).not.toBeChecked()
      expect(screen.getByText(/You are not in Choir any more\./)).toBeVisible()
    })
  })

  it('asks for the groups again if the chosen one is gone', async () => {
    server[SNOW] = ok(MINE)
    server[GROUPS] = groups(CHOIR, QUIZ)
    server[SHARE] = refused(404, 'not_found')
    await visit('/claims/SNOW#share')
    await userEvent.click(await screen.findByRole('radio', { name: /^Choir/ }))
    server[GROUPS] = groups(QUIZ)
    await click('button', 'Share')
    expect(await screen.findByText(/You are not in Choir any more\./)).toBeVisible()
    expect(screen.getByRole('alert')).toHaveTextContent('It is not shared')
    expect(screen.getByRole('radio', { name: /^Quiz/ })).not.toBeChecked()
  })

  it('leads to the groups if there is none, or says that all see it', async () => {
    server[SNOW] = ok(MINE)
    server[GROUPS] = groups()
    const first = await visit('/claims/SNOW#share')
    expect(await screen.findByText(/You are in no group yet/)).toBeVisible()
    expect(within(page()).getByRole('link', { name: 'My groups' })).toBeVisible()
    expect(button('Share')).toBeNull()
    first.unmount()

    server[SNOW] = ok(SHARED)
    server[GROUPS] = groups(CHOIR)
    await visit('/claims/SNOW#share')
    expect(await screen.findByText('All your groups see it already.')).toBeVisible()
  })

  it('shows how it is now if it cannot be shared any more', async () => {
    server[SNOW] = ok(MINE)
    server[GROUPS] = groups(CHOIR)
    server[SHARE] = refused(409, 'wager_not_shared')
    await visit('/claims/SNOW#share')
    await screen.findByRole('radio')
    server[SNOW] = ok(WAGER)
    await click('button', 'Share')
    await heading('It snows')
    expect(await screen.findByText(/It is not shared\./)).toBeVisible()
  })

  it('tells of the numbers of a bet in a wager with guests', async () => {
    server[SNOW] = ok({
      ...WAGER,
      ...{ logs: [], may: { ...WAGER.may, shareLogAnywhere: true } },
      participants: [
        MINE.participants[0],
        { ...WAGER.participants[1], kind: 'guest', username: null },
      ],
      entries: WAGER.entries.slice(2, 4),
    })
    server[GROUPS] = groups(CHOIR)
    await visit('/claims/SNOW#share')
    await screen.findByRole('radio')
    expect(page()).toHaveTextContent(
      /numbers and notes of your bets.*has started, or has ended without a start.*nothing else of the wager/i
    )
  })

  it('is not possible in a wager with others, and says what to do', async () => {
    server[SNOW] = ok(WAGER)
    await visit('/claims/SNOW#details')
    expect(await screen.findByText(/Others take part.*make your own copy/)).toBeVisible()
    expect(button('Share with a group')).toBeNull()
  })

  it('can end, which the group sees', async () => {
    server[SNOW] = ok(SHARED)
    server[UNSHARE] = ok(MINE)
    await visit('/claims/SNOW#details')
    expect((await items('Shared with'))[0]).toMatch(/^Choir.*since 10 Oct 2026/)
    expect(screen.getByRole('link', { name: 'Choir' })).toHaveAttribute('href', '/groups/CHOIR')
    await click('button', 'Stop sharing with Choir')
    expect(await dialog()).toHaveTextContent(
      /sees that you have withdrawn a prediction, and when, but not which one/
    )
    expect(await dialog()).toHaveTextContent(/opened.*can stay on their device/)
    await confirm('Stop sharing')
    expect(await screen.findByText('Choir does not see this any more.')).toBeVisible()
    expect(sent(UNSHARE)).toHaveLength(1)
    expect(screen.getByText('No group sees this.')).toBeVisible()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })
})

describe('a prediction that is shared', () => {
  it('says in a wager with others that no other group can see it', async () => {
    server[SNOW] = ok({ ...WAGER, logs: [], logGroups: [CHOIR] })
    await visit('/claims/SNOW#details')
    expect(await screen.findByText(/cannot show it to another group/)).toBeVisible()
  })

  it('says what other outcomes do to the numbers that the group sees', async () => {
    server[SNOW] = ok({ ...SHARED, may: { ...SHARED.may, changeOutcomes: true } })
    await visit('/claims/SNOW#edit')
    await heading('Edit')
    expect(screen.queryByText(/Choir sees/)).toBeNull()
    await click('button', 'Add Outcome')
    expect(await screen.findByText(/Choir sees your numbers and your note too\./)).toBeVisible()
    expect(screen.getByText(/Choir still sees that there was an entry, and when\./)).toBeVisible()
  })

  it('says before the end that there is no way back in a wager with others', async () => {
    server[SNOW] = ok({ ...WAGER, logs: [], logGroups: [CHOIR] })
    const first = await visit('/claims/SNOW#details')
    await click('button', 'Stop sharing with Choir')
    expect(await dialog()).toHaveTextContent(/Others take part.*cannot share it with Choir again/)
    first.unmount()
    server[SNOW] = ok(SHARED)
    await visit('/claims/SNOW#details')
    await click('button', 'Stop sharing with Choir')
    expect(await dialog()).not.toHaveTextContent('Choir again')
  })

  it('says where one writes that the group sees it', async () => {
    server[SNOW] = ok(SHARED)
    await visit('/claims/SNOW')
    await click('button', 'Update my numbers')
    await heading('Update my numbers')
    expect(screen.getByText('Choir sees your numbers and your note too.')).toBeVisible()
    await click('button', 'Cancel')
    await click('button', 'Make it a wager')
    expect(await screen.findByText('Choir sees your numbers and your note too.')).toBeVisible()
  })

  it('says before a deletion what the group still sees', async () => {
    server[SNOW] = ok(SHARED)
    await visit('/claims/SNOW#log')
    await click('button', /^Delete the entry/)
    expect(await dialog()).toHaveTextContent('Choir still sees that there was an entry, and when.')
    await userEvent.keyboard('{Escape}')
    await click('tab', 'Details')
    await click('button', 'Delete prediction')
    await waitFor(async () =>
      expect(await dialog()).toHaveTextContent('Choir sees that you have withdrawn a prediction.')
    )
  })

  it('shows its owner which entries they have deleted', async () => {
    server[SNOW] = ok({
      ...SHARED,
      deletedEntries: [{ participant: 5, createdAt: STARTED + 1.5 * HOUR, madeAt: null }],
    })
    await visit('/claims/SNOW#log')
    const log = await screen.findByRole('tabpanel')
    const texts = within(log)
      .getAllByRole('listitem')
      .map(item => item.textContent)
    expect(texts[1]).toMatch(/^Entry of 10 Oct 2026, \d\d:30 deleted$/)
    expect(texts).toHaveLength(3)
  })

  it('does not call a number of a wager private that a group sees', async () => {
    setWidth(1200)
    server[SNOW] = ok({
      ...WAGER,
      logs: [],
      logGroups: [CHOIR],
      entries: WAGER.entries.slice(0, 4),
    })
    await visit('/claims/SNOW')
    await heading('It snows')
    expect(page()).toHaveTextContent('Participants see it · Choir sees your numbers')
    expect(page()).toHaveTextContent('only you and Choir see it')
    expect(page()).not.toHaveTextContent('only you see it')
    await click('button', 'Add an entry')
    await heading('Add an entry')
    expect(screen.getByText(/Only you and Choir see it: the bet stays/)).toBeVisible()
  })
})

describe('a prediction of somebody else in the group', () => {
  it('can only be read, and says whose it is and why one sees it', async () => {
    setWidth(1200)
    server[SNOW] = ok(OF_BAANI)
    await visit('/claims/SNOW')
    await heading('It snows')
    expect(document.title).toBe('It snows – HowSure Tools')
    expect(page()).toHaveTextContent('Open prediction')
    expect(page()).toHaveTextContent(/Baani K\. shares this with Choir\. You can only read it\./)
    const link = within(page()).getAllByRole('link', { name: 'Choir' })[0]
    expect(link).toHaveAttribute('href', '/groups/CHOIR')
    expect(page()).toHaveTextContent('45% Yes')
    expect(page()).toHaveTextContent('It gets warmer')
    expect(page()).toHaveTextContent('In the city')
    expect(page()).toHaveTextContent(/Entry of 10 Oct 2026, \d\d:00 deleted/)
    // Nothing that is for the owner, or that tells of a wager. It has no date: a copy is younger than its entries.
    expect(page()).not.toHaveTextContent('Created')
    expect(
      within(page())
        .getAllByRole('button')
        .map(b => b.textContent)
    ).toEqual(['Predict this too'])
    expect(page()).not.toHaveTextContent(/wager|bet|round|only you|my predictions|participants/i)
    expect(page()).not.toHaveTextContent(/shared with|saved in your account/i)
  })

  it('has tabs on a phone, but no form', async () => {
    server[SNOW] = ok(OF_BAANI)
    await visit('/claims/SNOW#update')
    await heading('It snows')
    expect(screen.getAllByRole('tab').map(t => t.textContent)).toEqual([
      ...['Now', 'Log', 'Chart', 'Details'],
    ])
    expect(button('Save')).toBeNull()
  })

  it('shows the score of its owner after the result', async () => {
    server[SNOW] = ok({
      ...OF_BAANI,
      result: RESULT,
      logs: [{ ...OF_BAANI.logs[0], score: 0.32 }],
    })
    await visit('/claims/SNOW')
    const result = await screen.findByRole('region', { name: 'Result' })
    expect(result).toHaveTextContent('Baani K.: score 0.32')
    expect(result).not.toHaveTextContent(/your|there is no score/i)
    expect(button('Predict again')).toBeVisible()
  })

  it('can be predicted too, with nothing but its text', async () => {
    server[SNOW] = ok({ ...OF_BAANI, expectedOn: '2026-12-31' })
    await visit('/claims/SNOW')
    await click('button', 'Predict this too')
    expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveValue('It snows')
    expect(screen.getByRole('textbox', { name: /^Details/ })).toHaveValue('In the city')
    expect(screen.getByLabelText(/^When do you expect the result/)).toHaveValue('')
    expect(screen.getByRole('textbox', { name: /^Why/ })).toHaveValue('')
    expect(page()).toHaveTextContent('Filled in with a prediction from a group.')
    expect(page()).not.toHaveTextContent(/45|70%/)
  })

  it('is not there any more after its owner has withdrawn it', async () => {
    server[SNOW] = ok(OF_BAANI)
    const first = await visit('/claims/SNOW')
    await heading('It snows')
    await waitFor(async () => expect(await copyOf('/claims/SNOW')).toContain('warmer'))
    first.unmount()
    server[SNOW] = refused(404, 'not_found')
    await visit('/claims/SNOW')
    await heading('Page not found')
    expect(page()).toHaveTextContent(/not shared with you/)
    await waitFor(async () => expect(await copyOf('/claims/SNOW')).toBeNull())
  })
})

describe('a wager in which somebody shares their numbers with a group of the user', () => {
  it('shows them as what they are', async () => {
    setWidth(1200)
    server[SNOW] = ok(WAGER)
    await visit('/claims/SNOW')
    await heading('It snows')
    expect(page()).toHaveTextContent('You see all numbers of Baani K. in Choir.')
    const list = within(screen.getByRole('region', { name: 'Rounds' })).getAllByRole('listitem')
    const card = list.find(item => item.textContent!.includes('changed my mind'))!
    expect(card).toHaveTextContent('Baani K.')
    expect(card).toHaveTextContent('not part of the bet')
    expect(card).not.toHaveTextContent('only you')
    expect(page()).toHaveTextContent(/Since .* Baani K\. says Yes 25%\. The bet stays as it is\./)
    expect(page()).not.toHaveTextContent(/you say/)
  })
})

describe('the page of a group', () => {
  it('lists what is shared, without numbers, and leads to it', async () => {
    server[GROUP] = ok(
      group({
        shared: [
          LINE,
          {
            ...LINE,
            id: 'RAIN',
            text: 'It rains',
            result: RESULT,
            logs: [party('you', 'omar', 'omar')],
          },
        ],
        withdrawn: [
          {
            ...{ name: 'Baani K.', username: 'baani' },
            ...{ sharedAt: STARTED, withdrawnAt: STARTED + 24 * HOUR },
          },
        ],
      })
    )
    server[SNOW] = ok(OF_BAANI)
    await visit('/groups/CHOIR')
    await heading('Choir')
    expect(await items('Shared predictions')).toEqual([
      expect.stringMatching(/^It snowsBaani K\. \(baani\).*expected on 31 Dec 2026/),
      expect.stringMatching(/^It rainsYou.*Result: Yes/),
    ])
    expect(await items('Withdrawn predictions')).toEqual([
      expect.stringMatching(
        /^Baani K\. \(baani\) withdrew a prediction on 11 Oct 2026, .*shared since 10 Oct 2026/
      ),
    ])
    await click('link', /^It snows/)
    await heading('It snows')
    expect(window.location.pathname).toBe('/claims/SNOW')
  })

  it('says how to share if nothing is, and has the people in another tab', async () => {
    server[GROUP] = ok(group())
    await visit('/groups/CHOIR')
    expect(await screen.findByText(/^Nothing is shared at the moment\./)).toHaveTextContent(
      /open a prediction.*“Share with a group” under “Details”/
    )
    expect(screen.queryByRole('list', { name: 'Members' })).toBeNull()
    await click('tab', 'Members')
    expect(await items('Members')).toHaveLength(2)
    expect(window.location.hash).toBe('#members')
  })
})

describe('without a connection', () => {
  /** Opens a claim, so that the browser keeps it */
  const read = async (claim: Claim) => {
    server[SNOW] = ok(claim)
    const { unmount } = await visit('/claims/SNOW')
    await heading('It snows')
    await waitFor(async () => expect(await copyOf('/claims/SNOW')).toContain('It snows'))
    unmount()
  }
  const isGone = () => waitFor(async () => expect(await copyOf('/claims/SNOW')).toBeNull())

  it('it can be read, but not shared or withdrawn', async () => {
    await read(OF_BAANI)
    connect(false)
    const first = await visit('/claims/SNOW')
    expect(await screen.findByText(/can be out of date/)).toBeVisible()
    expect(page()).toHaveTextContent('45% Yes')
    first.unmount()
    connect(true)

    await read(SHARED)
    connect(false)
    await visit('/claims/SNOW#details')
    expect(await items('Shared with')).toHaveLength(1)
    expect(button(/Share|Stop/)).toBeNull()
  })

  it('nothing is left after leaving the group', async () => {
    await read(OF_BAANI)
    server[GROUP] = ok(group({ shared: [LINE] }))
    server[GROUPS] = groups()
    server['DELETE /api/groups/CHOIR/members/1'] = { status: 204 }
    await visit('/groups/CHOIR#members')
    await click('button', 'Leave the group')
    expect(await dialog()).toHaveTextContent(/do not see any more what you have shared/)
    await confirm('Leave')
    await heading('My groups')
    expect(await copyOf('/claims/SNOW')).toBeNull()
  })

  it('nothing is left after being removed, also if one only looks at the list', async () => {
    await read(OF_BAANI)
    server[GROUP] = refused(404, 'not_found')
    const first = await visit('/groups/CHOIR')
    await heading('Page not found')
    await isGone()
    first.unmount()

    await read(WAGER) // with numbers of Baani that only the group sees
    server[GROUPS] = groups(QUIZ)
    await visit('/groups')
    await screen.findByRole('link', { name: 'Quiz' })
    await isGone()
  })

  it('nothing is left of what the group does not list any more', async () => {
    await read(OF_BAANI)
    server[GROUP] = ok(group({ shared: [LINE] }))
    const first = await visit('/groups/CHOIR')
    await screen.findByRole('link', { name: /^It snows/ })
    expect(await copyOf('/claims/SNOW')).not.toBeNull()
    first.unmount()
    server[GROUP] = ok(group())
    await visit('/groups/CHOIR')
    await screen.findByText(/^Nothing is shared at the moment/)
    await isGone()
  })

  it.each([
    ['of somebody else', OF_BAANI],
    ['with numbers of somebody else', WAGER],
  ])('a claim %s goes at the next visit once it is not shared any more', async (_, claim) => {
    const ALL = 'GET /api/me/offline'
    const all = { open: [], predictions: [], wagers: [], tasks: {}, payments: {} }
    server[ALL] = ok({ ...all, inGroups: ['SNOW'] })
    await read(claim)
    await visit('/privacy').then(({ unmount }) => waitFor(() => sent(ALL)).then(unmount))
    expect(await copyOf('/claims/SNOW')).not.toBeNull()
    logIn()
    server[ALL] = ok({ ...all, inGroups: ['RAIN'] })
    await visit('/privacy')
    await isGone()
  })

  it('own claims stay that have nothing to do with the group', async () => {
    await read(MINE)
    server[GROUPS] = groups()
    server[GROUP] = ok(group())
    const first = await visit('/groups/CHOIR')
    await screen.findByText(/^Nothing is shared at the moment/)
    first.unmount()
    await visit('/groups')
    await screen.findByText('You are in no group yet.')
    await waitFor(async () => expect(await copyOf('/groups')).toContain('groups'))
    expect(await copyOf('/claims/SNOW')).not.toBeNull()
  })

  it('nothing is left for another account', async () => {
    await read(OF_BAANI)
    remember(BAANI)
    inAnotherTab(BAANI)
    server['GET /api/me'] = ok(BAANI)
    server[SNOW] = refused(404, 'not_found')
    await visit('/claims/SNOW')
    await heading('Page not found')
    await isGone()
  })
})
