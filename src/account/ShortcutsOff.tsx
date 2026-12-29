import { useEffect, useState } from 'react'
import { t } from '../i18n'

const SHOWN_FOR = 5000 // ms: whoever has hit the key by accident need not care

/** Somebody asks for the shortcuts, but has not turned them on. */
export default function ShortcutsOff({
  onTurnOn,
  onClose,
}: {
  onTurnOn: () => void
  onClose: () => void
}) {
  /** The pointer or the focus is on it: it must not go while somebody reads or is about to press */
  const [isHeld, setIsHeld] = useState(false)
  useEffect(() => {
    if (isHeld) return
    const timer = setTimeout(onClose, SHOWN_FOR)
    return () => clearTimeout(timer)
  }, [isHeld, onClose])
  return (
    <div
      onPointerEnter={() => setIsHeld(true)}
      onPointerLeave={() => setIsHeld(false)}
      onFocus={() => setIsHeld(true)}
      onBlur={() => setIsHeld(false)}
      className="flex items-center gap-4 rounded-2xl bg-gray-900 py-2 pr-2 pl-5 text-sm text-white shadow-2xl"
    >
      <p>{t('Keyboard shortcuts are off. You can turn them on under “Account”.')}</p>
      <button
        type="button"
        onClick={onTurnOn}
        className="min-h-11 shrink-0 rounded-xl px-3 font-semibold underline hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        {t('Turn on now')}
      </button>
    </div>
  )
}
