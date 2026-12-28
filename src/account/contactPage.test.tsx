import { afterEach, beforeEach, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { goByMenu, heading, logIn, ok, server, startFakeServer, visit } from '../test/fakeServer'

let stop: () => void
beforeEach(() => {
  stop = startFakeServer()
  server['GET /api/contact'] = ok({
    contact: { name: 'Ada Lovelace', email: 'ada@howsure.example' },
  })
})
afterEach(() => stop())

it('says to visitors who runs the site, and how to reach them', async () => {
  await visit('/contact')
  await heading('Contact')
  expect(await screen.findByText('Ada Lovelace')).toBeVisible()
  expect(screen.getByRole('link', { name: 'ada@howsure.example' })).toHaveAttribute(
    'href',
    'mailto:ada@howsure.example'
  )
})

it('is in the menu with an account', async () => {
  logIn()
  await visit('/')
  await goByMenu('Contact')
  expect(await screen.findByText('Ada Lovelace')).toBeVisible()
})

it('admits it if the server does not know', async () => {
  server['GET /api/contact'] = ok({ contact: null })
  await visit('/contact')
  expect(await screen.findByText(/does not say who they are/)).toBeVisible()
})

it('says when the server cannot be reached', async () => {
  server['GET /api/contact'] = 'offline'
  await visit('/contact')
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeVisible()
})
