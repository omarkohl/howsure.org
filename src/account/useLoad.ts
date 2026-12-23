import { useEffect, useEffectEvent, useState } from 'react'
import { asUser } from './session'
import { useRequest } from './useRequest'

/** Loads something of the user when the component appears. */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [attempt, setAttempt] = useState(1)
  const { error, code, run } = useRequest()
  const start = useEffectEvent(() => run(async () => setData(await asUser(load()))))
  useEffect(() => {
    void start()
  }, [attempt])
  return { data, setData, error, code, retry: () => setAttempt(n => n + 1) }
}
