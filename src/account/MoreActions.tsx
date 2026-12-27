import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import { Button } from '../ui'
import { t } from '../i18n'
import { MENU_ITEM } from '../SiteMenu'

export interface Action {
  name: string
  run: () => void
}

/** What one needs now and then, so that it does not stand beside what one needs always. Opens upwards. */
export default function MoreActions({ actions }: { actions: Action[] }) {
  if (actions.length === 0) return null
  return (
    <Popover className="relative ml-auto shrink-0 lg:ml-0">
      <PopoverButton as={Button}>{t('More')}</PopoverButton>
      <PopoverPanel
        className={`absolute right-0 bottom-full z-40 mb-2 w-64 rounded-2xl border border-gray-200 bg-white p-2 shadow-lg focus:outline-none lg:left-0`}
      >
        {({ close }) => (
          <>
            {actions.map(({ name, run }) => (
              <button
                key={name}
                type="button"
                className={MENU_ITEM}
                onClick={() => {
                  close()
                  run()
                }}
              >
                {name}
              </button>
            ))}
          </>
        )}
      </PopoverPanel>
    </Popover>
  )
}
