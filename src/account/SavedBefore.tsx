import type { ReactNode } from 'react'
import Link from '../Link'

/** An earlier try has saved something else than what the form shows now. */
export default function SavedBefore({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p role="alert" className="text-sm wrap-anywhere text-gray-900">
      {children}{' '}
      <Link to="claims" suffix={`/${id}`}>
        Open it
      </Link>
      , or save again to have both.
    </p>
  )
}
