import { ApiError } from './api'
import type { Claim } from './claims'
import { save } from './delivery'
import type { ClaimChange } from './outbox'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'

export interface FormProps {
  claim: Claim
  /** With whether the form is still there: the answer can take long */
  onSaved: (claim: Claim, isOpen: boolean) => void
  /** It waits for a connection, or the claim has changed elsewhere in the meantime */
  onNotSaved: (why: 'waiting' | 'conflict', isOpen: boolean) => void
  onCancel: () => void
}

/** Saves what a form has about a claim. Without a connection it waits on the device. */
export function useSaving({
  clear,
  onSaved,
  onNotSaved,
  onConflict,
  onRefused,
}: Pick<FormProps, 'onSaved' | 'onNotSaved'> & {
  /** Forgets the draft */
  clear: () => void
  /** Can keep the form open: then it throws what the user has to read */
  onConflict?: (key: string) => Promise<void>
  /** For a list that is out of date. The form shows the error itself. */
  onRefused?: (error: ApiError) => void
}) {
  const { busy, problem, error, run } = useRequest()
  const isOpen = useIsOpen()
  const send = (change: ClaimChange) =>
    void run(async () => {
      const result = await save(change, async key => {
        if (isOpen()) await onConflict?.(key)
      }).catch(error => {
        if (error instanceof ApiError) onRefused?.(error)
        throw error
      })
      if (isOpen()) clear()
      if (result.kind === 'saved') onSaved(result.claim, isOpen())
      else onNotSaved(result.kind, isOpen())
    })
  return { busy, problem, error, send }
}
