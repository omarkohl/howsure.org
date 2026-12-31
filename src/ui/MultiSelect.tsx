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
      <div className="mt-1 flex max-w-md flex-wrap items-center gap-2">
        {chosen.map(name => (
          <button
            key={name}
            type="button"
            aria-label={t('Remove {name}', { name })}
            onClick={() => onChange(chosen.filter(c => c !== name))}
            className="flex min-h-11 max-w-full items-center gap-2 rounded-full bg-gray-100 px-3 text-sm font-medium text-gray-900 hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <span className="min-w-0 wrap-anywhere">{name}</span>
            <XMarkIcon aria-hidden="true" className="size-4 shrink-0" />
          </button>
        ))}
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
          <div className="relative min-w-44 flex-1">
            <ComboboxInput
              autoComplete="off"
              value={search}
              placeholder={chosen.length === 0 ? placeholder : ''}
              onChange={event => setSearch(event.target.value)}
              className={`${PLAIN_FIELD} w-full pr-9 font-normal text-gray-900 placeholder:text-gray-900`}
            />
            <ComboboxButton
              aria-label={label}
              className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-gray-600"
            >
              <ChevronUpDownIcon aria-hidden="true" className="size-4" />
            </ComboboxButton>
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
