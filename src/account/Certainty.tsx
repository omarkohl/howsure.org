import { t } from '../i18n'
import { whenThisSure } from './stats'
import { useLoad } from './useLoad'

/** Fewer say nothing */
const LEAST = 3
/** From here on, people are often too sure */
const VERY_SURE = 85

/** What a number means, in words that one can check, and how it went before. `numbers` are in percent. */
export default function Certainty({ numbers }: { numbers: number[] }) {
  const { data } = useLoad('/me/stats', undefined)
  const sure = Math.max(...numbers)
  const hasFavorite = numbers.filter(n => n === sure).length === 1
  const { wrong, all } = whenThisSure(data?.claims ?? [], sure * 100)
  return (
    <p className="my-2 min-h-15 rounded-2xl bg-blue-100 px-4 py-3 text-sm leading-snug text-gray-900">
      {hasFavorite ? (
        <>
          <strong className="font-semibold">{expected(100 - sure)}</strong>{' '}
          {all >= LEAST &&
            t('When you were this sure before, you were wrong {wrong} of {all} times.', {
              wrong,
              all,
            })}{' '}
          {sure >= VERY_SURE && t('Imagine that you are wrong. What was the reason?')}
        </>
      ) : (
        t('No answer is more likely than the others for you. That is as good as tossing a coin.')
      )}
    </p>
  )
}

/** One can imagine times, but not percentages. */
function expected(wrong: number): string {
  if (wrong < 0.05) return t('You expect to be never wrong about this. Really never?')
  if (wrong > 40) return t('You expect to be wrong almost half of the time.')
  if (wrong > 28) return t('You expect to be wrong about 1 time in 3.')
  return t('You expect to be wrong about 1 time in {n}.', {
    n: wrong > 1 ? Math.round(100 / wrong) : Math.round(10 / wrong) * 10,
  })
}
