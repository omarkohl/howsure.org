import { useState, type ReactNode } from 'react'

/** For fields that most people do not need. Once open, it stays so: also while somebody empties a field to write something else. */
export default function Fold({
  summary,
  isNeeded,
  children,
}: {
  summary: string
  /** Something is in the fields */
  isNeeded: boolean
  children: ReactNode
}) {
  const [isOpen, setIsOpen] = useState(isNeeded)
  if (isNeeded && !isOpen) setIsOpen(true)
  return (
    <details open={isOpen}>
      <summary className="min-h-11 py-2 text-sm font-medium text-blue-700">{summary}</summary>
      <div className="mt-2 space-y-6">{children}</div>
    </details>
  )
}
