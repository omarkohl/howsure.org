import { listed } from './roundActions'
import type { Chosen } from './useOwnGroups'

/** That the user has chosen a group in which they are not any more */
export default function GoneGroups({ groups }: { groups: Chosen[] }) {
  return (
    groups.length > 0 && (
      <p role="status" className="text-sm wrap-anywhere text-red-700">
        You are not in {listed(groups.map(g => g.name))} any more.
      </p>
    )
  )
}
