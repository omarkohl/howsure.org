import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { getOwner, rememberedKey } from './account'
import { addressOf, ApiError, call, type InputOf, type Readable, type ResultOf } from './api'
import { PATIENCE, useOffline } from './connection'
import { dropCopies, readCopy, writeCopy } from './copies'
import { useDeliveries } from './delivery'
import { asUser } from './session'

interface Loaded<T> {
  data: T | null
  /** The answer of the server is not there: this is a copy from this time, in ms */
  copiedAt: number | null
  failure: ApiError | null
}

const NOTHING = { data: null, copiedAt: null, failure: null }

let clock = 0
/** When the state was asked for that the browser has of an address: an older one must not replace it */
const newest = new Map<string, number>()

async function keepCopy(address: string, data: unknown, askedAt: number): Promise<void> {
  const owner = getOwner()
  const id = `${owner} ${address}`
  if (!owner || askedAt < (newest.get(id) ?? 0)) return
  newest.set(id, askedAt)
  await writeCopy(owner, address, data)
  // Somebody may have logged out in another tab in the meantime
  const present = rememberedKey()
  if (present !== owner) await dropCopies(present)
}

/** Shows the answer of the server. If it takes long or does not come, the last copy has to do. */
async function load<T>(
  request: () => Promise<T>,
  address: string,
  show: (loaded: Loaded<T>) => void
): Promise<void> {
  const askedAt = ++clock
  const owner = getOwner()
  const findCopy = async (): Promise<Loaded<T> | null> => {
    const copy = owner && (await readCopy<T>(owner, address))
    return copy && getOwner() === owner ? { ...copy, failure: null } : null
  }
  let isOver = false
  const timer = setTimeout(async () => {
    const copy = await findCopy()
    if (copy && !isOver) show(copy)
  }, PATIENCE)
  try {
    const data = await request()
    show({ data, copiedAt: null, failure: null })
    void keepCopy(address, data, askedAt)
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    const copy = error.code === 'offline' ? await findCopy() : null
    show(copy ?? { ...NOTHING, failure: explained(error) })
  } finally {
    isOver = true
    clearTimeout(timer)
  }
}

function explained(error: ApiError): ApiError {
  if (error.code !== 'offline') return error
  return new ApiError(
    'offline',
    `${error.message} This is not on this device yet: only what you have opened before can be read without a connection.`
  )
}

/**
 * Loads something of the user when the component appears, and again when `isFree` and the connection is back
 * or something was saved that had waited.
 */
export function useLoad<P extends Readable>(path: P, input: InputOf<P, 'get'>, isFree = true) {
  type T = ResultOf<P, 'get'>
  const [loaded, setLoaded] = useState<Loaded<T>>(NOTHING)
  const [attempt, setAttempt] = useState(1)
  const [busy, setBusy] = useState(true)
  const address = addressOf(path, input)
  // The types cannot tell for all paths at once which of them need an input
  const request = call as unknown as (method: 'get', path: P, input: unknown) => Promise<T>

  const start = useEffectEvent((show: (loaded: Loaded<T>) => void) =>
    load(() => asUser(request('get', path, input)), address, show)
  )
  /** Ends the wait for the answer to the last attempt, if there is one. */
  const giveUp = useRef(() => {})
  useEffect(() => {
    let isLast = true
    const ifLast = (action: () => void) => {
      if (isLast) action()
    }
    void start(next => ifLast(() => setLoaded(next))).finally(() => ifLast(() => setBusy(false)))
    giveUp.current = () => {
      isLast = false
    }
    return giveUp.current
  }, [attempt])

  const retry = () => {
    setBusy(true)
    setLoaded(before => (before.failure ? NOTHING : before))
    setAttempt(n => n + 1)
  }

  const offline = useOffline()
  const isBehind = !busy && (loaded.copiedAt !== null || loaded.failure?.code === 'offline')
  const wasOffline = useRef(false)
  const goOn = useEffectEvent(retry)
  useEffect(() => {
    if (offline) wasOffline.current = true
    else if (wasOffline.current && isBehind && isFree) {
      wasOffline.current = false
      goOn()
    }
  }, [offline, isBehind, isFree])

  const deliveries = useDeliveries()
  const shown = useRef(deliveries)
  useEffect(() => {
    if (shown.current === deliveries || !isFree) return
    shown.current = deliveries
    goOn()
  }, [deliveries, isFree])

  return {
    data: loaded.data,
    copiedAt: loaded.copiedAt,
    error: loaded.failure?.message ?? null,
    code: loaded.failure?.code ?? null,
    busy,
    retry,
    /** After a change, whose answer has the present state */
    setData: (data: T) => {
      giveUp.current() // what comes now is from before the change
      setBusy(false)
      setLoaded({ data, copiedAt: null, failure: null })
      void keepCopy(address, data, ++clock)
    },
  }
}
