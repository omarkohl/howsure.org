import { t } from './i18n'
import Link from './Link'
import LearnCard from './learn/LearnCard'
import { exampleHash, QUESTIONS_2027, questionHash } from './startExamples'
import { Page } from './ui'
import Face from './ui/Face'
import Wood from './ui/Wood'

const TOOL =
  'relative space-y-1 rounded-3xl border border-gray-200 bg-white p-5 focus-within:ring-2 focus-within:ring-blue-500 hover:border-gray-400'

/** The whole card can be clicked, but only the name is the link. */
const TOOL_LINK =
  'text-lg font-semibold text-blue-700 underline after:absolute after:inset-0 focus:outline-none'

const START =
  'inline-flex min-h-11 items-center rounded-2xl bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'

/** Two friends who see it differently */
const PAIR = ['Bob', 'Nora'].map(name => ({ key: name, name }))

/** The start page of whoever is not logged in */
export default function Landing() {
  return (
    <Page title={t('Betting is a tax on bullshit')} wide>
      <div className="mt-4 grid items-center gap-x-16 gap-y-8 lg:grid-cols-2">
        <div
          aria-hidden="true"
          className="relative mx-auto aspect-square w-full max-w-72 lg:max-w-md"
        >
          <Wood />
          <Face
            person={PAIR[0]}
            className="absolute top-1/2 left-0 size-16 -translate-y-1/2 text-xl"
          />
          <Face
            person={PAIR[1]}
            className="absolute top-1/2 right-0 size-16 -translate-y-1/2 text-xl"
          />
          <p className="absolute inset-0 flex items-center justify-center gap-8 text-xl font-semibold text-gray-900 lg:gap-10 lg:text-3xl">
            <span>80%</span>
            <span>45%</span>
          </p>
        </div>
        <div className="space-y-4">
          <p className="text-lg text-gray-900">
            {t(
              'Say how sure you are, bet a little with friends, and find out who sees it more clearly.'
            )}
          </p>
          {__ACCOUNTS__ && (
            <div className="space-y-2">
              <p className="text-gray-700">
                {t(
                  'With a free account, everybody enters a hidden number, and you keep your wagers, rankings and statistics.'
                )}
              </p>
              <Link to="login" className={START}>
                {t('Start with friends')}
              </Link>
            </div>
          )}
          <p>
            <Link to="wager" suffix={exampleHash()}>
              {t('See a finished example')}
            </Link>
          </p>
          <h2 className="pt-2 text-lg font-semibold text-gray-900">
            {t('Try it without an account')}
          </h2>
          <ul className="space-y-4">
            <li className={TOOL}>
              <Link to="wager" className={TOOL_LINK}>
                {t('Wager Calculator')}
              </Link>
              <p className="text-gray-700">
                {t('Settle a friendly wager fairly, whatever each side believes.')}
              </p>
            </li>
            <li className={TOOL}>
              <Link to="elicit" className={TOOL_LINK}>
                {t('How sure are you?')}
              </Link>
              <p className="text-gray-700">
                {t(
                  'Put a number on how likely you think something is, by comparing it with a spinner or a draw of balls.'
                )}
              </p>
            </li>
          </ul>
          <LearnCard />
        </div>
      </div>
      <Questions />
    </Page>
  )
}

function Questions() {
  return (
    <section aria-labelledby="questions-2027" className="mt-12">
      <h2 id="questions-2027" className="text-lg font-semibold text-gray-900">
        {t('Predictions for 2027')}
      </h2>
      <p className="mt-1 max-w-2xl text-gray-700">
        {t(
          'Pick one, and write down what each of you thinks. Keep the link, and open it again when you know the result.'
        )}
      </p>
      <ul className="mt-3 grid gap-x-12 lg:grid-cols-2">
        {QUESTIONS_2027.map(question => (
          <li key={question.claim} className="border-b border-gray-200">
            <Link
              to="wager"
              suffix={questionHash(question)}
              className="flex min-h-11 items-center py-2 font-medium text-blue-700 underline"
            >
              {t(question.claim)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
