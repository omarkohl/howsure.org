import { choose, formatQuery, type Query } from './claimQuery'
import { hashOfQuery } from './useQuery'

/** What counts in the statistics, as rows of the table: finished ones, of one person */
export const hashOfTable = (query: Query): string =>
  hashOfQuery(
    formatQuery(
      choose(query, {
        state: 'finished',
        ...(query.about === null ? { whose: 'mine' } : { show: [query.about] }),
      })
    )
  )

/** The statistics have no state, no order and no columns. */
export const hashOfStats = (query: Query): string =>
  hashOfQuery(
    formatQuery(
      choose(query, {
        ...{ state: null, whose: null, sort: null, down: false },
        ...{ of: null, show: [], columns: null },
      })
    ),
    ''
  )
