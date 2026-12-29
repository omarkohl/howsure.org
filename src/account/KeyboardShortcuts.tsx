import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react'
import { Fragment, useCallback, useEffect, useState } from 'react'
import { t } from '../i18n'
import { navigate } from '../navigation'
import { pathFor, type PageId } from '../routes'
import { activeShortcuts, handleKey, SHORTCUTS_OFF, useShortcuts, type Shortcut } from './shortcuts'
import ShortcutsOff from './ShortcutsOff'
import { isTurnedOn, turn } from './userSettings'
import { Button } from '../ui'
import { DIALOG_PLACE } from '../ui/looks'

const goTo = (page: PageId, suffix = '') => {
  const url = pathFor(page, import.meta.env.BASE_URL) + suffix
  const { pathname, search, hash } = window.location
  // "New" with a result is another form, as for the link
  if (url !== pathname + search + (page === 'new' ? hash : '')) navigate(url)
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent)

/** Works without a setting, as no text is made of these keys. */
const inForms = () => [
  { keys: 'Enter', label: t('Next field') },
  { keys: `${isMac() ? '⌘' : t('Ctrl')} Enter`, label: t('Save, from any field') },
  { keys: '↑ ↓', label: t('Change the number') },
  { keys: t('Esc'), label: t('Leave the field, for the other shortcuts') },
]

/** Listens to the keys on every page of somebody with an account. The menu opens the help too. */
export default function KeyboardShortcuts() {
  /** Those of the page on which the help was opened; null if it is closed */
  const [shown, setShown] = useState<Shortcut[] | null>(null)
  const [saysOff, setSaysOff] = useState(false)
  const closeOff = useCallback(() => setSaysOff(false), [])
  useShortcuts(
    [
      { keys: 'n', label: t('New wager or prediction'), run: () => goTo('new') },
      { keys: 'g h', label: t('Go to Home'), run: () => goTo('landing') },
      { keys: 'g t', label: t('Go to the table with everything'), run: () => goTo('claims') },
      { keys: 'g g', label: t('Go to my groups'), run: () => goTo('groups') },
      { keys: 'g s', label: t('Go to my statistics'), run: () => goTo('stats') },
      { keys: 'g o', label: t('Go to open payments'), run: () => goTo('payments') },
      { keys: 'g a', label: t('Go to my account'), run: () => goTo('account') },
      { keys: '?', label: t('Show this help'), run: () => setShown(activeShortcuts()) },
    ].map(shortcut => ({ ...shortcut, everywhere: true }))
  )
  useEffect(() => {
    const onOff = () => setSaysOff(true)
    window.addEventListener('keydown', handleKey)
    window.addEventListener(SHORTCUTS_OFF, onOff)
    return () => {
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener(SHORTCUTS_OFF, onOff)
    }
  }, [])

  const here = shown?.filter(s => !s.everywhere) ?? []
  const everywhere = shown?.filter(s => s.everywhere) ?? []
  const close = () => setShown(null)
  return (
    <>
      {/* Always there, so that screen readers notice what comes into it */}
      <div role="status" className="fixed inset-x-4 bottom-6 z-50 flex justify-center">
        {saysOff && (
          <ShortcutsOff
            onClose={closeOff}
            onTurnOn={() => {
              turn('shortcuts', true)
              closeOff()
              setShown(activeShortcuts())
            }}
          />
        )}
      </div>
      <Dialog open={shown !== null} onClose={close} className="relative z-50">
        <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
        <div className={DIALOG_PLACE}>
          <DialogPanel className="max-h-full w-full max-w-2xl space-y-6 overflow-y-auto rounded-lg bg-white p-6 text-left shadow-xl">
            <DialogTitle className="text-lg font-semibold text-gray-900">
              {t('Keyboard shortcuts')}
            </DialogTitle>
            <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
              <div className="space-y-6">
                {here.length > 0 && <Keys title={t('On this page')} shortcuts={here} />}
                <Keys title={t('In forms')} shortcuts={inForms()} />
              </div>
              <Keys title={t('Everywhere')} shortcuts={everywhere} />
            </div>
            <p className="text-sm text-gray-600">
              {t('Single keys do nothing while you type in a field.')}{' '}
              {isTurnedOn('shortcuts')
                ? t('You can turn them off under “Account”.')
                : t('They are off: turn them on under “Account”.')}
            </p>
            <Button onClick={close}>{t('Close')}</Button>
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
