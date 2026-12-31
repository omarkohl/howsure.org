import { LanguageIcon } from '@heroicons/react/24/outline'
import { chooseLanguage, LANGUAGES, t, useLanguage, type Language } from './i18n'
import Select from './ui/Select'

/** Each language has its own name, and there is the usual icon, for those who cannot read the present one. */
export default function LanguageChooser() {
  const present = useLanguage()
  return (
    <div className="flex items-center justify-center gap-2 text-gray-900">
      <LanguageIcon aria-hidden="true" className="size-5 shrink-0" />
      <Select
        label={t('Language')}
        labelClass="sr-only"
        value={present}
        options={(Object.keys(LANGUAGES) as Language[]).map(language => ({
          value: language,
          label: LANGUAGES[language].name,
          lang: language,
        }))}
        // Without a connection, it stays as it was
        onChange={value => void chooseLanguage(value as Language).catch(() => {})}
        buttonClass="min-w-32"
      />
    </div>
  )
}
