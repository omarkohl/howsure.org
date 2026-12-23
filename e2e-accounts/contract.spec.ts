import type { APIResponse } from '@playwright/test'
import { readMail } from './helpers/mail'
import { operations, problemsWith } from './helpers/openapi'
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
  const check = async (method: string, response: APIResponse) => {
    const status = response.status()
    expect(problemsWith(method, response.url(), status, await response.text())).toBeNull()
    const operation = `${method} ${new URL(response.url()).pathname.replace(/^\/api/, '')}`
    ;(status < 400 ? succeeded : failed).add(operation)
  }
  const post = async (path: string, data: object) => {
    const response = await request.post(`/api${path}`, { data })
    await check('POST', response)
    return response
  }

  // Without a session or with a wrong body
  await check('GET', await request.get('/api/me'))
  await check('PATCH', await request.patch('/api/me', { data: { username: 'x' } }))
  await post('/login', { email: 'nothing' })
  await post('/login/confirm', { token: 'unknown' })
  await post('/login/lookup', { token: 'unknown' })
  await post('/logout', { all: true })

  await check('GET', await request.get('/api/health'))
  await post('/login', { email: address })
  const { link } = await readMail(address)
  await post('/login/lookup', { token: link.split('#')[1] })
  await post('/login/confirm', { token: link.split('#')[1] })
  await check('GET', await request.get('/api/me'))
  const username = `api${Date.now() % 1e9}`
  await check('PATCH', await request.patch('/api/me', { data: { username } }))
  await post('/logout', {})
  await request.dispose()

  expect([...succeeded].sort()).toEqual([...operations].sort())
  expect([...failed, 'GET /health'].sort()).toEqual([...operations].sort())
})
