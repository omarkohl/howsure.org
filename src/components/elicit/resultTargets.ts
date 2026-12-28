import type { Text } from '../../i18n'
import { createContext } from 'react'
import type { Handoff } from '../../domain/elicitation/handoff'
import { navigate } from '../../navigation'
import { pathFor } from '../../routes'
import { encodeWagerToHash } from '../../storage/urlHash'

/** Where the user can go on with the own numbers of a result. */
export interface ResultTarget {
  /** Of its button */
  label: Text
  /** What the user is told to do once the numbers are ready for it */
  then: 'bet' | 'try again'
  open: (handoff: Handoff) => void
}

export const CALCULATOR: ResultTarget = {
  label: 'Bet on this',
  then: 'bet',
  // The provenance rides in the history entry: transient, gone on the first edit or reload
  open: ({ wager, provenance }) =>
    navigate(`${pathFor('wager', import.meta.env.BASE_URL)}${encodeWagerToHash(wager)}`, {
      provenance,
    }),
}

/** The first one is the main one. */
export const ResultTargets = createContext<readonly ResultTarget[]>([CALCULATOR])
