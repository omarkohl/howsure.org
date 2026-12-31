import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import { EllipsisHorizontalIcon } from '@heroicons/react/24/outline'
import { t } from '../i18n'
import { MENU_ITEM } from '../SiteMenu'

/**
 * The focus comes back here when the list closes. For `focus-visible`, that is always the keyboard; `data-focus` knows
 * whether it was a click.
 */
const MORE =
  'flex min-h-11 items-center gap-1.5 rounded-2xl px-3 py-2 text-sm font-medium text-gray-900 hover:bg-gray-100 focus:outline-none data-[focus]:ring-2 data-[focus]:ring-blue-500 data-[focus]:ring-offset-2'

export interface Action {
  name: string
  run: () => void
}

/**
 * What one needs now and then, so that it does not stand beside what one needs always. Opens upwards, with a line
 * between the groups.
 */
export default function MoreActions({ groups, note }: { groups: Action[][]; note: string | null }) {
  if (groups.length === 0 && !note) return null
  return (
    <Popover className="ml-auto shrink-0 lg:ml-0">
      {/* Lighter than what one does with the claim, but no link: it leads nowhere */}
      <PopoverButton className={MORE}>
        <EllipsisHorizontalIcon aria-hidden="true" className="size-5" />
        {t('More')}
      </PopoverButton>
      <PopoverPanel
        anchor={{ to: 'top start', gap: 8, padding: 8 }}
        className="z-40 w-72 divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white px-2 shadow-lg focus:outline-none"
      >
        {({ close }) => (
          <>
            {groups.map(actions => (
              <div key={actions[0].name} className="py-1">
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
              </div>
            ))}
            {note && <p className="px-3 py-3 text-sm wrap-anywhere text-gray-700">{note}</p>}
          </>
        )}
      </PopoverPanel>
    </Popover>
  )
}
