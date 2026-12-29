/** Beside a field: moves its value by so much. */
export default function StepButton({
  text,
  name,
  isBlocked,
  isExtra = false,
  tabIndex,
  onClick,
}: {
  text: string
  /** For screen readers */
  name: string
  /** The value cannot go further */
  isBlocked: boolean
  /** Only where there is space for it: some element around has to be a `@container` */
  isExtra?: boolean
  tabIndex?: number
  onClick: () => void
}) {
  return (
    <button
      type="button"
      tabIndex={tabIndex}
      aria-label={name}
      // Not disabled: that would take the focus away at the last step
      aria-disabled={isBlocked || undefined}
      onClick={isBlocked ? undefined : onClick}
      className={`size-11 shrink-0 rounded-xl bg-gray-100 text-sm font-medium text-gray-900 hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset aria-disabled:cursor-not-allowed aria-disabled:text-gray-500 ${isExtra ? 'hidden @sm:block' : ''}`}
    >
      {text}
    </button>
  )
}
