import { t } from '../i18n'
import { ChevronDownIcon } from '@heroicons/react/20/solid'
import { useId, useState, type ReactNode } from 'react'
import { useShortcuts } from './shortcuts'

const SETTING = 'howsure.form'

function isCollapsed(): boolean {
  try {
    return localStorage.getItem(SETTING) === 'collapsed'
  } catch {
    return false // Private mode
  }
}

function remember(isOpen: boolean): void {
  try {
    if (isOpen) localStorage.removeItem(SETTING)
    else localStorage.setItem(SETTING, 'collapsed')
  } catch {
    // Private mode: nothing can be stored
  }
}

/** A short form above a list. Who only wants to read can close it; what was typed stays. */
export default function FormCard({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  const [isOpen, setIsOpen] = useState(() => !isCollapsed())
  const toggle = () => {
    remember(!isOpen)
    setIsOpen(!isOpen)
  }
  useShortcuts([{ keys: 'c', label: t('Open or close the form'), run: toggle }])
  return (
    <div className="mt-6 rounded-2xl border border-gray-200 bg-white">
      <h2>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          onClick={toggle}
          className="flex min-h-11 w-full items-center justify-between rounded-lg px-4 text-sm font-semibold text-gray-900 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 pointer-fine:min-h-10"
        >
          {title}
          <ChevronDownIcon
            aria-hidden="true"
            className={`size-5 text-gray-500 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </h2>
      <div id={id} hidden={!isOpen} className="px-4 pt-1 pb-4">
        {children}
      </div>
    </div>
  )
}
