import { useState } from 'react'
import { messageOf } from './api'

/** Runs one request at a time and holds the message if it fails. */
export function useRequest() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const run = async (request: () => Promise<void>) => {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await request()
    } catch (e) {
      setError(messageOf(e))
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, run }
}
