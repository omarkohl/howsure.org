import { ChevronDownIcon } from '@heroicons/react/20/solid'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { plural, t } from '../../i18n'
import Link from '../../Link'
import type { GroupSummary } from '../groups'
import Pills from '../../ui/Pills'
import { TextField } from '../../ui'
import { ROW } from './PeopleSheet'
import { EVERYONE, isFound } from './people'
import Sheet from '../../ui/Sheet'
import { hasKeyboard } from '../../ui/hasKeyboard'

/** More than that beside each other is confusing, also with a lot of room. */
const FEW = 6
/** From here on, one searches rather than looks. */
const MANY = 8

/** At whose table the user sits. Whoever is in no group sees nothing of it. */
export default function TablePicker({
  groups,
  table,
  onChange,
}: {
  groups: GroupSummary[]
  /** The id of a group, or `EVERYONE` */
  table: string
  onChange: (table: string) => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  if (groups.length === 0) return null
  const everyone = { id: EVERYONE, name: t('Everyone'), members: null }
  const options = [...groups, everyone]
  const pills = (
    <Pills
      onSun
      label={t('Whose table?')}
      options={options.map(({ id, name }) => ({ value: id, name }))}
      value={table}
      onChange={onChange}
    />
  )
  const close = () => {
    setIsOpen(false)
    setSearch('')
  }
  const list = (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex min-h-11 max-w-full items-center gap-1 rounded-xl bg-gray-900 pr-3 pl-4 text-sm font-medium text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
      >
        <span className="sr-only">{t('Whose table?')} </span>
        <span className="truncate">{options.find(o => o.id === table)?.name}</span>
        <ChevronDownIcon aria-hidden="true" className="size-5 shrink-0" />
      </button>
      <Sheet title={t('Whose table?')} isOpen={isOpen} onClose={close}>
        {groups.length > MANY && (
          <TextField
            label={t('Search groups')}
            autoComplete="off"
            wide
            data-autofocus={hasKeyboard() || undefined}
            value={search}
            onChange={setSearch}
          />
        )}
        <ul className="-mx-2 min-h-0 overflow-y-auto">
          {[everyone, ...groups]
            .filter(({ name }) => isFound(search, name))
            .map(option => (
              <li key={option.id}>
                <button
                  type="button"
                  aria-pressed={option.id === table}
                  onClick={() => {
                    onChange(option.id)
                    close()
                  }}
                  className={ROW}
                >
                  <span className="min-w-0 flex-1 font-medium wrap-anywhere text-gray-900">
                    {option.name}
                  </span>
                  {option.members !== null && (
                    <span className="shrink-0 text-sm text-gray-700">
                      {plural(option.members, '{n} member', '{n} members')}
                    </span>
                  )}
                </button>
              </li>
            ))}
        </ul>
        <Link to="groups">{t('New group')}</Link>
      </Sheet>
    </>
  )
  return groups.length > FEW ? list : <IfItFits otherwise={list}>{pills}</IfItFits>
}

/** Measures `children` without showing them, as the names can have any length. */
function IfItFits({ children, otherwise }: { children: ReactNode; otherwise: ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [fits, setFits] = useState(true)
  useLayoutEffect(() => {
    const measure = () => setFits(contentRef.current!.offsetWidth <= boxRef.current!.offsetWidth)
    measure()
    if (!window.ResizeObserver) return
    const observer = new ResizeObserver(measure)
    observer.observe(boxRef.current!)
    observer.observe(contentRef.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={boxRef} className="relative">
      <div aria-hidden="true" inert className="invisible absolute h-0 w-full overflow-hidden">
        <div ref={contentRef} className="w-max">
          {children}
        </div>
      </div>
      {fits ? children : otherwise}
    </div>
  )
}
