import type { APIResponse } from '@playwright/test'
import { readMail } from './helpers/mail'
import { operations, pathOf, problemsWith } from './helpers/openapi'
import { expect, test } from './helpers/test'

test('the server answers every request as in openapi.yaml', async ({
  playwright,
  baseURL,
  address,
}) => {
  const request = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { 'X-Forwarded-For': '10.255.0.1' },
  })
  const succeeded = new Set<string>()
  const failed = new Set<string>()
  const send = async (method: string, path: string, data?: object): Promise<APIResponse> => {
    const response = await request.fetch(`/api${path}`, { method, data })
    const status = response.status()
    expect(problemsWith(method, response.url(), status, await response.text())).toBeNull()
    ;(status < 400 ? succeeded : failed).add(`${method} ${pathOf(response.url())}`)
    return response
  }

  // Without a session, or with a wrong body
  await send('GET', '/me')
  await send('PATCH', '/me', { username: 'x' })
  await send('POST', '/login', { email: 'nothing' })
  await send('POST', '/login/confirm', { token: 'unknown' })
  await send('POST', '/login/lookup', { token: 'unknown' })
  await send('POST', '/logout', { all: true })
  await send('GET', '/claims?kind=predictions')
  await send('POST', '/claims', {})
  await send('GET', '/tasks')
  await send('POST', '/reminders/off', { token: 'unknown' })
  await send('GET', '/me/export')
  await send('POST', '/me/email', { email: address })
  await send('POST', '/me/deletion')

  await send('GET', '/health')
  await send('POST', '/login', { email: address })
  const { link } = await readMail(address)
  await send('POST', '/login/lookup', { token: link.split('#')[1] })
  await send('POST', '/login/confirm', { token: link.split('#')[1] })
  await send('GET', '/me')
  await send('POST', '/claims', {}) // no username yet
  await send('GET', '/me/stats')
  await send('GET', '/me/offline')
  await send('PATCH', '/me', { username: `api${Date.now() % 1e9}` })

  await send('POST', '/claims', {}) // not valid
  await send('GET', '/claims/UNKNOWN')
  await send('PATCH', '/claims/UNKNOWN', {})
  await send('DELETE', '/claims/UNKNOWN')
  await send('POST', '/claims/UNKNOWN/entries', { probabilities: [] })
  await send('DELETE', '/claims/UNKNOWN/entries/1')
  await send('POST', '/claims/UNKNOWN/rounds', {})
  const today = new Date().toISOString().slice(0, 10)
  await send('PUT', '/claims/UNKNOWN/result', { outcome: null, knownOn: today })
  await send('DELETE', '/claims/UNKNOWN/result')

  const draft = { text: 'It rains', outcomes: ['Yes', 'No'], probabilities: [7000, 3000] }
  const claim = await (await send('POST', '/claims', draft)).json()
  const path = `/claims/${claim.id}`
  await send('DELETE', `${path}/entries/${claim.entries[0].id}`) // the only one
  await send('POST', `${path}/entries`, { probabilities: [6000, 4000], note: 'Sun' })
  await send('PATCH', path, { outcomes: [{ label: 'A' }, { label: 'B' }] }) // fixed
  await send('GET', path)
  await send('GET', '/claims?kind=predictions')
  await send('PATCH', path, { text: 'It snows', expectedOn: today })
  await send('GET', '/tasks')
  await send('DELETE', `${path}/entries/${claim.entries[0].id}`)
  await send('PUT', `${path}/result`, { outcome: null, knownOn: today })
  await send('PUT', `${path}/result`, { outcome: claim.outcomes[0].id, knownOn: today })
  await send('GET', path)
  await send('GET', '/claims?kind=predictions')
  await send('GET', '/me/stats')
  await send('DELETE', `${path}/result`)

  const bet = { probabilities: [6000, 4000], maxBet: 500 }
  const guest = { ...bet, name: 'Baani', probabilities: [1000, 9000] }
  await send('POST', `${path}/rounds`, {
    stakes: 'eur',
    own: bet,
    guests: [{ ...guest, name: '' }],
  })
  await send('POST', `${path}/rounds`, { stakes: 'eur', own: bet, guests: [guest] })
  await send('GET', path)
  await send('GET', '/me/offline')
  await send('PUT', `${path}/result`, { outcome: claim.outcomes[1].id, knownOn: today })
  await send('GET', '/claims?kind=wagers')
  await send('DELETE', path)

  const calculated = {
    ...draft,
    probabilities: undefined,
    stakes: 'eur',
    participants: [guest, { ...bet, name: null }],
    result: { outcome: 0, knownOn: today },
  }
  await send('POST', '/wagers', { ...calculated, participants: [guest] })
  await send('POST', '/wagers', calculated)

  await send('PATCH', '/me', { remindResult: false })
  await send('PATCH', '/me', { displayName: 'Bob' })
  await send('GET', '/me/export')
  const next = `new.${address}`
  const { confirmation } = await (await send('POST', '/me/email', { email: next })).json()
  const { code } = await readMail(next)
  await send('POST', '/me/email/confirm', { confirmation: 'UNKNOWN', code })
  await send('POST', '/me/email/confirm', { confirmation, code })
  const deletion = await (await send('POST', '/me/deletion')).json()
  await send('POST', '/me/deletion/confirm', { ...deletion, code: '' })
  await send('POST', '/logout', {})
  await send('POST', '/login', { email: next })
  await send('POST', '/login/confirm', { token: (await readMail(next, 3)).link.split('#')[1] })
  await send('POST', '/me/deletion/confirm', { ...deletion, code: (await readMail(next, 2)).code })
  await request.dispose()

  // A reminder takes a day, too long for this test. The Go tests turn them off.
  expect([...succeeded, 'POST /reminders/off'].sort()).toEqual([...operations].sort())
  expect([...failed, 'GET /health'].sort()).toEqual([...operations].sort())
})
