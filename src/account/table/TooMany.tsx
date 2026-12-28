import { t } from '../../i18n'
import { MAX_OTHERS } from '../bets'
import type { Friend } from './people'

export default function TooMany({ people }: { people: Friend[] }) {
  return (
    people.length >= MAX_OTHERS && (
      <p role="status" className="text-center text-sm text-gray-900">
        {t('A wager has room for 8 people, you included.')}
      </p>
    )
  )
}
