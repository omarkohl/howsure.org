import { useContext, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ChevronRightIcon } from '@heroicons/react/16/solid'
import { t, type Text } from './i18n'
import Link from './Link'
import type { PageId, RouteId } from './routes'
import { TopBarSlot } from './topBarSlot'

export function InTopBar({ children }: { children: ReactNode }) {
  const slot = useContext(TopBarSlot)
  return slot ? createPortal(children, slot) : children
}

export interface Parent {
  to: PageId
  name: Text
  /** The bar has an icon for it too. That is enough on a phone, where the table of a wager reaches up to here. */
  hasIcon?: boolean
}

/** On yellow, above every page, with everything always at the same place: the way home, what the page puts there, and
 * `children` at the end. */
export default function TopBar({
  current,
  parent,
  slotRef,
  children,
}: {
  current: RouteId
  /** The list that the page belongs to */
  parent?: Parent
  slotRef: (slot: HTMLElement | null) => void
  children: ReactNode
}) {
  return (
    <nav
      aria-label={t('Main')}
      className="flex min-h-16 items-center gap-2 px-3 py-2 sm:px-5 lg:h-18"
    >
      <Link
        to="landing"
        current={current}
        className="flex size-11 shrink-0 items-center justify-center rounded-xl hover:bg-white/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="size-10" />
        <span className="sr-only">{t('Home')}</span>
      </Link>
      {parent && (
        <Link
          to={parent.to}
          className={`flex min-h-11 min-w-0 items-center gap-1 rounded-xl px-2 font-semibold text-gray-900 hover:bg-white/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${parent.hasIcon ? 'max-md:hidden' : ''}`}
        >
          <span className="truncate">{t(parent.name)}</span>
          <ChevronRightIcon aria-hidden="true" className="size-5 shrink-0" />
        </Link>
      )}
      <div ref={slotRef} className="min-w-0 flex-1" />
      {children}
    </nav>
  )
}
