import { API_VERSION } from './api-types'

/**
 * Answers of the server, kept in the browser so that they can be read without a connection. The app does
 * it and not the service worker, as a copy has to know whose it is and how old. There is one store for
 * each account and version of the API.
 */
const PREFIX = 'howsure.answers.'
const nameFor = (owner: string) => `${PREFIX}${API_VERSION}.${owner}`

export interface Copy<T> {
  data: T
  /** In ms */
  copiedAt: number
}

// Without https and in some private modes there is no Cache API, or it refuses everything
const ifPossible = <T>(action: () => Promise<T>) => action().catch(() => null)

export function writeCopy(owner: string, address: string, data: unknown): Promise<unknown> {
  const copy: Copy<unknown> = { data, copiedAt: Date.now() }
  return ifPossible(async () =>
    (await caches.open(nameFor(owner))).put(address, new Response(JSON.stringify(copy)))
  )
}

export function readCopy<T>(owner: string, address: string): Promise<Copy<T> | null> {
  return ifPossible(async () => {
    const found = await (await caches.open(nameFor(owner))).match(address)
    return found ? ((await found.json()) as Copy<T>) : null
  })
}

function addressIn({ url }: Request): string {
  const { pathname, search } = new URL(url)
  return pathname + search
}

/** The addresses of all copies */
export async function keptAddresses(owner: string): Promise<string[]> {
  const kept = await ifPossible(async () => {
    const name = nameFor(owner)
    // To open a store that has just been deleted would make it anew
    return (await caches.has(name)) ? (await caches.open(name)).keys() : []
  })
  return (kept ?? []).map(addressIn)
}

/** Deletes the copies of these addresses. `isGone` can also read them. */
export function dropPages(
  owner: string,
  isGone: (address: string, read: () => Promise<unknown>) => boolean | Promise<boolean>
): Promise<unknown> {
  return ifPossible(async () => {
    const copies = await caches.open(nameFor(owner))
    await Promise.all(
      (await copies.keys()).map(async request => {
        const read = async () => {
          const found = await copies.match(request)
          return found && ((await found.json()) as Copy<unknown>).data
        }
        if (await isGone(addressIn(request), read)) await copies.delete(request)
      })
    )
  })
}

/** Deletes all copies, except those of the given account. */
export function dropCopies(except: string | null): Promise<unknown> {
  return ifPossible(async () => {
    const others = (await caches.keys()).filter(
      name => name.startsWith(PREFIX) && !(except !== null && name === nameFor(except))
    )
    await Promise.all(others.map(name => caches.delete(name)))
  })
}
