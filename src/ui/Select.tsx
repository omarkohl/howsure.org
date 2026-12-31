import {
  Description,
  Field,
  Label,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from '@headlessui/react'
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/24/outline'
import { Fragment } from 'react'
import { OPTION, OPTIONS, PLAIN_FIELD } from './looks'

export interface Option {
  value: string
  label: string
  /** Where the label is not in the language of the page */
  lang?: string
  /** A heading above the first option of each group */
  group?: string
}

/** A dropdown that looks like the app. The list of a `select` is drawn by the browser. */
export default function Select({
  label,
  value,
  options,
  onChange,
  hint,
  className,
  labelClass,
  buttonClass = 'w-full',
}: {
  label: string
  value: string
  options: Option[]
  onChange: (value: string) => void
  /** Below, about what is chosen */
  hint?: string
  className?: string
  labelClass?: string
  buttonClass?: string
}) {
  const chosen = options.find(o => o.value === value)
  return (
    <Field className={className}>
      <Label className={labelClass}>{label}</Label>
      <Listbox value={value} onChange={onChange}>
        <ListboxButton
          lang={chosen?.lang}
          className={`${PLAIN_FIELD} flex items-center justify-between gap-2 text-left font-normal text-gray-900 ${buttonClass}`}
        >
          <span className="truncate">{chosen?.label}</span>
          <ChevronUpDownIcon aria-hidden="true" className="size-4 shrink-0 text-gray-600" />
        </ListboxButton>
        <ListboxOptions
          anchor="bottom start"
          modal={false}
          className={`${OPTIONS} min-w-[var(--button-width)]`}
        >
          {options.map((option, i) => (
            <Fragment key={option.value}>
              {option.group && option.group !== options[i - 1]?.group && (
                <div role="presentation" className="px-2 pt-2 pb-1 text-xs text-gray-600">
                  {option.group}
                </div>
              )}
              <ListboxOption value={option.value} lang={option.lang} className={`group ${OPTION}`}>
                <CheckIcon
                  aria-hidden="true"
                  className="invisible size-4 shrink-0 text-blue-700 group-data-[selected]:visible"
                />
                <span className="wrap-anywhere">{option.label}</span>
              </ListboxOption>
            </Fragment>
          ))}
        </ListboxOptions>
      </Listbox>
      {hint && (
        <Description className="mt-1 text-sm wrap-anywhere text-gray-700">{hint}</Description>
      )}
    </Field>
  )
}
