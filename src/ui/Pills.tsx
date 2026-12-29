/** A filter of which one option is chosen. Without a value, these are only shortcuts that fill in a field. */
export default function Pills<T extends string>({
  label,
  options,
  value,
  onChange,
  onSun = false,
}: {
  label: string
  options: { value: T; name: string }[]
  value?: T
  /** Also for the option that is chosen already */
  onChange: (value: T) => void
  /** On yellow, in one line at the top of a page */
  onSun?: boolean
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={onSun ? 'flex gap-0.5 overflow-x-auto' : 'flex flex-wrap gap-2'}
    >
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === undefined ? undefined : option.value === value}
          onClick={() => onChange(option.value)}
          className={`min-h-11 rounded-xl px-3 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset ${onSun ? 'shrink-0 sm:text-base' : 'max-w-full wrap-anywhere pointer-fine:min-h-9'} ${
            option.value === value
              ? 'bg-gray-900 text-white'
              : onSun
                ? 'text-gray-900 hover:bg-white/50'
                : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
          }`}
        >
          {option.name}
        </button>
      ))}
    </div>
  )
}
