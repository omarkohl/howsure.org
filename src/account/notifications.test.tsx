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
  ...{ id: 7, kind: 'result', isReminder: false, isNew: true, name: 'Baani' },
  ...{ claim: { id: 'RAIN', text: 'It rains', isWager: true }, group: null, invitation: null },
  createdAt: 1_800_000_000,
}
const notify = (...list: object[]) => {
  server['GET /api/notifications'] = ok({ notifications: list })
}
const menu = () => screen.findByRole('button', { name: new RegExp(`^Menu of ${OMAR.username}`) })

describe('notifications', () => {
  it('mark the menu as long as there is a new one', async () => {
    notify(NOTIFICATION)
    await visit('/account')
    expect(await screen.findByRole('button', { name: /new notifications/ })).toBeVisible()
  })

  it('leave the menu alone if all are seen', async () => {
    notify({ ...NOTIFICATION, isNew: false })
    await visit('/account')
    expect(await menu()).not.toHaveAccessibleName(/new notifications/)
  })

  it('are listed, and seen from then on', async () => {
    notify(
      { ...NOTIFICATION, id: 9, isReminder: true },
      {
        ...{ ...NOTIFICATION, id: 8, kind: 'invitation', isNew: false },
        ...{ claim: null, invitation: 3 },
      }
    )
    server['POST /api/notifications/read'] = { status: 204 }
    await visit('/notifications')
    const [result, invitation] = await screen.findAllByRole('listitem')
    expect(result).toHaveTextContent('Baani proposes a result')
    expect(result).toHaveTextContent('It rains')
    expect(result).toHaveTextContent('Reminder: your answer is missing')
    expect(result).toHaveTextContent('New')
    expect(within(result).getByRole('link')).toHaveAttribute('href', '/wagers/RAIN')
    expect(invitation).toHaveTextContent('Baani invites you to a wager')
    expect(invitation).not.toHaveTextContent('New')
    expect(within(invitation).getByRole('link')).toHaveAttribute('href', '/join?invitation=3')
    // The list shows before the effect that notes it as seen has run
    await waitFor(() => expect(sent('POST /api/notifications/read')).toEqual([{ upTo: 9 }]))
    expect(await menu()).not.toHaveAccessibleName(/new notifications/)
  })

  it('are new for the next user of the device, whatever the last one has seen', async () => {
    notify({ ...NOTIFICATION, id: 109 })
    server['POST /api/notifications/read'] = { status: 204 }
    await visit('/notifications')
    await screen.findByRole('listitem')
    await waitFor(() => expect(sent('POST /api/notifications/read')).toEqual([{ upTo: 109 }]))
    expect(await menu()).not.toHaveAccessibleName(/new notifications/)
    notify({ ...NOTIFICATION, id: 108 })
    inAnotherTab(BAANI)
    expect(await screen.findByRole('button', { name: /new notifications/ })).toBeVisible()
  })

  it('say so if there is none', async () => {
    await visit('/account')
    await userEvent.click(await menu())
    await userEvent.click(screen.getByRole('link', { name: 'Notifications' }))
    expect(await screen.findByText(/Nothing waits for you/)).toBeVisible()
    expect(sent('POST /api/notifications/read')).toEqual([])
  })
})
