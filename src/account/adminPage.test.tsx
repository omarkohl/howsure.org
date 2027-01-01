import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it } from 'vitest'
import {
  goByMenu,
  heading,
  logIn,
  ok,
  OMAR,
  openMenu,
  refused,
  sent,
  server,
  startFakeServer,
  visit,
} from '../test/fakeServer'

const click = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const field = (name: string) => screen.getByRole('textbox', { name })
const part = (name: string) => within(screen.getByRole('region', { name }))

const logInAsAdmin = () => {
  logIn()
  server['GET /api/me'] = ok({ ...OMAR, admin: true })
  server['GET /api/admin/statistics'] = ok({
    active: 4,
    total: { accounts: 7, wagers: 12, predictions: 30 },
    accepted: 9,
    returning: 3,
    months: [
      { month: '2026-12', accounts: 2, wagers: 5, predictions: 9 },
      { month: '2026-11', accounts: 0, wagers: 1, predictions: 3 },
    ],
  })
}

beforeEach(startFakeServer)

it('is only in the menu of an admin', async () => {
  logIn()
  await visit('/')
  await openMenu()
  expect(screen.getByRole('link', { name: 'Account' })).toBeVisible()
  expect(screen.queryByRole('link', { name: 'Site admin' })).toBeNull()
})

it('has nothing for others who open the address', async () => {
  logIn()
  server['GET /api/admin/statistics'] = refused(403, 'not_allowed', 'Only for admins')
  await visit('/admin')
  expect(await screen.findByText('Only for admins')).toBeVisible()
  expect(screen.queryByRole('textbox')).toBeNull()
})

it('shows only totals', async () => {
  logInAsAdmin()
  await visit('/')
  await goByMenu('Site admin')
  await heading('Site admin')
  expect(await screen.findByText(/^4 of 7 accounts were here/)).toBeVisible()
  expect(screen.getByText('Accepted invitations to wagers: 9')).toBeVisible()
  expect(screen.getByText('Accounts in two or more wagers: 3')).toBeVisible()
  const rows = screen.getAllByRole('row').map(row => row.textContent)
  expect(rows).toEqual([
    'MonthNew accountsWagersPredictions',
    'December 2026259',
    'November 2026013',
    'In total71230',
  ])
})

it('changes the address of a user with a code to the admin', async () => {
  logInAsAdmin()
  server['POST /api/admin/address'] = refused(404, 'not_found', 'Nobody has this username.')
  await visit('/admin')
  await heading('Site admin')
  await userEvent.type(field('Username'), ' baani ')
  await userEvent.type(field('New email address'), 'new@example.org')
  await click('Send me a code')
  expect(await screen.findByText('Nobody has this username.')).toBeVisible()

  server['POST /api/admin/address'] = ok({ confirmation: 'ID' })
  await click('Send me a code')
  expect(await screen.findByText('omar@example.org')).toBeVisible()
  expect(screen.getByText('baani gets the address new@example.org.')).toBeVisible()
  const change = { username: 'baani', email: 'new@example.org' }
  expect(sent('POST /api/admin/address')).toEqual([change, change])

  server['POST /api/admin/address/confirm'] = ok({ ...change, told: false })
  await userEvent.type(field('Code'), '123456')
  await click('Change address')
  expect(await screen.findByText(/^baani logs in with new@example.org now/)).toHaveTextContent(
    'The notice to the old address has not gone out yet.'
  )
  expect(sent('POST /api/admin/address/confirm')).toEqual([
    { ...change, confirmation: 'ID', code: '123456' },
  ])
  expect(field('Username')).toHaveValue('')
})

it('still knows whose address it is after a reload', async () => {
  logInAsAdmin()
  server['POST /api/admin/address'] = ok({ confirmation: 'ID' })
  const { unmount } = await visit('/admin')
  await heading('Site admin')
  await userEvent.type(field('Username'), 'baani')
  await userEvent.type(field('New email address'), 'new@example.org')
  await click('Send me a code')
  await screen.findByRole('textbox', { name: 'Code' })
  unmount()
  await visit('/admin')
  expect(await screen.findByText('baani gets the address new@example.org.')).toBeVisible()
  await click('Cancel')
  expect(field('New email address')).toHaveValue('new@example.org')
})

it('makes a member an admin of a group, from the address of its page', async () => {
  logInAsAdmin()
  server['POST /api/admin/group-admins'] = { status: 204 }
  await visit('/admin')
  await heading('Site admin')
  const group = part('The admins of a group do not answer')
  await userEvent.type(
    group.getByRole('textbox', { name: 'Address of the group' }),
    'https://howsure.example/groups/KZ3X/?view=members'
  )
  await userEvent.type(group.getByRole('textbox', { name: 'Username of the member' }), 'baani')
  await click('Make admin')
  expect(await screen.findByText('baani is an admin of this group now.')).toBeVisible()
  expect(sent('POST /api/admin/group-admins')).toEqual([{ group: 'KZ3X', username: 'baani' }])
})
