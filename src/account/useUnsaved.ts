import { useSyncExternalStore } from 'react'
import { useAccount } from './account'
import { deviceVersion, subscribeToDevice, unsavedDrafts, type UnsavedDraft } from './drafts'

/** As on the other pages, typed text shows only to whoever is logged in for sure. */
export function useUnsaved(): UnsavedDraft[] {
  const account = useAccount()
  useSyncExternalStore(subscribeToDevice, deviceVersion)
  return account.kind === 'in' && !account.unconfirmed ? unsavedDrafts(account.key) : []
}
