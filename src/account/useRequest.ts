import { useRef, useState } from 'react'
import { ApiError } from './api'

/** Runs one request at a time and holds why it failed. */
export function useRequest() {
  const running = useRef(false)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<ApiError | null>(null)
  const run = async (request: () => Promise<void>) => {
    if (running.current) return
    running.current = true
    setBusy(true)
    setFailure(null)
    try {
      await request()
    } catch (e) {
      if (!(e instanceof ApiError)) throw e
      setFailure(e)
    } finally {
      running.current = false
      setBusy(false)
    }
  }
  return { busy, error: failure?.message ?? null, code: failure?.code ?? null, run }
}
