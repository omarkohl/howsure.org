import { today } from './days'
import { withNumbersInList } from './outbox'
import { toRows } from './rows'
import { useLoad } from './useLoad'
import { useWaiting } from './useWaiting'

const PREDICTIONS = { query: { kind: 'predictions' } } as const
const WAGERS = { query: { kind: 'wagers' } } as const

/** All that the user can see, as rows for the search */
export function useRows() {
  const waiting = useWaiting()
  const predictions = useLoad('/claims', PREDICTIONS)
  const wagers = useLoad('/claims', WAGERS)
  const shared = useLoad('/shared', undefined)
  const own = [...(predictions.data?.claims ?? []), ...(wagers.data?.claims ?? [])]
  const seen = shared.data?.groups ?? []
  return {
    rows: toRows(withNumbersInList(own, waiting), seen, today()),
    /** The names of the groups of the user */
    groups: seen.map(g => g.name),
    mine: [predictions, wagers] as const,
    shared,
  }
}
