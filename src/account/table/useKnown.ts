import { withNumbersInList } from '../outbox'
import { useLoad } from '../useLoad'
import { useWaiting } from '../useWaiting'
import { everybody } from './people'

const WAGERS = { query: { kind: 'wagers' } } as const

/** The wagers, groups and friends of the user. What is not there yet, or cannot be loaded, is empty. */
export function useKnown() {
  const waiting = useWaiting()
  const { data, retry } = useLoad('/claims', WAGERS)
  const loadedGroups = useLoad('/groups', undefined)
  const groups = loadedGroups.data?.groups ?? []
  const people = useLoad('/people', undefined).data?.people ?? []
  const wagers = withNumbersInList(data?.claims ?? [], waiting).filter(claim => !claim.left)
  return {
    wagers,
    groups,
    known: everybody(wagers, people, groups),
    retry,
    retryGroups: loadedGroups.retry,
  }
}
