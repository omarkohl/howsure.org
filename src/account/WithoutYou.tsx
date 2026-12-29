import { t } from '../i18n'

/** On a wager in which the user has no bet, in a list with others. */
export default function WithoutYou() {
  return (
    <span className="inline-block shrink-0 rounded bg-gray-200 px-1.5 py-0.5 text-xs font-medium text-gray-900">
      {t('Without you')}
    </span>
  )
}
