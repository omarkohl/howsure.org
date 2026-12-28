import { t } from '../i18n'
import Why from '../learn/Why'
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
  const history = (wrong: number, all: number) =>
    t('When you were this sure before, you were wrong {wrong} of {all} times.', { wrong, all })
  const hasHistory = (data?.claims.length ?? 0) >= LEAST
  const areSeveral = numbers.length > 2
  const noFavorite = areSeveral
    ? t('Several answers are equally likely for you, and none is more likely.')
    : t('No answer is more likely than the others for you. That is as good as tossing a coin.')
  return (
    <>
      <div className="my-2 grid items-center rounded-2xl bg-blue-100 px-4 py-3 text-sm leading-snug text-gray-900 *:col-start-1 *:row-start-1">
        <p>
          {hasFavorite ? (
            <>
              <strong className="font-semibold">{expected(100 - sure)}</strong>{' '}
              {all >= LEAST && history(wrong, all)} {sure >= VERY_SURE && imagine()}
            </>
          ) : (
            noFavorite
          )}
        </p>
        {/* Room for the longest text, so that nothing below moves with the slider */}
        <span aria-hidden="true" className="invisible">
          <strong className="font-semibold">{expected(0.1)}</strong> {hasHistory && history(10, 10)}{' '}
          {imagine()}
        </span>
        <span aria-hidden="true" className="invisible">
          {noFavorite}
        </span>
      </div>
      {areSeveral && <Why lesson="several" text="What does “wrong” mean here?" />}
    </>
  )
}

const imagine = () => t('Imagine that you are wrong. What was the reason?')

/** One can imagine times, but not percentages. */
function expected(wrong: number): string {
  if (wrong < 0.05) return t('You expect to be never wrong about this. Really never?')
  // Only with more than two answers
  if (wrong > 50) {
    return t('You expect that your most likely answer is wrong about {n} times in 10.', {
      n: Math.round(wrong / 10),
    })
  }
  if (wrong > 40) return t('You expect to be wrong almost half of the time.')
  if (wrong > 28) return t('You expect to be wrong about 1 time in 3.')
  return t('You expect to be wrong about 1 time in {n}.', {
    n: wrong > 1 ? Math.round(100 / wrong) : Math.round(10 / wrong) * 10,
  })
}
