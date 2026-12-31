import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Field,
  Label,
} from '@headlessui/react'
import { CheckIcon, ChevronUpDownIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { t } from '../i18n'
import { OPTION, OPTIONS, PLAIN_FIELD } from './looks'

/** Several names out of a list that one can search */
export default function MultiSelect({
  label,
  chosen,
  options,
  placeholder,
  onChange,
  labelClass,
}: {
  label: string
  chosen: string[]
  options: string[]
  /** What nothing chosen means */
  placeholder: string
  onChange: (chosen: string[]) => void
  labelClass?: string
}) {
  const [search, setSearch] = useState('')
  const found = options.filter(o => o.toLowerCase().includes(search.trim().toLowerCase()))
  return (
    <Field>
      <Label className={labelClass}>{label}</Label>
      {/* As wide as it is, whatever is chosen: a field that moves is hard to hit */}
      <div className="mt-1 w-64 max-w-full">
        <Combobox
          multiple
          immediate
          value={chosen}
          onChange={next => {
            onChange(next)
            setSearch('')
          }}
          onClose={() => setSearch('')}
        >
          <div className="relative">
            <ComboboxInput
              autoComplete="off"
              value={search}
              placeholder={chosen.join(', ') || placeholder}
              title={chosen.join(', ') || undefined}
              onChange={event => setSearch(event.target.value)}
              className={`${PLAIN_FIELD} w-full truncate font-normal text-gray-900 placeholder:text-gray-900 ${chosen.length ? 'pr-16' : 'pr-9'}`}
            />
            <div className="absolute inset-y-0 right-0 flex">
              {chosen.length > 0 && (
                <button
                  type="button"
                  aria-label={t('Remove {name}', { name: chosen.join(', ') })}
                  onClick={() => onChange([])}
                  className="flex w-9 items-center justify-center rounded-md text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <XMarkIcon aria-hidden="true" className="size-4" />
                </button>
              )}
              <ComboboxButton
                aria-label={label}
                className="flex w-9 items-center justify-center text-gray-600"
              >
                <ChevronUpDownIcon aria-hidden="true" className="size-4" />
              </ComboboxButton>
            </div>
          </div>
          <ComboboxOptions
            anchor="bottom start"
            modal={false}
            className={`${OPTIONS} min-w-[var(--input-width)] empty:invisible`}
          >
            {found.map(name => (
              <ComboboxOption key={name} value={name} className={`group ${OPTION}`}>
                <CheckIcon
                  aria-hidden="true"
                  className="invisible size-4 shrink-0 text-blue-700 group-data-[selected]:visible"
                />
                <span className="wrap-anywhere">{name}</span>
              </ComboboxOption>
            ))}
          </ComboboxOptions>
        </Combobox>
      </div>
    </Field>
  )
}
