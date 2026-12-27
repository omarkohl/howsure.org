import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import { ChevronDownIcon, UserCircleIcon } from '@heroicons/react/20/solid'
import { t } from '../i18n'
import Link from '../Link'
import type { RouteId } from '../routes'
import { LogOutItem, MENU_ITEM, MENU_PANEL } from './MenuParts'

/** Who is logged in, on screens with room for it. On a phone, NavMenu.tsx has the same. */
export default function UserMenu({ name, current }: { name: string; current: RouteId }) {
  return (
    <Popover key={current} className="relative -ml-2 max-sm:hidden">
      <PopoverButton
        aria-label={t('Account of {name}', { name })}
        className="flex min-h-9 items-center gap-1.5 rounded-md px-2 font-medium text-gray-900 hover:bg-gray-100 focus:outline-none data-[focus]:ring-2 data-[focus]:ring-blue-500 data-[open]:bg-gray-100"
      >
        <UserCircleIcon aria-hidden="true" className="size-5 text-gray-500" />
        <span className="max-w-40 truncate max-md:hidden">{name}</span>
        <ChevronDownIcon aria-hidden="true" className="size-4 text-gray-500" />
      </PopoverButton>
      <PopoverPanel className={`${MENU_PANEL} right-0 w-56`}>
        {({ close }) => (
          <>
            {/* A click on the present page leads nowhere, but the menu has to go */}
            <div onClick={() => close()}>
              <Link to="payments" current={current} className={MENU_ITEM}>
                {t('Open payments')}
              </Link>
              <Link to="account" current={current} className={MENU_ITEM}>
                {t('Account')}
              </Link>
            </div>
            <LogOutItem close={close} />
          </>
        )}
      </PopoverPanel>
    </Popover>
  )
}
