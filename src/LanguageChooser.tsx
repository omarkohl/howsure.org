import { chooseLanguage, LANGUAGES, t, useLanguage, type Language } from './i18n'
import { Button } from './ui'

/** Each language has its own name, for those who cannot read the present one. */
export default function LanguageChooser() {
  const present = useLanguage()
  return (
    <div className="text-center">
      <div role="group" aria-label={t('Language')} className="flex justify-center gap-6">
        {(Object.keys(LANGUAGES) as Language[]).map(language =>
          language === present ? (
            <span
              key={language}
              aria-current="true"
              className="flex min-h-11 items-center font-semibold text-gray-900"
            >
              {LANGUAGES[language].name}
            </span>
          ) : (
            <span key={language} lang={language}>
              <Button
                look="quiet"
                onClick={() => void chooseLanguage(language).catch(() => {})} // it stays as it was
              >
                {LANGUAGES[language].name}
              </Button>
            </span>
          )
        )}
      </div>
      {present !== 'en' && <p className="text-xs">{t('Some pages are still in English.')}</p>}
    </div>
  )
}
