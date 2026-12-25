import { useEffect, useEffectEvent } from 'react'

/** For a page that gets its heading late: says once that it is there. */
export function useArrival(isThere: boolean, onLoaded: () => void) {
  const arrived = useEffectEvent(onLoaded)
  useEffect(() => {
    if (isThere) arrived()
  }, [isThere])
}
