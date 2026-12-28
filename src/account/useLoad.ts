import { t } from '../i18n'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { getOwner } from './account'
import { addressOf, ApiError, call, type InputOf, type Readable, type ResultOf } from './api'
import { PATIENCE, useOffline } from './connection'
import { readCopy } from './copies'
import { useDeliveries } from './delivery'
import { keepCopy, tick } from './keepCopy'
import { asUser } from './session'

interface Loaded<T> {
  data: T | null
  /** The answer of the server is not there: this is a copy from this time, in ms */
  copiedAt: number | null
  failure: ApiError | null
}

const NOTHING = { data: null, copiedAt: null, failure: null }

/** Shows the answer of the server. If it takes long or does not come, the last copy has to do. */
async function load<T>(
  request: () => Promise<T>,
  address: string,
  show: (loaded: Loaded<T>) => void
): Promise<void> {
  const askedAt = tick()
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
    t(
      '{message} This is not on this device yet: without a connection you can read what is open, and what you have opened before.',
      { message: error.message }
    )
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
  /** What has arrived while a form was open: whoever saves there must have seen what they answer to */
  const held = useRef<Loaded<T> | null>(null)
  const free = useRef(isFree)
  useEffect(() => {
    free.current = isFree
    if (!isFree || !held.current) return
    setLoaded(held.current)
    held.current = null
  }, [isFree])
  const show = (next: Loaded<T>) => {
    if (free.current) setLoaded(next)
    else held.current = next
  }

  /** Ends the wait for the answer to the last attempt, if there is one. */
  const giveUp = useRef(() => {})
  const showLast = useEffectEvent(show)
  useEffect(() => {
    let isLast = true
    const ifLast = (action: () => void) => {
      if (isLast) action()
    }
    void start(next => ifLast(() => showLast(next))).finally(() => ifLast(() => setBusy(false)))
    giveUp.current = () => {
      isLast = false
    }
    return giveUp.current
  }, [attempt])

  /** The number of the last look, 0 for none that still counts */
  const looking = useRef(0)
  /** What was asked for before is out of date now. */
  const forget = () => {
    looking.current = 0
    held.current = null
  }

  const retry = () => {
    forget()
    setBusy(true)
    setLoaded(before => (before.failure ? NOTHING : before))
    setAttempt(n => n + 1)
  }

  /**
   * Asks again without the user, who does something else in the meantime: nothing on the page changes if there
   * is no answer. Only a claim that is gone counts as one.
   */
  const look = async () => {
    if (busy || looking.current) return
    const askedAt = tick()
    looking.current = askedAt
    let next: Loaded<T> | null = null
    try {
      const data = await asUser(request('get', path, input))
      next = { data, copiedAt: null, failure: null }
      void keepCopy(address, data, askedAt)
    } catch (error) {
      if (!(error instanceof ApiError)) throw error
      if (error.code === 'not_found') next = { ...NOTHING, failure: error }
    }
    if (looking.current !== askedAt) return
    looking.current = 0
    if (next) show(next)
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
    look: () => void look(),
    /** After a change, whose answer has the present state */
    setData: (data: T) => {
      giveUp.current() // what comes now is from before the change
      forget()
      setBusy(false)
      setLoaded({ data, copiedAt: null, failure: null })
      void keepCopy(address, data, tick())
    },
  }
}
