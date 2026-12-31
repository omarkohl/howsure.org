import { Popover, PopoverBackdrop, PopoverButton, PopoverPanel } from '@headlessui/react'
import { Bars3Icon } from '@heroicons/react/24/outline'
import type { ReactNode } from 'react'
import { t, type Text } from './i18n'
import LanguageChooser from './LanguageChooser'
import Link from './Link'
import type { PageId, RouteId } from './routes'

export const MENU_ITEM =
  'flex min-h-11 w-full items-center rounded-xl px-3 text-left text-base text-gray-900 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-blue-500 focus:outline-none focus-visible:ring-inset aria-[current=page]:bg-gray-100 aria-[current=page]:font-semibold'

export interface MenuPage {
  to: PageId
  suffix?: string
  name: Text
}

/** All pages of the site, and what else belongs to no page. */
export default function SiteMenu({
  current,
  name = t('Menu'),
  face,
  news,
  groups,
  more,
}: {
  current: RouteId
  name?: string
  /** Instead of the icon */
  face?: ReactNode
  /** Puts a dot on the button, and says what it stands for */
  news?: string
  groups: MenuPage[][]
  /** Below the pages, with a way to close the menu */
  more?: (close: () => void) => ReactNode
}) {
  return (
    // Another key for each page, so that going back closes it too
    <Popover key={window.location.pathname} className="relative shrink-0">
      <PopoverButton className="relative flex size-11 items-center justify-center rounded-full text-gray-900 hover:brightness-110 focus:outline-none data-[focus]:ring-3 data-[focus]:ring-blue-600 data-[focus]:ring-offset-2">
        <span className="sr-only">{name}</span>
        {face ?? <Bars3Icon aria-hidden="true" className="size-7" />}
        {news && (
          <>
            <span
              aria-hidden="true"
              className="absolute top-0 right-0 size-3.5 rounded-full bg-blue-600 ring-2 ring-white"
            />
            <span className="sr-only">, {news}</span>
          </>
        )}
      </PopoverButton>
      {/* White sheets on yellow are everywhere: without this, the menu is one more of them */}
      <PopoverBackdrop className="fixed inset-0 z-30 bg-black/30" />
      <PopoverPanel className="absolute top-full right-0 z-40 mt-1 max-h-[calc(100dvh-5rem)] w-[min(34rem,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl bg-white p-3 shadow-2xl ring-1 ring-black/20 focus:outline-none">
        {({ close }) => (
          <>
            <div className="gap-x-3 sm:columns-2">
              {groups.map((pages, i) => (
                // A click on the present page leads nowhere, but the menu has to go
                <div
                  key={i}
                  onClick={() => close()}
                  className="mb-2 break-inside-avoid border-b border-gray-200 pb-2"
                >
                  {pages.map(page => (
                    <Link
                      key={page.name}
                      to={page.to}
                      suffix={page.suffix}
                      current={current}
                      className={MENU_ITEM}
                    >
                      {t(page.name)}
                    </Link>
                  ))}
                </div>
              ))}
              {more?.(close)}
            </div>
            <div className="pt-3 pb-2">
              <LanguageChooser />
            </div>
            <Version />
          </>
        )}
      </PopoverPanel>
    </Popover>
  )
}

/** A release has a number, any other build a date and a commit. */
function versionOf(repo: string): { name: string; href: string } | null {
  if (__VERSION__) return { name: __VERSION__, href: `${repo}/releases/tag/v${__VERSION__}` }
  if ([__COMMIT_DATE__, __COMMIT_HASH__].some(part => !part || part === 'unknown')) return null
  return {
    name: `${__COMMIT_DATE__} (${__COMMIT_HASH__})`,
    href: `${repo}/commit/${__COMMIT_HASH__}`,
  }
}

function Version() {
  const repo = __REPO_URL__.trim()
  const version = versionOf(repo)
  return (
    <p className="flex flex-wrap justify-center gap-x-6 pb-1 text-sm text-gray-600">
      {version && (
        <span>
          {t('Version')}:{' '}
          {repo ? <Outside href={version.href}>{version.name}</Outside> : version.name}
        </span>
      )}
      {repo && (
        <>
          <Outside href={repo}>GitHub</Outside>
          <Outside href={`${repo}/issues`}>{t('Report a bug')}</Outside>
        </>
      )}
    </p>
  )
}

/** A link that leaves the site */
export function Outside({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline hover:text-gray-900"
    >
      {children}
    </a>
  )
}
