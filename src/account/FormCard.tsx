import { ChevronDownIcon } from '@heroicons/react/20/solid'
import { useId, useState, type ReactNode } from 'react'
import { useShortcuts } from './shortcuts'

/** The pages with a short form: each one remembers on its own whether it is open. */
export type FormPlace = 'start' | 'predictions' | 'wagers'

const settingOf = (place: FormPlace) => `howsure.form.${place}`

function isCollapsed(place: FormPlace): boolean {
  try {
    return localStorage.getItem(settingOf(place)) === 'collapsed'
  } catch {
    return false // Private mode
  }
}

function remember(place: FormPlace, isOpen: boolean): void {
  try {
    if (isOpen) localStorage.removeItem(settingOf(place))
    else localStorage.setItem(settingOf(place), 'collapsed')
  } catch {
    // Private mode: nothing can be stored
  }
}

/** A short form above a list. Who only wants to read can close it; what was typed stays. */
export default function FormCard({
  title,
  place,
  children,
}: {
  title: string
  place: FormPlace
  children: ReactNode
}) {
  const id = useId()
  const [isOpen, setIsOpen] = useState(() => !isCollapsed(place))
  const toggle = () => {
    remember(place, !isOpen)
    setIsOpen(!isOpen)
  }
  useShortcuts([{ keys: 'c', label: 'Open or close the form', run: toggle }])
  return (
    <div className="mt-6 rounded-lg border border-gray-200 bg-white">
      <h2>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          onClick={toggle}
          className="flex min-h-11 w-full items-center justify-between rounded-lg px-4 text-sm font-semibold text-gray-900 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none pointer-fine:min-h-10"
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
