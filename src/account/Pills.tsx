/** A filter of which one option is chosen. */
export default function Pills<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; name: string }[]
  value: T
  /** Also for the option that is chosen already */
  onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={`min-h-11 rounded-full border px-4 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none pointer-fine:min-h-8 pointer-fine:px-3 ${
            option.value === value
              ? 'border-gray-900 bg-gray-900 text-white'
              : 'border-gray-400 bg-white text-gray-700'
          }`}
        >
          {option.name}
        </button>
      ))}
    </div>
  )
}
