import { useEffect, useEffectEvent, useState } from 'react'
import { ApiError } from './api'
import { useIsOpen } from './useIsOpen'

interface Found<T> {
  offer: T | null
  failure: ApiError | null
}

/** Asks the server what a link to join leads to, and again on `look`. */
export function useLookup<T>(
  request: () => Promise<T>,
  isLast: (error: ApiError) => boolean = isOver
) {
  const [found, setFound] = useState<Found<T>>({ offer: null, failure: null })
  const isOpen = useIsOpen()
  const ask = () =>
    request().then(
      (offer): Found<T> => ({ offer, failure: null }),
      (failure: unknown): Found<T> => {
        if (!(failure instanceof ApiError)) throw failure
        return { offer: null, failure }
      }
    )
  const show = (next: Found<T>) => {
    if (isOpen()) setFound(next)
  }
  const start = useEffectEvent(() => ask().then(show))
  useEffect(() => {
    void start()
  }, [])
  const look = async () => {
    const next = await ask()
    // What was typed must not disappear with the offer, only because the connection has
    if (next.offer || isLast(next.failure!) || !found.offer) show(next)
    return next.failure
  }
  return { ...found, look, end: (failure: ApiError) => show({ offer: null, failure }) }
}

/** The link will not work again. */
export const isOver = (error: ApiError) =>
  ['invitation_over', 'invalid_request'].includes(error.code)
