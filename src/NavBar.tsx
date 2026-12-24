import type { ReactNode } from 'react'

/** The links at the top of the site. */
export default function NavBar({
  wide = false,
  children,
}: {
  /** For the pages with an account, which use more of a wide screen */
  wide?: boolean
  children: ReactNode
}) {
  return (
    <nav
      aria-label="Main"
      className={`mx-auto flex flex-wrap items-center gap-y-1 px-4 py-2 text-sm sm:px-6 lg:px-8 ${
        wide ? 'max-w-6xl gap-x-4 sm:gap-x-6' : 'max-w-4xl gap-x-6'
      }`}
    >
      {children}
    </nav>
  )
}
