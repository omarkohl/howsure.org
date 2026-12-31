import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { logIn, ok, sent, server, startFakeServer, visit } from '../test/fakeServer'

let stop: () => void
beforeEach(() => {
  stop = startFakeServer()
  logIn()
})
afterEach(() => {
  cleanup()
  stop()
  vi.unstubAllGlobals()
})

const ENDPOINT = 'https://push.example/phone'

/** The part of the browser that the app uses, which jsdom does not have. */
function fakePush({ permission = 'default', answer = 'granted', isSubscribed = false } = {}) {
  let subscription: object | null = null
  const make = () => ({
    endpoint: ENDPOINT,
    toJSON: () => ({ endpoint: ENDPOINT, keys: { p256dh: 'public', auth: 'secret' } }),
    unsubscribe: vi.fn(async () => {
      subscription = null
      return true
    }),
  })
  if (isSubscribed) subscription = make()
  const subscribe = vi.fn<(options: unknown) => Promise<object>>(async () => {
    subscription = make()
    return subscription
  })
  const registration = {
    pushManager: { getSubscription: async () => subscription, subscribe },
  }
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: { getRegistration: async () => registration },
  })
  vi.stubGlobal('PushManager', class {})
  vi.stubGlobal('Notification', { permission, requestPermission: async () => answer })
  return { subscribe, subscription: () => subscription }
}

const state = (isOn: boolean) => {
  server['POST /api/push/state'] = ok({ publicKey: 'key-of-the-server', isOn })
}
const box = () => screen.findByRole('checkbox', { name: /Notifications on this device/ })

describe('notifications on this device', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'serviceWorker')
  })

  it('are turned on and off', async () => {
    const browser = fakePush()
    state(false)
    server['PUT /api/push/subscription'] = { status: 204 }
    server['DELETE /api/push/subscription'] = { status: 204 }
    await visit('/account')
    expect(await box()).not.toBeChecked()

    await userEvent.click(await box())
    expect(await screen.findByText('This device gets notifications now.')).toBeVisible()
    expect(await box()).toBeChecked()
    expect(browser.subscribe).toHaveBeenCalledWith({
      userVisibleOnly: true,
      applicationServerKey: 'key-of-the-server',
    })
    expect(sent('PUT /api/push/subscription')).toEqual([
      { endpoint: ENDPOINT, p256dh: 'public', auth: 'secret' },
    ])

    await userEvent.click(await box())
    expect(await screen.findByText('This device gets no notifications any more.')).toBeVisible()
    expect(await box()).not.toBeChecked()
    expect(sent('DELETE /api/push/subscription')).toEqual([{ endpoint: ENDPOINT }])
    expect(browser.subscription()).toBeNull()
  })

  it('are off if the server does not know the subscription of the browser', async () => {
    fakePush({ permission: 'granted', isSubscribed: true })
    state(false)
    await visit('/account')
    expect(await box()).not.toBeChecked()
    expect(sent('POST /api/push/state')).toEqual([{ endpoint: ENDPOINT }])
  })

  it('stay off if the browser is told no', async () => {
    const browser = fakePush({ answer: 'denied' })
    state(false)
    await visit('/account')
    await userEvent.click(await box())
    expect(await screen.findByText(/Your browser blocks notifications/)).toBeVisible()
    expect(browser.subscribe).not.toHaveBeenCalled()
  })

  it('say why they cannot be turned on', async () => {
    await visit('/account')
    expect(await screen.findByText(/This browser cannot get notifications/)).toBeVisible()
  })
})
