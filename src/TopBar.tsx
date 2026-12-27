import { useContext, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { t } from './i18n'
import Link from './Link'
import type { RouteId } from './routes'
import { TopBarSlot } from './topBarSlot'

export function InTopBar({ children }: { children: ReactNode }) {
  const slot = useContext(TopBarSlot)
  return slot ? createPortal(children, slot) : children
}

/** On yellow, above every page, with everything always at the same place: the way home, what the page puts there, and
 * `children` at the end. */
export default function TopBar({
  current,
  slotRef,
  children,
}: {
  current: RouteId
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
        className="flex size-11 shrink-0 items-center justify-center rounded-xl hover:bg-white/50 focus:ring-2 focus:ring-blue-600 focus:outline-none"
      >
        <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="size-10" />
        <span className="sr-only">{t('Home')}</span>
      </Link>
      <div ref={slotRef} className="min-w-0 flex-1" />
      {children}
    </nav>
  )
}
