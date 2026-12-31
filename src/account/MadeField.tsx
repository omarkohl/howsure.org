import { t } from '../i18n'
import Trans from '../i18n/Trans'
import { Button } from '../ui'
import DayField from './DayField'
import { today } from './days'

/** For numbers that are older, for example from a piece of paper. Most are from today, so the field is out of the way. */
export default function MadeField({
  value,
  isOfAll = false,
  onChange,
}: {
  /** Undefined: now. Empty: the user has still to say it */
  value: string | undefined
  /** It is the day of the numbers of everybody in a wager */
  isOfAll?: boolean
  onChange: (day: string) => void
}) {
  if (value === undefined) {
    return (
      <p className="text-sm text-gray-700">
        <Trans
          text={
            isOfAll ? 'The wager is from today. {button}' : 'Your number is from today. {button}'
          }
          button={
            <Button look="quiet" onClick={() => onChange(today())}>
              {t('Another day')}
            </Button>
          }
        />
      </p>
    )
  }
  return (
    <DayField
      at="day"
      label={isOfAll ? t('Day of the wager') : t('Day of your number')}
      hint={t(
        'It counts from this day on. Whoever sees it also sees when you have entered it, as nobody can check the day.'
      )}
      max={today()}
      value={value}
      onChange={onChange}
    />
  )
}
