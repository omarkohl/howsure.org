import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react'
import { Fragment, useEffect, useState } from 'react'
import { t } from '../i18n'
import { navigate } from '../navigation'
import { pathFor, type PageId } from '../routes'
import { WAGERS } from './claims'
import {
  activeShortcuts,
  areShortcutsOn,
  handleKey,
  turnShortcuts,
  useShortcuts,
  type Shortcut,
} from './shortcuts'
import { Button } from '../ui'

const goTo = (page: PageId, suffix = '') => {
  const url = pathFor(page, import.meta.env.BASE_URL) + suffix
  const { pathname, search, hash } = window.location
  // "New" with a result is another form, as for the link
  if (url !== pathname + search + (page === 'new' ? hash : '')) navigate(url)
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent)

/** Works without a setting, as no text is made of these keys. */
const inForms = () => [
  { keys: 'Enter', label: 'Next field' },
  { keys: `${isMac() ? '⌘' : 'Ctrl'} Enter`, label: 'Save, from any field' },
  { keys: '↑ ↓', label: 'Change the number' },
  { keys: 'Esc', label: 'Leave the field, for the other shortcuts' },
]

/** Listens to the keys on every page of somebody with an account. Shows a button for the help. */
export default function KeyboardShortcuts() {
  /** Those of the page on which the help was opened; null if it is closed */
  const [shown, setShown] = useState<Shortcut[] | null>(null)
  const [isOn, setIsOn] = useState(areShortcutsOn)
  const open = () => {
    setIsOn(areShortcutsOn()) // another tab may have changed it
    setShown(activeShortcuts())
  }
  useShortcuts(
    [
      { keys: 'n', label: 'New prediction', run: () => goTo('new') },
      { keys: 'g h', label: 'Go to Home', run: () => goTo('landing') },
      { keys: 'g p', label: 'Go to my predictions', run: () => goTo('claims') },
      { keys: 'g w', label: 'Go to my wagers', run: () => goTo('claims', WAGERS) },
      { keys: 'g g', label: 'Go to my groups', run: () => goTo('groups') },
      { keys: 'g s', label: 'Go to my statistics', run: () => goTo('stats') },
      { keys: 'g o', label: 'Go to open payments', run: () => goTo('payments') },
      { keys: 'g a', label: 'Go to my account', run: () => goTo('account') },
      { keys: '?', label: 'Show this help', run: open },
    ].map(shortcut => ({ ...shortcut, everywhere: true }))
  )
  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const here = shown?.filter(s => !s.everywhere) ?? []
  const everywhere = shown?.filter(s => s.everywhere) ?? []
  const close = () => setShown(null)
  return (
    <>
      {/* Not on devices that have only a touch screen */}
      <button
        type="button"
        onClick={open}
        className="hidden font-medium text-blue-700 underline any-pointer-fine:inline"
      >
        {t('Keyboard shortcuts')}
      </button>
      <Dialog open={shown !== null} onClose={close} className="relative z-50">
        <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="max-h-full w-full max-w-2xl space-y-6 overflow-y-auto rounded-lg bg-white p-6 text-left shadow-xl">
            <DialogTitle className="text-lg font-semibold text-gray-900">
              {t('Keyboard shortcuts')}
            </DialogTitle>
            <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
              <div className="space-y-6">
                {here.length > 0 && <Keys title="On this page" shortcuts={here} />}
                <Keys title="In forms" shortcuts={inForms()} />
              </div>
              <Keys title="Everywhere" shortcuts={everywhere} />
            </div>
            <label className="flex items-start gap-3 text-sm text-gray-900">
              <input
                type="checkbox"
                checked={isOn}
                onChange={event => {
                  turnShortcuts(event.target.checked)
                  setIsOn(event.target.checked)
                }}
                className="mt-0.5 h-4 w-4 shrink-0"
              />
              <span>
                Use shortcuts of single keys on this device
                <span className="block text-gray-600">
                  They do nothing while you type in a field. Turned off, this help is still at the
                  bottom of each page.
                </span>
              </span>
            </label>
            <Button onClick={close}>Close</Button>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  )
}

function Keys({
  title,
  shortcuts,
}: {
  title: string
  shortcuts: Pick<Shortcut, 'keys' | 'label'>[]
}) {
  return (
    <section aria-label={title}>
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      <dl className="mt-2 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-sm text-gray-700">
        {shortcuts.map(({ keys, label }) => (
          <Fragment key={keys}>
            <dt className="flex gap-1">
              {keys.split(' ').map(key => (
                <kbd
                  key={key}
                  className="min-w-6 rounded border border-gray-300 bg-gray-50 px-1.5 py-0.5 text-center font-mono text-xs text-gray-900"
                >
                  {key.length === 1 ? key.toUpperCase() : key}
                </kbd>
              ))}
            </dt>
            <dd>{label}</dd>
          </Fragment>
        ))}
      </dl>
    </section>
  )
}
