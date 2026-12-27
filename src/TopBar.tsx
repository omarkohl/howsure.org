import { useContext, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { t } from './i18n'
import { goBack } from './navigation'
import type { RouteId } from './routes'
import { TopBarSlot } from './topBarSlot'

export function InTopBar({ children }: { children: ReactNode }) {
  const slot = useContext(TopBarSlot)
  return slot ? createPortal(children, slot) : children
}

/** On yellow, above every page: the way back, what the page puts there, and `children` at the end. */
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
      className="flex min-h-16 items-center gap-2 px-3 py-2 sm:px-5 lg:min-h-18"
    >
      {current !== 'landing' && (
        <button
          type="button"
          onClick={goBack}
          className="min-h-11 shrink-0 rounded-xl bg-white px-4 font-semibold text-gray-900 hover:bg-gray-50 focus:ring-2 focus:ring-blue-600 focus:outline-none"
        >
          {t('Back')}
        </button>
      )}
      <div ref={slotRef} className="min-w-0 flex-1" />
      {children}
    </nav>
  )
}
