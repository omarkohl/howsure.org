import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import { t, type Text } from '../i18n'
import Link from '../Link'
import type { PageId, RouteId } from '../routes'
import { isWagers, WAGERS } from './claims'
import { LogOutItem, MENU_ITEM, MENU_PANEL } from './MenuParts'

const PAGES: { to: PageId; suffix?: string; name: Text }[] = [
  { to: 'landing', name: 'Home' },
  { to: 'claims', name: 'My predictions' },
  { to: 'claims', suffix: WAGERS, name: 'My wagers' },
  { to: 'groups', name: 'My groups' },
  { to: 'payments', name: 'Open payments' },
  { to: 'stats', name: 'My statistics' },
  { to: 'learn', name: 'Good thinking' },
  { to: 'account', name: 'Account' },
]

/** All pages of the account, where the navigation has no room for them. */
export default function NavMenu({ current }: { current: RouteId }) {
  return (
    // Another key for each page, so that going back closes it too
    <Popover key={current + isWagers()} className="relative -ml-2 sm:hidden">
      <PopoverButton
        aria-label={t('Menu')}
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
      <PopoverPanel className={`${MENU_PANEL} left-0 w-60`}>
        {({ close }) => (
          <>
            {/* A click on the present page leads nowhere, but the menu has to go */}
            <ul aria-label={t('All pages')} onClick={() => close()}>
              {PAGES.map(({ to, suffix = '', name }) => (
                <li key={name}>
                  <Link
                    to={to}
                    suffix={suffix}
                    current={isWagers() === (suffix === WAGERS) ? current : undefined}
                    className={MENU_ITEM}
                  >
                    {t(name)}
                  </Link>
                </li>
              ))}
            </ul>
            <LogOutItem close={close} />
          </>
        )}
      </PopoverPanel>
    </Popover>
  )
}
