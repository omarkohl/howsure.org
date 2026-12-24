import { useRef } from 'react'
import { ApiError } from './api'
import { newKey } from './claims'

/** Nobody knows whether the server has done it. */
const isLost = (error: unknown) =>
  !(error instanceof ApiError) || error.code === 'offline' || error.code === 'internal'

/**
 * The server takes each key once, so a second try after a lost answer does nothing twice. After an answer, the same
 * wish is a new one: the state can have changed in between.
 */
export function useTryKey() {
  const tried = useRef<{ what: string; key: string } | null>(null)
  return async <T>(wanted: unknown, send: (key: string) => Promise<T>): Promise<T> => {
    const what = JSON.stringify(wanted)
    if (tried.current?.what !== what) tried.current = { what, key: newKey() }
    try {
      const answer = await send(tried.current.key)
      tried.current = null
      return answer
    } catch (error) {
      if (!isLost(error)) tried.current = null
      throw error
    }
  }
}
