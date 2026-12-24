import { useState, type ReactNode } from 'react'
import { CALCULATOR, ResultTargets, type ResultTarget } from '../components/elicit/resultTargets'
import type { Handoff } from '../domain/elicitation/handoff'
import { navigate } from '../navigation'
import { pathFor } from '../routes'
import { encodeWagerToHash } from '../storage/urlHash'
import { hasAccount, useAccount } from './account'
import { newKey } from './claims'
import type { Return } from './returnAddress'

/** "New", filled in with the result. The server learns nothing of it before it is saved. */
const newPageFor = ({ wager }: Handoff) =>
  pathFor('new', import.meta.env.BASE_URL) + encodeWagerToHash(wager)

const WITH_ACCOUNT: ResultTarget[] = [
  {
    label: 'Save or bet on this',
    then: 'try again',
    open: handoff => navigate(newPageFor(handoff)),
  },
]

const WITHOUT_ACCOUNT: ResultTarget[] = [
  CALCULATOR,
  {
    label: 'Log in to save it',
    then: 'try again',
    open: handoff =>
      navigate(pathFor('login', import.meta.env.BASE_URL), {
        returnTo: newPageFor(handoff),
        owner: null,
        key: newKey(),
      } satisfies Return),
  },
]

/** Around "How sure are you?" */
export default function ResultsWithAccount({ children }: { children: ReactNode }) {
  const account = useAccount()
  const owner = hasAccount(account) ? account.key : null
  // The tool starts anew once the runs of the last user are gone: see `handRunsTo`
  const [shown, setShown] = useState({ owner, change: 0 })
  if (shown.owner !== owner) {
    setShown({ owner, change: shown.owner === null ? shown.change : shown.change + 1 })
  }
  return (
    <ResultTargets key={shown.change} value={owner ? WITH_ACCOUNT : WITHOUT_ACCOUNT}>
      {children}
    </ResultTargets>
  )
}
