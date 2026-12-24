import { useId, type ReactNode, type Ref } from 'react'

/** A part of the account page. */
export function Section({
  title,
  headingRef,
  children,
}: {
  title: string
  /** To send the user there when a button is gone */
  headingRef?: Ref<HTMLHeadingElement>
  children: ReactNode
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="mt-8 space-y-3">
      <h2
        id={id}
        ref={headingRef}
        tabIndex={headingRef ? -1 : undefined}
        className="font-semibold text-gray-900 focus:outline-none"
      >
        {title}
      </h2>
      {children}
    </section>
  )
}
