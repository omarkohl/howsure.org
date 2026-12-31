import { t } from '../i18n'
import FieldError from '../ui/FieldError'

/** What it is about. The line below it is enough: it looks like something that one writes on the notepad. */
export default function ClaimInput({
  autoFocus = false,
  value,
  onChange,
}: {
  autoFocus?: boolean
  value: string
  onChange: (value: string) => void
}) {
  return (
    <>
      <input
        aria-label={t('Claim')}
        placeholder={t('It will snow on New Year’s Eve')}
        autoFocus={autoFocus}
        autoComplete="off"
        enterKeyHint="next"
        value={value}
        onChange={event => onChange(event.target.value)}
        className="min-h-12 w-full border-b-3 border-gray-900 bg-transparent text-xl text-gray-900 placeholder:text-gray-500 focus:outline-none focus-visible:border-blue-600"
      />
      <FieldError at="text" />
    </>
  )
}
