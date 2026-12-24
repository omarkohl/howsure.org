import { useEffect, useEffectEvent } from 'react'

/** Runs when the user comes back to the page, and with `every` also in this interval (ms) while they see it. */
export function useWhenVisible(action: () => void, every?: number): void {
  const run = useEffectEvent(() => {
    if (document.visibilityState === 'visible') action()
  })
  useEffect(() => {
    const listener = () => run()
    document.addEventListener('visibilitychange', listener)
    const timer = every === undefined ? undefined : setInterval(listener, every)
    return () => {
      document.removeEventListener('visibilitychange', listener)
      clearInterval(timer)
    }
  }, [every])
}
