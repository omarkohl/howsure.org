import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import Link from '../Link'
import type { PageId, RouteId } from '../routes'
import { isWagers, WAGERS } from './claims'

const PAGES: { to: PageId; suffix?: string; name: string }[] = [
  { to: 'landing', name: 'Home' },
  { to: 'claims', name: 'My predictions' },
  { to: 'claims', suffix: WAGERS, name: 'My wagers' },
  { to: 'stats', name: 'My statistics' },
  { to: 'account', name: 'Account' },
]

/** All pages of the account, where the navigation has no room for them. */
export default function NavMenu({ current }: { current: RouteId }) {
  return (
    // Another key for each page, so that going back closes it too
    <Popover key={current + isWagers()} className="relative -ml-2 sm:hidden">
      <PopoverButton
        aria-label="Menu"
        className="flex size-11 items-center justify-center rounded-md text-gray-900 focus:outline-none data-[focus]:ring-2 data-[focus]:ring-blue-500 data-[open]:bg-gray-100"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </PopoverButton>
      <PopoverPanel className="absolute top-full left-0 z-40 mt-1 w-60 rounded-lg border border-gray-200 bg-white py-2 shadow-lg focus:outline-none">
        {({ close }) => (
          // A click on the present page leads nowhere, but the menu has to go
          <ul aria-label="All pages" onClick={() => close()}>
            {PAGES.map(({ to, suffix = '', name }) => (
              <li key={name}>
                <Link
                  to={to}
                  suffix={suffix}
                  current={isWagers() === (suffix === WAGERS) ? current : undefined}
                  className="flex min-h-11 items-center px-4 text-base text-gray-900 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:ring-inset aria-[current=page]:bg-gray-100 aria-[current=page]:font-semibold"
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PopoverPanel>
    </Popover>
  )
}
