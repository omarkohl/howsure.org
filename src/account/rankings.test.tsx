import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  connect,
  logIn,
  ok,
  refused,
  sent,
  server,
  startFakeServer,
  visit,
} from '../test/fakeServer'
import { group } from '../test/sharedClaims'
import type { ResultOf } from './api'

type Rankings = ResultOf<'/groups/{id}/rankings', 'get'>
type Place = Rankings['allTime']['wagers']['places'][number]

const ADDRESS = 'GET /api/groups/CHOIR/rankings'
const omar = { member: 1, name: 'omar', username: 'omar', you: true }
const baani = { member: 2, name: 'Baani K.', username: 'baani', you: false }
const devi = { member: 3, name: 'devi', username: 'devi', you: false }
const ranked = (who: object, rank: number, score: number, count: number) =>
  ({ ...who, rank, score, count }) as Place
const without = (who: object, count: number) =>
  ({ ...who, rank: null, score: null, count }) as Place

const NOBODY = [without(omar, 0), without(baani, 0), without(devi, 0)]
const RANKINGS: Rankings = {
  year: 2026,
  thisYear: {
    wagers: {
      minimum: 5,
      places: [ranked(baani, 1, 0.24, 6), ranked(omar, 2, -0.1, 5), without(devi, 4)],
    },
    predictions: {
      minimum: 10,
      places: [ranked(omar, 1, 0.18, 12), ranked(devi, 1, 0.18, 10), without(baani, 1)],
    },
  },
  allTime: {
    wagers: {
      minimum: 5,
      places: [ranked(omar, 1, 0, 20), ranked(baani, 1, 0, 20), ranked(devi, 3, -1.5, 5)],
    },
    predictions: { minimum: 10, places: NOBODY },
  },
}

beforeEach(() => {
  startFakeServer()
  logIn()
  server['GET /api/groups/CHOIR'] = ok(group())
  server[ADDRESS] = ok(RANKINGS)
})

/** Each row, with "|" between the cells */
const rows = async (name: string) => {
  const table = await screen.findByRole('table', { name })
  return within(table)
    .getAllByRole('row')
    .slice(1)
    .map(row => Array.from(row.children, cell => cell.textContent).join('|'))
}

describe('the rankings of a group', () => {
  it('say who is better, by how much, and why somebody has no place', async () => {
    await visit('/groups/CHOIR')
    expect(sent(ADDRESS)).toEqual([])
    await userEvent.click(await screen.findByRole('tab', { name: 'Rankings' }))
    expect(window.location.search).toBe('?view=rankings')
    expect(await rows('Wagers')).toEqual([
      '1|Baani K. (baani)|+0.24|6',
      '2|omar You|−0.10|5',
      '–|devi|–|4 of 5',
    ])
    expect(await rows('Predictions')).toEqual([
      '1|omar You|0.18|12',
      '1|devi|0.18|10',
      '–|Baani K. (baani)|–|1 of 10',
    ])
    const headers = within(screen.getByRole('table', { name: 'Wagers' })).getAllByRole(
      'columnheader'
    )
    expect(headers.map(h => h.textContent)).toEqual(['Place', 'Name', 'Score', 'Wagers'])
    expect(screen.getByRole('row', { name: /omar You −0\.10/ })).toHaveAttribute(
      'aria-current',
      'true'
    )

    // The table with the wagers behind it, the others beside the user
    expect(screen.getByRole('link', { name: 'See the details' })).toHaveAttribute(
      'href',
      expect.stringMatching(
        /^\/wagers#is:finished\+is:wager\+group:\w+\+after:2026\+show:baani\+show:devi$/
      )
    )
    const wagers = screen.getByRole('region', { name: 'Wagers' })
    expect(wagers).toHaveTextContent(/More is better/)
    expect(wagers).toHaveTextContent(/at least 5 wagers/)
    const predictions = screen.getByRole('region', { name: 'Predictions' })
    expect(predictions).toHaveTextContent(/less is better/)
    expect(predictions).toHaveTextContent(/at least 10 predictions/)
    expect(predictions).toHaveTextContent(/numbers that somebody shares from a wager/i)
    expect(screen.getByRole('main')).toHaveTextContent(
      /shared with the group before its result was known/
    )
  })

  it('are for this year or for all time', async () => {
    await visit('/groups/CHOIR?view=rankings')
    const pill = (name: string) => screen.getByRole('button', { name })
    await rows('Wagers')
    expect(pill('This year (2026)')).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(pill('All time'))
    expect(await rows('Wagers')).toEqual([
      '1|omar You|0.00|20',
      '1|Baani K. (baani)|0.00|20',
      '3|devi|−1.50|5',
    ])
    expect(await rows('Predictions')).toContain('–|omar You|–|0 of 10')
    expect(sent(ADDRESS)).toHaveLength(1)
  })

  it('stay on no device', async () => {
    const { unmount } = await visit('/groups/CHOIR?view=rankings')
    await rows('Wagers')
    unmount()
    connect(false)
    await visit('/groups/CHOIR?view=rankings')
    expect(await screen.findByText('The rankings need a connection.')).toBeVisible()
    expect(screen.queryByRole('table')).toBeNull()
    await userEvent.click(screen.getByRole('tab', { name: 'Shared' }))
    expect(await screen.findByText(/^Nothing is shared at the moment/)).toBeVisible()
    connect(true)
  })

  it('can be asked for again after an error', async () => {
    server[ADDRESS] = refused(500, 'internal')
    await visit('/groups/CHOIR?view=rankings')
    expect(await screen.findByRole('alert')).toHaveTextContent('Message of internal')
    server[ADDRESS] = ok(RANKINGS)
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await waitFor(async () => expect(await rows('Wagers')).toHaveLength(3))
  })
})
