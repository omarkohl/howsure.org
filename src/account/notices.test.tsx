import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it } from 'vitest'
import { logIn, ok, refused, sent, server, startFakeServer, visit } from '../test/fakeServer'
import type { ClaimSummary } from './claims'
import type { Tasks } from './startLists'

const notice = (id: number, rest: Partial<Tasks['notices'][number]> = {}) => ({
  ...{ id, kind: 'declined', name: 'bob', username: 'bob', createdAt: 1800000000 },
  claim: { id: 'RAIN', text: 'It rains', isWager: false },
  ...rest,
})
const NONE = {
  ...{ invitations: [], groupInvitations: [], notices: [], rounds: [], proposals: [] },
  ...{ results: [], latest: [], hasClaims: true },
  payments: { toGet: 0, toPay: 0, forOthers: 0 },
}
const news = () => within(screen.getByRole('list', { name: 'News of your invitations' }))
const table = () => within(screen.getByRole('group', { name: 'The table' }))
const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }))

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  return stop
})

it('tells who does not take part and who has not answered, until the user closes it', async () => {
  server['GET /api/tasks'] = ok({
    ...NONE,
    notices: [
      notice(2, {
        ...{ kind: 'expired', name: 'Eve', username: null },
        claim: { id: 'SNOW', text: 'It snows', isWager: true },
      }),
      notice(1),
    ],
  })
  server['DELETE /api/notices/2'] = { status: 204 }
  server['DELETE /api/notices/1'] = refused(500, 'internal')
  await visit('/')
  const [eve, bob] = await screen
    .findByRole('list', { name: 'News of your invitations' })
    .then(list => within(list).getAllByRole('listitem'))
  expect(eve).toHaveTextContent('Eve has not answered in time: “It snows”.')
  expect(within(eve).getByRole('link', { name: 'Look at the wager' })).toBeVisible()
  expect(bob).toHaveTextContent(
    'bob does not take part in “It rains”.It is a prediction of yours again.'
  )
  expect(screen.queryByText('Nothing waits for you now.')).toBeNull()
  // It is no question
  expect(table().getByText('Tap a friend to bet with them')).toBeVisible()

  await userEvent.click(within(eve).getByRole('button', { name: 'Close' }))
  expect(sent('DELETE /api/notices/2')).toHaveLength(1)
  expect(news().getAllByRole('listitem')).toHaveLength(1)
  await click('Close')
  expect(await news().findByRole('alert')).toBeVisible()
})

it('tells that the link of a guest went to somebody else', async () => {
  server['GET /api/tasks'] = ok({
    ...NONE,
    notices: [notice(1, { kind: 'not_mine', name: 'Nora', username: null, claim: null })],
  })
  await visit('/')
  const news = await screen.findByRole('list', { name: 'News of your invitations' })
  expect(news).toHaveTextContent('opened the link for Nora says that these wagers are not theirs')
  expect(within(news).queryByRole('link')).toBeNull()
})

it('shows whoever has not answered at the table, with the wager', async () => {
  const claim = {
    ...{ id: 'RAIN', text: 'It rains', expectedOn: null, others: [], usernames: [], bets: [] },
    ...{ probabilities: [7000, 3000], updatedAt: 1, result: null, stakes: 'eur', payout: null },
    ...{
      score: null,
      waiting: true,
      hasBet: false,
      shared: false,
      left: false,
      seenBy: null,
      proposals: [],
    },
    outcomes: [
      { id: 1, label: 'Yes' },
      { id: 2, label: 'No' },
    ],
    invited: [
      { name: 'bob', username: 'bob' },
      { name: 'Eve', username: null },
      { name: 'Invited by email', username: null },
    ],
  } satisfies ClaimSummary
  server['GET /api/tasks'] = ok({ ...NONE, rounds: [claim] })
  server['GET /api/claims?kind=wagers'] = ok({ claims: [claim] })
  await visit('/')
  await userEvent.click(await table().findByRole('button', { name: /^bob/ }))
  expect(table().getByText('open with bob')).toBeVisible()
  expect(screen.getByRole('region', { name: 'Open' })).toHaveTextContent(
    'Waiting for bob, Eve and Invited by email'
  )
  expect(table().getByRole('button', { name: /^Eve/ })).toBeVisible()
  expect(table().queryByRole('button', { name: /email/ })).toBeNull()
})

it('starts the form for the wager with whom to invite again', async () => {
  server['GET /api/tasks'] = ok({ ...NONE, notices: [notice(1)] })
  await visit('/')
  await userEvent.click(await screen.findByRole('link', { name: 'Invite bob again' }))
  expect(window.location.pathname + window.location.search + window.location.hash).toMatch(
    /\/RAIN\?view=bet$/
  )
  const draft = Object.entries({ ...sessionStorage, ...localStorage }).find(([k]) =>
    k.includes('bet.RAIN')
  )
  expect(draft?.[1]).toContain('"@bob"')
})
