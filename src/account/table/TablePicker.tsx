import { ChevronDownIcon } from '@heroicons/react/20/solid'
import { useState } from 'react'
import { plural, t } from '../../i18n'
import Link from '../../Link'
import type { GroupSummary } from '../groups'
import Pills from '../../ui/Pills'
import { TextField } from '../../ui'
import { ROW } from './PeopleSheet'
import { EVERYONE, isFound } from './people'
import Sheet from '../../ui/Sheet'

/** So many groups fit beside each other on a phone. */
const FEW = 2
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
  if (groups.length <= FEW) {
    return (
      <Pills
        onSun
        label={t('Whose table?')}
        options={options.map(({ id, name }) => ({ value: id, name }))}
        value={table}
        onChange={onChange}
      />
    )
  }
  const close = () => {
    setIsOpen(false)
    setSearch('')
  }
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex min-h-11 max-w-full items-center gap-1 rounded-xl bg-gray-900 pr-3 pl-4 text-sm font-medium text-white focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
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
}
