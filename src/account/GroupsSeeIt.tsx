import type { Claim } from './claims'
import { groupsSee } from './sharing'

/** Below a field for numbers or a note that go into a log that groups see */
export default function GroupsSeeIt({ claim }: { claim: Claim }) {
  const see = groupsSee(claim)
  return (
    see && (
      <p className="text-sm wrap-anywhere text-gray-700">{see} your numbers and your note too.</p>
    )
  )
}
