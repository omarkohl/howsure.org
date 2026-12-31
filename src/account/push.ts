import { call } from './api'
import { asUser } from './session'

/** Notifications of the browser, which arrive also while the site is closed. */

export type PushState =
  | { kind: 'unsupported' }
  | { kind: 'blocked' }
  | { kind: 'ready'; isOn: boolean; publicKey: string }

/** There is none in a browser that cannot do it, on an iPhone outside the home screen, and in development. */
async function findRegistration(): Promise<ServiceWorkerRegistration | undefined> {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window))
    return undefined
  return navigator.serviceWorker.getRegistration()
}

export async function readPush(): Promise<PushState> {
  const registration = await findRegistration()
  if (!registration) return { kind: 'unsupported' }
  if (Notification.permission === 'denied') return { kind: 'blocked' }
  const subscription = await registration.pushManager.getSubscription()
  const { publicKey, isOn } = await asUser(
    call('post', '/push/state', { body: { endpoint: subscription?.endpoint ?? null } })
  )
  return { kind: 'ready', isOn, publicKey }
}

/** Must follow a tap, as the browser asks the user. Returns false if the browser does not allow it. */
export async function turnPushOn(publicKey: string): Promise<boolean> {
  if ((await Notification.requestPermission()) !== 'granted') return false
  const registration = (await findRegistration())!
  const options = { userVisibleOnly: true, applicationServerKey: publicKey }
  const subscription = await registration.pushManager.subscribe(options).catch(async () => {
    // One for another key is in the way, for example from before the server got new data
    await (await registration.pushManager.getSubscription())?.unsubscribe()
    return registration.pushManager.subscribe(options)
  })
  const { keys } = subscription.toJSON()
  await asUser(
    call('put', '/push/subscription', {
      body: { endpoint: subscription.endpoint, p256dh: keys!.p256dh, auth: keys!.auth },
    })
  )
  return true
}

export async function turnPushOff(): Promise<void> {
  const subscription = await (await findRegistration())?.pushManager.getSubscription()
  if (!subscription) return
  await asUser(call('delete', '/push/subscription', { body: { endpoint: subscription.endpoint } }))
  await subscription.unsubscribe()
}
