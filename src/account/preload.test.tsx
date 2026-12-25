import { act, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BAANI,
  connect,
  delayed,
  heading,
  inAnotherTab,
  logIn,
  NOT_LOGGED_IN,
  ok,
  OMAR,
  refused,
  senders,
  sent,
  server,
  startFakeServer,
  visit,
} from '../test/fakeServer'
import { CHOIR, group, LINE, MINE, OF_BAANI, RESULT, SHARED, WAGER } from '../test/sharedClaims'
import type { Claim } from './claims'
import { readCopy, writeCopy } from './copies'

/** What the browser has kept of others is up to date after the next visit with a connection. */

const GONE_BODY = { error: { code: 'not_found', message: '' } }
const GONE = refused(404, 'not_found')
const BROKEN = refused(500, 'internal')
const FINISHED: Claim = { ...WAGER, result: RESULT }
const PEOPLE = { people: [{ name: 'Baani K.', username: 'baani' }] }

const NOTHING_OPEN = { open: [], predictions: [], wagers: [], tasks: {}, payments: {} }

/** As if the user had opened these pages */
const keep = async (pages: Record<string, unknown>) => {
  for (const [address, data] of Object.entries(pages)) await writeCopy(OMAR.key, address, data)
}
const copyOf = async (address: string) => (await readCopy(OMAR.key, address))?.data ?? null
const get = (address: string) => `GET /api${address}`
const requests = (address: string) => sent(get(address)).length
const FIVE_MINUTES = 5 * 60_000
/** The user comes back to the page. */
const comeBack = () => act(() => void document.dispatchEvent(new Event('visibilitychange')))
/** Everything is quiet: requests, copies */
const settle = () => act(() => new Promise(resolve => setTimeout(resolve, 100)))

beforeEach(() => {
  const cleanUp = startFakeServer()
  logIn()
  return cleanUp
})

describe('the copies after the next visit', () => {
  it.each<[string, string, object, object]>([
    ['a claim of a group', '/claims/SNOW', OF_BAANI, { ...OF_BAANI, entries: [] }],
    ['a result that was cleared', '/claims/SNOW', FINISHED, WAGER],
    ['a group', '/groups/CHOIR', group({ shared: [LINE] }), group()],
    ['the groups', '/groups', { groups: [CHOIR] }, { groups: [] }],
    ['the blocked people', '/blocks', PEOPLE, { people: [] }],
    ['the people of earlier wagers', '/people', PEOPLE, { people: [] }],
    ['a list with a query', '/claims?kind=wagers', { claims: [LINE] }, { claims: [] }],
  ])('have the present state: %s', async (_, address, before, after) => {
    await keep({ [address]: before })
    server[get(address)] = ok(after)
    await visit('/privacy')
    await waitFor(async () => expect(await copyOf(address)).toEqual(after))
  })

  it.each([
    [404, 'not_found'],
    [403, 'not_allowed'],
  ])('are gone if the server does not show the page any more: %i', async (status, code) => {
    await keep({ '/claims/SNOW': WAGER, '/groups/CHOIR': group() })
    server[get('/claims/SNOW')] = refused(status, code)
    server[get('/groups/CHOIR')] = ok(group())
    await visit('/privacy')
    await waitFor(async () => expect(await copyOf('/claims/SNOW')).toBeNull())
    expect(await copyOf('/groups/CHOIR')).not.toBeNull()
  })

  it('are up to date except for a page that fails, which is tried again', async () => {
    const ids = Array.from({ length: 9 }, (_, i) => `SNOW${i}`)
    for (const id of ids) {
      await keep({ [`/claims/${id}`]: { ...WAGER, id } })
      server[get(`/claims/${id}`)] = id === 'SNOW4' ? BROKEN : GONE
    }
    await visit('/privacy')
    await waitFor(async () => {
      const left = await Promise.all(ids.map(id => copyOf(`/claims/${id}`)))
      expect(left.filter(copy => copy !== null)).toEqual([{ ...WAGER, id: 'SNOW4' }])
    })
    server[get('/claims/SNOW4')] = GONE
    await comeBack()
    await waitFor(async () => expect(await copyOf('/claims/SNOW4')).toBeNull())
  })

  it('are loaded also if the server cannot say what is open', async () => {
    server[get('/me/offline')] = BROKEN
    await keep({ '/claims/SNOW': WAGER })
    server[get('/claims/SNOW')] = GONE
    await visit('/privacy')
    await waitFor(async () => expect(await copyOf('/claims/SNOW')).toBeNull())
  })

  it('are not loaded again soon, nor after everything that is saved', async () => {
    const now = vi.spyOn(Date, 'now')
    const start = performance.timeOrigin + performance.now()
    now.mockImplementation(() => start)
    await keep({ '/claims/SNOW': WAGER })
    server[get('/claims/SNOW')] = ok(WAGER)
    await visit('/privacy')
    await waitFor(() => expect(requests('/claims/SNOW')).toBe(1))
    await settle()
    await comeBack()
    await settle()
    expect(requests('/claims/SNOW')).toBe(1)
    now.mockImplementation(() => start + FIVE_MINUTES)
    await comeBack()
    await waitFor(() => expect(requests('/claims/SNOW')).toBe(2))
  })

  it('are not loaded a second time if they came with what is open', async () => {
    server[get('/me/offline')] = ok({ ...NOTHING_OPEN, open: [WAGER] })
    await keep({ '/claims/SNOW': FINISHED, '/blocks': PEOPLE })
    await visit('/privacy')
    await waitFor(async () => expect(await copyOf('/blocks')).toEqual({ people: [] }))
    expect(await copyOf('/claims/SNOW')).toEqual(WAGER)
    expect(requests('/claims/SNOW')).toBe(0)
  })

  it('stay without a request if there is nobody else in a prediction of the user', async () => {
    await keep({ '/claims/SNOW': { ...MINE, result: RESULT }, '/blocks': PEOPLE })
    await visit('/privacy')
    await waitFor(async () => expect(await copyOf('/blocks')).toEqual({ people: [] }))
    await settle()
    expect(requests('/claims/SNOW')).toBe(0)
    expect(await copyOf('/claims/SNOW')).not.toBeNull()
  })

  it.each<[string, Claim, Claim]>([
    ['a wager that others have joined since, and that is finished', MINE, FINISHED],
    ['a prediction whose result was set elsewhere', MINE, { ...MINE, result: RESULT }],
    ['one in a group of which the user is not a member any more', SHARED, MINE],
  ])('are loaded of what belonged to the user alone: %s', async (_, copied, present) => {
    const over = { ...copied, result: copied === SHARED ? RESULT : null }
    const now = { ...present, result: RESULT }
    server[get('/me/offline')] = ok(NOTHING_OPEN)
    await keep({ '/claims/SNOW': over })
    server[get('/claims/SNOW')] = ok(now)
    await visit('/privacy')
    await waitFor(async () => expect(await copyOf('/claims/SNOW')).toEqual(now))
  })

  it('have a result that waited for the connection', async () => {
    const PUT = 'PUT /api/claims/SNOW/result'
    const over: Claim = { ...MINE, result: RESULT }
    const body = { outcome: 1, knownOn: RESULT.knownOn }
    const waiting = { key: 'k1', owner: OMAR.key, madeAt: 1 }
    const change = { kind: 'result', claim: MINE, body }
    localStorage.setItem('howsure.waiting.k1', JSON.stringify({ ...waiting, change }))
    const late = delayed(over)
    server[PUT] = late.answer
    server[get('/me/offline')] = ok({ ...NOTHING_OPEN, open: [MINE] })
    await visit('/privacy')
    await waitFor(async () => expect(await copyOf('/claims/SNOW')).toEqual(MINE))
    await waitFor(() => expect(sent(PUT)).toHaveLength(1))
    server[get('/me/offline')] = ok(NOTHING_OPEN)
    await late.arrive()
    await waitFor(async () => expect(await copyOf('/claims/SNOW')).toEqual(over))
  })

  it('are not asked for any more once the session has ended', async () => {
    const addresses = Array.from({ length: 40 }, (_, i) => `/claims/SNOW${i}`)
    for (const address of addresses) {
      await keep({ [address]: WAGER })
      server[get(address)] = NOT_LOGGED_IN
    }
    await visit('/privacy')
    await settle()
    const asked = addresses.filter(address => requests(address) > 0)
    expect(asked.length).toBeGreaterThan(0)
    expect(asked.length).toBeLessThanOrEqual(4)
  })

  it('stay as they are without a connection, or if it breaks off', async () => {
    const pages = Object.fromEntries(
      Array.from({ length: 9 }, (_, i) => [`/claims/SNOW${i}`, { ...WAGER, id: `SNOW${i}` }])
    )
    await keep(pages)
    for (const address of Object.keys(pages)) server[get(address)] = 'offline'
    const { unmount } = await visit('/privacy')
    await settle()
    const asked = Object.keys(pages).filter(address => requests(address) > 0)
    expect(asked.length).toBeGreaterThan(0)
    expect(asked.length).toBeLessThanOrEqual(4)
    unmount()

    connect(false)
    for (const address of Object.keys(pages)) server[get(address)] = GONE
    await visit('/privacy')
    await settle()
    for (const address of Object.keys(pages)) expect(await copyOf(address)).not.toBeNull()
  })

  it('are not taken from the next account by an answer for the last one', async () => {
    const late = delayed(GONE_BODY, 404)
    const addresses = Array.from({ length: 9 }, (_, i) => `/claims/SNOW${i}`)
    for (const address of addresses) {
      await keep({ [address]: WAGER })
      server[get(address)] = late.answer
    }
    await visit('/privacy')
    await waitFor(() => expect(addresses.filter(a => requests(a) > 0)).toHaveLength(4))
    await writeCopy(BAANI.key, addresses[8], WAGER)
    server[get(addresses[8])] = ok(WAGER)
    inAnotherTab(BAANI)
    await late.arrive()
    await settle()
    // Her own copies are loaded for her, and none of the others
    expect(senders(get(addresses[8]))).toEqual([OMAR.key, BAANI.key])
    expect((await readCopy(BAANI.key, addresses[8]))?.data).toEqual(WAGER)
    expect(addresses.slice(0, 5).map(requests)).toEqual([0, 0, 0, 0, 0])
  })

  it('are not replaced or dropped by an answer that is older than what is opened meanwhile', async () => {
    const CHANGED = { ...WAGER, text: 'It pours' }
    await keep({ '/claims/SNOW': WAGER })
    const late = delayed(GONE_BODY, 404)
    server[get('/claims/SNOW')] = late.answer
    await visit('/privacy')
    await waitFor(() => expect(requests('/claims/SNOW')).toBe(1))
    server[get('/claims/SNOW')] = ok(CHANGED)
    act(() => {
      window.history.pushState(null, '', '/claims/SNOW')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    await heading('It pours')
    await waitFor(async () => expect(await copyOf('/claims/SNOW')).toEqual(CHANGED))
    await late.arrive()
    await settle()
    expect(await copyOf('/claims/SNOW')).toEqual(CHANGED)
  })
})
