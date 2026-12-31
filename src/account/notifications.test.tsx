import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  BAANI,
  inAnotherTab,
  logIn,
  OMAR,
  ok,
  sent,
  server,
  startFakeServer,
  visit,
} from '../test/fakeServer'

let stop: () => void
beforeEach(() => {
  stop = startFakeServer()
  logIn()
})
afterEach(() => {
  cleanup()
  stop()
})

const NOTIFICATION = {
  ...{ id: 7, kind: 'result', isReminder: false, name: 'Baani' },
  ...{ claim: { id: 'RAIN', text: 'It rains', isWager: true }, group: null, invitation: null },
  createdAt: 1_800_000_000,
}
const notify = (...list: object[]) => {
  server['GET /api/notifications'] = ok({ notifications: list })
}
const menu = () => screen.findByRole('button', { name: new RegExp(`^Menu of ${OMAR.username}`) })

describe('notifications', () => {
  it('mark the menu as long as there is an unread one', async () => {
    notify(NOTIFICATION)
    await visit('/account')
    expect(await screen.findByRole('button', { name: /new notifications/ })).toBeVisible()
  })

  it('leave the menu alone if all are read', async () => {
    await visit('/account')
    expect(await menu()).not.toHaveAccessibleName(/new notifications/)
  })

  it('are listed, and stay unread', async () => {
    notify(
      { ...NOTIFICATION, id: 9, isReminder: true },
      {
        ...{ ...NOTIFICATION, id: 8, kind: 'invitation' },
        ...{ claim: null, invitation: 3 },
      }
    )
    await visit('/notifications')
    const [result, invitation] = await screen.findAllByRole('listitem')
    expect(result).toHaveTextContent('Baani proposes a result')
    expect(result).toHaveTextContent('It rains')
    expect(result).toHaveTextContent('Reminder: your answer is missing')
    expect(within(result).getByRole('link')).toHaveAttribute('href', '/wagers/RAIN')
    expect(invitation).toHaveTextContent('Baani invites you to a wager')
    expect(within(invitation).getByRole('link')).toHaveAttribute('href', '/join?invitation=3')
    expect(screen.getByRole('button', { name: 'Mark as read' })).toBeDisabled()
    expect(sent('POST /api/notifications/read')).toEqual([])
    expect(await menu()).toHaveAccessibleName(/new notifications/)
  })

  it('are all selected and marked as read', async () => {
    notify({ ...NOTIFICATION, id: 9 }, { ...NOTIFICATION, id: 8 })
    server['POST /api/notifications/read'] = { status: 204 }
    await visit('/notifications')
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Select all' }))
    await userEvent.click(screen.getByRole('button', { name: 'Mark as read' }))
    expect(await screen.findByText('No unread notifications.')).toBeVisible()
    expect(sent('POST /api/notifications/read')).toEqual([{ ids: [9, 8] }])
    expect(await menu()).not.toHaveAccessibleName(/new notifications/)
  })

  it('are marked as read one by one', async () => {
    notify(
      { ...NOTIFICATION, id: 9 },
      { ...NOTIFICATION, id: 8, claim: { id: 'SNOW', text: 'It snows', isWager: true } }
    )
    server['POST /api/notifications/read'] = { status: 204 }
    await visit('/notifications')
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Select: It snows' }))
    await userEvent.click(screen.getByRole('button', { name: 'Mark as read' }))
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(1))
    expect(screen.getByRole('listitem')).toHaveTextContent('It rains')
    expect(sent('POST /api/notifications/read')).toEqual([{ ids: [8] }])
    expect(await menu()).toHaveAccessibleName(/new notifications/)
  })

  it('are read once opened', async () => {
    notify(NOTIFICATION)
    server['POST /api/notifications/read'] = { status: 204 }
    await visit('/notifications')
    await userEvent.click(await screen.findByRole('link', { name: 'Open it' }))
    await waitFor(() => expect(sent('POST /api/notifications/read')).toEqual([{ ids: [7] }]))
  })

  it('that are read are listed on request', async () => {
    server['GET /api/notifications/read'] = ok({ notifications: [NOTIFICATION] })
    await visit('/notifications')
    await screen.findByText('No unread notifications.')
    expect(screen.queryByText('It rains')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Show read notifications' }))
    expect(await screen.findByText('It rains')).toBeVisible()
    expect(screen.queryByRole('checkbox')).toBeNull()
  })

  it('are unread for the next user of the device, whatever the last one has read', async () => {
    notify({ ...NOTIFICATION, id: 109 })
    server['POST /api/notifications/read'] = { status: 204 }
    await visit('/notifications')
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Select all' }))
    await userEvent.click(screen.getByRole('button', { name: 'Mark as read' }))
    await screen.findByText('No unread notifications.')
    expect(await menu()).not.toHaveAccessibleName(/new notifications/)
    inAnotherTab(BAANI)
    expect(await screen.findByRole('button', { name: /new notifications/ })).toBeVisible()
  })

  it('say so if there is none', async () => {
    await visit('/account')
    await userEvent.click(await menu())
    await userEvent.click(screen.getByRole('link', { name: 'Notifications' }))
    expect(await screen.findByText('No unread notifications.')).toBeVisible()
  })
})
