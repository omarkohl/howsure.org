import { t } from '../../i18n'
import { Page } from '../ui'
import { LESSON_IDS, LESSONS } from './lessons'

/** All lessons. Whoever has no account can read them too. */
export default function LearnPage() {
  return (
    <Page title={t('Good thinking')}>
      <p className="mt-2 text-gray-700">
        {t(
          'How to find out how sure you should be, and why bets with friends help. Nobody is born with it, but one can learn it.'
        )}
      </p>
      <div className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
        {LESSON_IDS.map(id => {
          const { title, short, Body } = LESSONS[id]
          return (
            <details key={id} name="lesson" className="group">
              <summary className="cursor-pointer list-none rounded py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                <span className="block text-lg font-semibold text-gray-900">{t(title)}</span>
                <span className="block text-gray-700">{t(short)}</span>
              </summary>
              <div className="space-y-3 pb-5 text-gray-900">
                <Body />
              </div>
            </details>
          )
        })}
      </div>
    </Page>
  )
}
