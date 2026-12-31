import type { ReactNode } from 'react'
import { isWager, kindInWords, resultInWords, type Claim } from './claims'
import KindBadge from './KindBadge'

/** Below the title of a claim: what it is, and whatever else is good to know at once. All at one height. */
export default function KindLine({ claim, children }: { claim: Claim; children?: ReactNode }) {
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-gray-600">
      <KindBadge isWager={isWager(claim)}>
        {kindInWords(claim)}
        {claim.result && `: ${resultInWords(claim.outcomes, claim.result)}`}
      </KindBadge>
      {children}
    </p>
  )
}
