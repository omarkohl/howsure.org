import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  openMore,
  choose,
  connect,
  heading,
  logIn,
  ok,
  refused,
  sent,
  server,
  setWidth,
  startFakeServer,
  visit,
} from '../test/fakeServer'
import { NOTHING_ALLOWED } from '../test/noRound'
import {
  CHOIR,
  group,
  HOUR,
  LINE,
  MINE,
  party,
  QUIZ,
  RESULT,
  STARTED,
  WAGER as WITH_LOG,
} from '../test/sharedClaims'
import { addGuest } from '../test/people'
import type { Claim, ClaimSummary } from './claims'
import type { Proposal } from './proposals'

/** Wagers that a group sees */

const SNOW = 'GET /api/claims/SNOW'
const ROUNDS = 'POST /api/claims/SNOW/rounds'
const PROPOSALS = 'POST /api/claims/SNOW/proposals'
const VOTE = 'PUT /api/claims/SNOW/proposals/7/vote'
const GROUPS = 'GET /api/groups'

/** The bet after the result */
const FINISHED = {
  ...{ result: RESULT, stakes: 'eur' },
  rounds: [
    {
      ...WITH_LOG.rounds[0],
      participants: [
        { participant: 5, maxBet: 1000, brier: 0.1, payout: 500 },
        { participant: 8, maxBet: 1000, brier: 0.5, payout: -500 },
      ],
    },
  ],
}

/** Of omar and Baani, that no group sees yet */
const WAGER: Claim = {
  ...WITH_LOG,
  logs: [],
  entries: WITH_LOG.entries.slice(0, 4),
  may: { ...WITH_LOG.may, proposeShare: true },
}
const SEEN: Claim = { ...WAGER, groups: [CHOIR] }
/** With a guest instead: nobody has to be asked. */
const WITH_GUEST: Claim = {
  ...WAGER,
  participants: [
    WAGER.participants[0],
    { ...WAGER.participants[1], kind: 'guest', username: null },
  ],
  may: { ...WAGER.may, shareLogAnywhere: true },
}

const PROPOSAL: Proposal = {
  ...{ id: 7, kind: 'share', proposer: 8, createdAt: STARTED + 9 * HOUR, madeAt: null },
  ...{ round: null, change: null, result: null, link: null, endsAt: null },
  share: { id: 'QUIZ', name: 'Quiz', members: 2, member: false, withdraw: false },
  voters: [
    { participant: 5, agrees: null, silentUntil: STARTED + 177 * HOUR },
    { participant: 8, agrees: true, silentUntil: null },
  ],
}
const proposed = (rest: Partial<Proposal> = {}): Claim => ({
  ...WAGER,
  proposals: [{ ...PROPOSAL, ...rest }],
  may: { ...WAGER.may, proposeShare: false, proposeChange: false },
})

/** What a member of the group gets who takes no part */
const FOR_MEMBER: Claim = {
  ...SEEN,
  ...{ version: 0, createdAt: null, takesPart: false, atRisk: 0, may: NOTHING_ALLOWED },
  participants: [
    { ...WAGER.participants[0], kind: 'account', name: 'Omar K.' },
    WAGER.participants[1],
  ],
  entries: WAGER.entries.slice(2, 4),
}

const groups = (...list: { id: string; name: string; members: number }[]) =>
  ok({
    groups: list.map(({ id, name, members }) => ({
      id,
      name,
      members,
      admin: false,
      usernames: [],
      invited: [],
    })),
  })
const click = async (role: 'button' | 'link' | 'tab', name: string | RegExp) =>
  userEvent.click(await screen.findByRole(role, { name }))
const button = (name: string | RegExp) => screen.queryByRole('button', { name })
const dialog = () => screen.findByRole('dialog')
const confirm = async (name: string) =>
  userEvent.click(within(await dialog()).getByRole('button', { name }))
const actions = () =>
  within(page())
    .getAllByRole('button')
    .map(b => b.textContent)
    .filter(name => !/%$|^Preview/.test(name!)) // these only show more
const page = () => screen.getByRole('main')
const items = async (name: string) =>
  within(await screen.findByRole('list', { name }))
    .getAllByRole('listitem')
    .map(item => item.textContent)

beforeEach(() => {
  const cleanUp = startFakeServer()
  logIn()
  return cleanUp
})

describe('the groups of a new wager', () => {
  const start = async () => {
    await click('button', 'Next')
    await click('button', '5')
    await click('button', 'Save wager')
  }

  it('are chosen with the first round, and it says what they see', async () => {
    server[SNOW] = ok(MINE)
    server[GROUPS] = groups(CHOIR, QUIZ)
    server[ROUNDS] = ok({ ...WITH_GUEST, groups: [CHOIR] })
    await visit('/wagers/SNOW?view=bet')
    await heading('What do the others think?')
    await addGuest('Chau')
    const choices = await screen.findByRole('group', { name: 'Who else can see it?' })
    // Chau is in none of them
    expect(within(choices).getAllByRole('checkbox', { checked: false })).toHaveLength(2)
    await userEvent.click(within(choices).getByRole('checkbox', { name: 'Choir' }))
    expect(page()).toHaveTextContent(/members of the group see the wager/)
    await start()
    await heading('It snows')
    expect(sent(ROUNDS)).toEqual([expect.objectContaining({ groups: ['CHOIR'] })])
    expect(page()).toHaveTextContent('You and Choir see it')
    expect(await screen.findByText('The wager has started.')).toBeVisible()
  })

  it('are not there for somebody without a group, and nothing is sent about them', async () => {
    server[SNOW] = ok(MINE)
    server[ROUNDS] = ok(WITH_GUEST)
    await visit('/wagers/SNOW?view=bet')
    await heading('What do the others think?')
    await addGuest('Chau')
    expect(screen.queryByRole('checkbox')).toBeNull()
    await start()
    await heading('It snows')
    expect(sent(ROUNDS)[0]).not.toHaveProperty('groups')
  })

  it('are never others than the chosen ones, if one is gone', async () => {
    server[SNOW] = ok(MINE)
    server[GROUPS] = groups(CHOIR, QUIZ)
    server[ROUNDS] = refused(404, 'not_found')
    await visit('/wagers/SNOW?view=bet')
    await heading('What do the others think?')
    await addGuest('Chau')
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Quiz' }))
    server[GROUPS] = groups(CHOIR)
    await start()
    expect(await screen.findByText(/not in one of its groups any more/)).toBeVisible()
    await click('button', 'Back to the form')
    await waitFor(() => expect(screen.queryByRole('checkbox', { name: 'Quiz' })).toBeNull())
    expect(screen.getByRole('checkbox', { name: 'Choir' })).not.toBeChecked()
    server[ROUNDS] = ok(WITH_GUEST)
    await start()
    await heading('It snows')
    expect(sent(ROUNDS)[1]).not.toHaveProperty('groups')
  })

  it('wait with it on the device, by name', async () => {
    server[SNOW] = ok(MINE)
    server[GROUPS] = groups(CHOIR)
    await visit('/wagers/SNOW?view=bet')
    await heading('What do the others think?')
    await addGuest('Chau')
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Choir' }))
    connect(false)
    await start()
    await heading('It snows')
    server[ROUNDS] = refused(404, 'not_found')
    connect(true)
    const problem = await screen.findByRole('region', { name: 'Not saved' })
    expect(problem).toHaveTextContent(/not in one of its groups any more/)
    expect(problem).toHaveTextContent('Groups that see it: Choir')
  })
})

describe('who joins', () => {
  const TOKEN = 'QWERTZUIOPASDFGHJKLYXCVBNM'
  const LOOKUP = 'POST /api/invitations/lookup'
  const JOIN = 'POST /api/invitations/join'
  const offer = (terms: string, ...seen: object[]) =>
    ok({
      inviter: { name: 'Baani', username: 'baani' },
      joined: null,
      claim: {
        ...{ text: 'It snows', details: '', expectedOn: null, stakes: 'eur' },
        ...{ outcomes: ['Yes', 'No'], invited: [], terms, groups: seen },
        people: [{ kind: 'account', name: 'Baani', username: 'baani', leftAt: null }],
      },
    })
  const CHOIR_SEEN = { name: 'Choir', members: 3, member: true }

  it('sees the groups before, and again if one was added', async () => {
    server[LOOKUP] = offer('ONE', CHOIR_SEEN)
    server[JOIN] = refused(409, 'conflict')
    await visit(`/join#${TOKEN}`)
    expect(await items('Who else can see it?')).toEqual(['Choir, 3 members, you are one of them'])
    expect(page()).toHaveTextContent(/also yours, after the start.*If you take part, you agree/)
    const amount = screen.getByRole('spinbutton', { name: /bets? at most/ })
    await userEvent.clear(amount)
    await userEvent.type(amount, '5')
    server[LOOKUP] = offer('TWO', CHOIR_SEEN, { name: 'Quiz', members: 2, member: false })
    await click('button', 'Take part')
    expect(await screen.findByText(/The wager has changed.*nothing was sent/)).toBeVisible()
    expect(await items('Who else can see it?')).toEqual([
      'Choir, 3 members, you are one of them',
      'Quiz, 2 members',
    ])
    expect(sent(JOIN)).toEqual([expect.objectContaining({ terms: 'ONE' })])
  })

  it('reads nothing about groups if there are none', async () => {
    server[LOOKUP] = offer('ONE')
    await visit(`/join#${TOKEN}`)
    await screen.findByRole('list', { name: 'Who takes part' })
    expect(page()).not.toHaveTextContent(/groups? sees?/)
  })
})

describe('showing a wager to a group later', () => {
  it('asks the others, and says so before', async () => {
    server[SNOW] = ok(WAGER)
    server[GROUPS] = groups(CHOIR, QUIZ)
    server[PROPOSALS] = ok(
      proposed({
        proposer: 5,
        voters: PROPOSAL.voters.map(v => ({ ...v, agrees: v.participant === 5 || null })),
      })
    )
    await visit('/wagers/SNOW?view=details')
    expect(await screen.findByText('None. Only those who take part see it.')).toBeVisible()
    await choose('Show the wager to a group')
    await heading('Show the wager to a group')
    expect(page()).toHaveTextContent(
      /Baani K\. is asked\. Whoever does not answer for 7 days agrees too/
    )
    expect(page()).toHaveTextContent(/numbers, notes and amounts of everybody/)
    await click('button', 'Propose')
    expect(await screen.findByRole('alert')).toHaveTextContent('Choose a group.')
    await userEvent.click(screen.getByRole('radio', { name: 'Quiz, 2 members' }))
    await click('button', 'Propose')
    await heading('It snows')
    expect(sent(PROPOSALS)).toEqual([
      expect.objectContaining({ kind: 'share', share: { group: 'QUIZ', withdraw: false } }),
    ])
    expect(
      await screen.findByText(
        'You propose to show this wager to Quiz. It counts when all have agreed.'
      )
    ).toBeVisible()
  })

  it('happens at once if nobody else has an account', async () => {
    server[SNOW] = ok(WITH_GUEST)
    server[GROUPS] = groups(CHOIR)
    server[PROPOSALS] = ok({ ...WITH_GUEST, groups: [CHOIR] })
    await visit('/wagers/SNOW?view=show')
    expect(await screen.findByRole('radio', { name: /^Choir/ })).toBeChecked()
    expect(page()).not.toHaveTextContent('say yes')
    await click('button', 'Share')
    expect(await screen.findByText('Choir sees this wager now.')).toBeVisible()
  })

  it('shows how it is now if somebody was faster', async () => {
    server[SNOW] = ok(WAGER)
    server[GROUPS] = groups(CHOIR)
    server[PROPOSALS] = refused(409, 'share_proposed')
    await visit('/wagers/SNOW?view=show')
    await screen.findByRole('radio')
    server[SNOW] = ok(proposed())
    await click('button', 'Propose')
    await heading('It snows')
    expect(await screen.findByText(/It is not shared\./)).toBeVisible()
    expect(page()).toHaveTextContent('Baani K. proposes to show this wager to Quiz')
  })

  it('can be taken back, for which all are asked too', async () => {
    server[SNOW] = ok({ ...SEEN, groups: [{ ...CHOIR, member: false }] })
    server[PROPOSALS] = ok({
      ...proposed({ proposer: 5, share: { ...PROPOSAL.share!, withdraw: true } }),
      groups: [CHOIR],
    })
    await visit('/wagers/SNOW?view=details')
    expect((await items('Groups that see this wager'))[0]).toMatch(/^Choir since 10 Oct 2026/)
    expect(screen.queryByRole('link', { name: 'Choir' })).toBeNull() // omar is not in it
    await click('button', 'Do not show it to Choir any more')
    expect(await dialog()).toHaveTextContent(
      /Baani K\. is asked.*nor the numbers that people in it share with Choir themselves\. For each of these people, it sees that they have withdrawn a prediction/
    )
    await confirm('Propose')
    expect(
      await screen.findByText(/You propose that this wager is not shown any more to Quiz/, {
        selector: '[role=status] *',
      })
    ).toBeVisible()
    expect(sent(PROPOSALS)[0]).toMatchObject({ share: { group: 'CHOIR', withdraw: true } })
    expect(await screen.findByText(/^Quiz then does not see this wager any more/)).toBeVisible()
  })

  it('needs a connection', async () => {
    server[SNOW] = ok({ ...SEEN, proposals: proposed().proposals })
    const { unmount } = await visit('/wagers/SNOW')
    await heading('Baani K. proposes to show this wager to Quiz')
    await waitFor(async () => {
      const [name] = await caches.keys()
      expect(await (await caches.open(name)).match('/claims/SNOW')).toBeDefined()
    })
    unmount()
    connect(false)
    await visit('/wagers/SNOW')
    await screen.findByText(/can be out of date/)
    expect(page()).toHaveTextContent('Baani K. proposes to show this wager to Quiz')
    expect(button('Agree')).toBeNull()
    await click('button', 'Details')
    await openMore()
    expect(button(/Show the wager|Do not show/)).toBeNull()
  })
})

describe('the question who sees a wager', () => {
  it('says who and what is missing, and takes a yes', async () => {
    setWidth(1200)
    server[SNOW] = ok(proposed())
    server[VOTE] = ok({ ...SEEN, groups: [{ ...QUIZ, member: false }] })
    await visit('/wagers/SNOW')
    await click('button', 'See the whole wager')
    const card = await screen.findByRole('region', {
      name: 'Baani K. proposes to show this wager to Quiz',
    })
    expect(card).toHaveTextContent('Quiz has 2 members. You are not in it.')
    expect(card).toHaveTextContent('You: no answer yet')
    expect(card).toHaveTextContent('If you do not answer, that counts as a yes')
    expect(page()).toHaveTextContent('Your answer is missing')
    await openMore()
    // One reason for everything that is missing
    expect(screen.getByText(/^First all have to decide who sees the wager/)).toHaveTextContent(
      /you can propose something else/
    )
    await click('button', 'Answer the question')
    await screen.findByRole('button', { name: 'Agree' })
    expect(page()).toHaveTextContent(/amounts of everybody.*counts at once/)
    await click('button', 'Agree')
    expect(await screen.findByText('Quiz sees this wager now.')).toBeVisible()
    expect(sent(VOTE)).toEqual([expect.objectContaining({ agree: true })])
  })

  it('ends with a no', async () => {
    server[SNOW] = ok(proposed())
    server[VOTE] = ok(WAGER)
    await visit('/wagers/SNOW')
    await click('button', 'I do not agree')
    expect(await screen.findByText(/^Nothing changes about who sees the wager/)).toBeVisible()
  })

  it('stands beside a round that waits', async () => {
    server[SNOW] = ok({
      ...proposed(),
      rounds: [],
      waiting: {
        ...{ number: 1, createdAt: STARTED + 6 * HOUR },
        invitations: [],
        people: [
          { participant: 5, maxBet: null },
          { participant: 8, maxBet: null },
        ],
      },
      may: { ...proposed().may, answer: true },
    })
    await visit('/wagers/SNOW')
    await click('button', 'See the whole wager')
    await heading('It snows')
    expect(button('Answer the question')).toBeVisible()
    await click('button', 'Change my numbers')
    await heading('Change my numbers')
  })

  it('is on the start page and in the list', async () => {
    const line = (id: string, voted: boolean): ClaimSummary => ({
      ...{ id, text: id, stakes: 'eur', expectedOn: null, outcomes: MINE.outcomes, score: null },
      ...{
        probabilities: [7000, 3000],
        others: ['Baani'],
        usernames: [null],
        invited: [],
        waiting: false,
      },
      ...{ result: null, payout: null, updatedAt: STARTED, left: false, seenBy: null, bets: [] },
      ...{ hasBet: true, shared: true, createdAt: STARTED },
      proposals: [{ kind: 'share', disputed: false, voted }],
    })
    const proposals = [line('ASKED', false), line('ANSWERED', true)]
    server['GET /api/tasks'] = ok({
      ...{
        invitations: [],
        groupInvitations: [],
        notices: [],
        rounds: [],
        proposals,
        results: [],
        latest: [],
        hasClaims: true,
      },
      payments: { toGet: 0, toPay: 0, forOthers: 0 },
    })
    await visit('/')
    const asked = await screen.findByRole('region', { name: 'Do you agree?' })
    expect(within(asked).getByRole('link')).toHaveTextContent(/ASKED.*Your answer is missing/)
    const waiting = screen.getByRole('region', { name: 'Open' })
    expect(within(waiting).getByRole('link')).toHaveTextContent(/ANSWERED.*Question about a group/)
  })
})

describe('a wager for a member of the group who takes no part', () => {
  it('is a wager that one can only read', async () => {
    setWidth(1200)
    server[SNOW] = ok(FOR_MEMBER)
    await visit('/wagers/SNOW')
    await heading('It snows')
    expect(page()).toHaveTextContent('Open wager')
    expect(page()).toHaveTextContent('You see this wager in Choir.')
    expect(page()).toHaveTextContent('Each of them risks at most 10.00 €')
    expect(page()).toHaveTextContent('Omar K.')
    expect(page()).not.toHaveTextContent(/you risk|your numbers|you say|only you|Created/i)
    expect(page()).not.toHaveTextContent(/The others are asked if they agree/)
    expect(actions()).toEqual(['Log', 'Details', 'Predict this too'])
  })

  it('shows who pays and who disagrees, without anything to mark or to answer', async () => {
    setWidth(1200)
    const settlement = { id: 1, from: 8, to: 5, amount: 500, receivedAt: null, mayMark: false }
    server[SNOW] = ok({
      ...FOR_MEMBER,
      ...FINISHED,
      settlements: [settlement],
      logs: [{ participant: 8, score: 0.4, waits: false, groups: [CHOIR] }],
      proposals: [
        {
          ...PROPOSAL,
          ...{ kind: 'result', share: null, link: null, endsAt: null },
          result: { outcome: 2, knownOn: '2026-10-12', knownAt: STARTED, allRounds: false },
          voters: [
            { participant: 5, agrees: false, silentUntil: null },
            { participant: 8, agrees: true, silentUntil: null },
          ],
        },
      ],
    } as Claim)
    await visit('/wagers/SNOW')
    await heading('It snows')
    expect(await items('Who pays')).toEqual(['Baani K. pays Omar K. 5.00 €'])
    expect(page()).toHaveTextContent('Result disputed')
    expect(page()).toHaveTextContent('Omar K.: does not agree')
    expect(page()).toHaveTextContent('Baani K. shares all numbers for it with Choir.')
    expect(actions()).toEqual(['Log', 'Details', 'Predict again'])
  })

  it('says only that a round waits', async () => {
    setWidth(1200)
    server[SNOW] = ok({
      ...FOR_MEMBER,
      ...{ rounds: [], entries: [] },
      waiting: {
        ...{ number: 1, createdAt: STARTED },
        ...{ people: [], invitations: [] },
      },
    })
    await visit('/wagers/SNOW')
    await heading('It snows')
    expect(page()).toHaveTextContent('Open wager')
    expect(page()).toHaveTextContent('The wager waits for answers. You see its numbers once it')
  })

  it('can be predicted, with its text only', async () => {
    server[SNOW] = ok({ ...FOR_MEMBER, ...FINISHED })
    await visit('/wagers/SNOW')
    await click('button', 'Predict again')
    expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveValue('It snows')
    expect(page()).toHaveTextContent('Filled in with the text from a group.')
    expect(page()).not.toHaveTextContent(/Baani|Omar K|80%|30%/)
  })
})

it('a group lists its wagers with who takes part and how they stand', async () => {
  server['GET /api/groups/CHOIR'] = ok(
    group({
      shared: [
        {
          ...LINE,
          wager: {
            people: [party('you', 'omar', 'omar'), party('account', 'Baani K.', 'baani')],
            waiting: true,
            disputed: true,
            ...{ bets: [], stakes: 'eur' },
          },
        },
        { ...LINE, id: 'RAIN', text: 'It rains' },
      ],
    })
  )
  await visit('/groups/CHOIR')
  await heading('Choir')
  const [wager, prediction] = await items('Shared predictions and wagers')
  expect(wager).toMatch(/It snowsYou and Baani K\. \(baani\), since/)
  expect(wager).toMatch(/With all numbers of Baani K\. \(baani\).*waits for answers.*disputed/)
  expect(prediction).toMatch(/It rainsPredictionBaani K\. \(baani\), since/)
})

it('says to whoever takes part who sees it, also while they type for a wager that waits', async () => {
  server[SNOW] = ok({
    ...{ ...SEEN, logGroups: [QUIZ], rounds: [], may: { ...SEEN.may, answer: true } },
    waiting: {
      ...{ number: 1, createdAt: STARTED, invitations: [] },
      people: [
        { participant: 5, maxBet: 1000 },
        { participant: 8, maxBet: null },
      ],
    },
  })
  await visit('/wagers/SNOW')
  expect(
    await screen.findByText(/Participants and Choir see it · Quiz sees all your numbers/)
  ).toBeVisible()
  await click('button', 'Change my numbers')
  await heading('Change my numbers')
  expect(page()).toHaveTextContent(/Choir sees this wager, and so your numbers, your amount/)
  expect(page()).toHaveTextContent('Quiz sees your numbers and your note too.')
})

it('says to whoever leaves the first round what the group sees', async () => {
  server[SNOW] = ok({
    ...SEEN,
    ...{ rounds: [], entries: [], logGroups: [CHOIR] },
    waiting: {
      ...{ number: 1, createdAt: STARTED, invitations: [] },
      people: [
        { participant: 5, maxBet: 1000 },
        { participant: 8, maxBet: null },
      ],
    },
    may: { ...SEEN.may, leaveRound: true },
  })
  await visit('/wagers/SNOW')
  await click('button', /^Do not take part/)
  expect(await dialog()).toHaveTextContent('Choir sees that you have withdrawn a prediction.')
})
