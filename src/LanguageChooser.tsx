import { LanguageIcon } from '@heroicons/react/24/outline'
import { chooseLanguage, LANGUAGES, t, useLanguage, type Language } from './i18n'

/** Each language has its own name, and there is the usual icon, for those who cannot read the present one. */
export default function LanguageChooser() {
  const present = useLanguage()
  return (
    <div className="flex items-center justify-center gap-2 text-gray-900">
      <LanguageIcon aria-hidden="true" className="size-5 shrink-0" />
      <select
        aria-label={t('Language')}
        value={present}
        // Without a connection, it stays as it was
        onChange={event => void chooseLanguage(event.target.value as Language).catch(() => {})}
        className="min-h-9 rounded-md border border-gray-400 bg-white px-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        {(Object.keys(LANGUAGES) as Language[]).map(language => (
          <option key={language} value={language} lang={language}>
            {LANGUAGES[language].name}
          </option>
        ))}
      </select>
    </div>
  )
}
