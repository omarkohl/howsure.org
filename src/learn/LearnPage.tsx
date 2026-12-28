import { t } from '../i18n'
import { Page } from '../ui'
import { FOR_THE_CURIOUS, LESSON_IDS, LESSONS, type LessonId } from './lessons'

const FIRST = LESSON_IDS.filter(id => !FOR_THE_CURIOUS.includes(id))

/** All lessons. Whoever has no account can read them too. */
export default function LearnPage() {
  return (
    <Page title={t('Why all this?')} wide>
      <p className="mt-2 max-w-2xl text-gray-700">
        {t(
          'We are often more sure than we should be. Wagers with friends show that in a friendly way, and with practice one gets better. Here is how.'
        )}
      </p>
      <Lessons ids={FIRST} />
      <h2 className="mt-10 text-lg font-semibold text-gray-900">{t('For the curious')}</h2>
      <Lessons ids={FOR_THE_CURIOUS} />
    </Page>
  )
}

const Lessons = ({ ids }: { ids: readonly LessonId[] }) => (
  <div className="mt-4 grid items-start gap-x-12 lg:grid-cols-2">
    {ids.map(id => {
      const { title, short, Body } = LESSONS[id]
      return (
        <details key={id} name="lesson" className="border-b border-gray-200 py-1">
          <summary className="cursor-pointer list-none rounded-lg px-2 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset">
            <span className="block text-lg font-semibold text-gray-900">{t(title)}</span>
            <span className="block text-gray-700">{t(short)}</span>
          </summary>
          <div className="space-y-3 px-2 pb-5 text-gray-900">
            <Body />
          </div>
        </details>
      )
    })}
  </div>
)
