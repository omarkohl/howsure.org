import { t } from '../../i18n'
import Link from '../../Link'
import { Outside } from '../../SiteMenu'
import { Page } from '../../ui'
import { TOPIC_IDS, TOPICS } from './topics'

/** How the app works. Whoever has no account can read it too. */
export default function HelpPage() {
  const repo = __REPO_URL__.trim()
  return (
    <Page title={t('Help')}>
      <ol className="mt-4 max-w-2xl list-decimal space-y-2 pl-5 text-gray-900 marker:font-semibold">
        <li>{t('Choose who takes part, and write down what you do not agree on.')}</li>
        <li>{t('Everybody says how likely it is, without seeing the numbers of the others.')}</li>
        <li>{t('When you know what happened, resolve it. The app says who pays whom.')}</li>
      </ol>
      <div className="mt-6 max-w-2xl">
        {TOPIC_IDS.map(id => {
          const { title, Body } = TOPICS[id]
          return (
            <details key={id} className="border-b border-gray-200 py-1">
              <summary className="min-h-11 cursor-pointer content-center rounded-lg px-2 py-2 text-lg font-semibold text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset">
                {t(title)}
              </summary>
              <div className="space-y-3 px-2 pb-5 text-gray-900">
                <Body />
              </div>
            </details>
          )
        })}
      </div>
      <ul className="mt-8 space-y-2">
        <li>
          <Link to="learn">{t('Why all this?')}</Link>
        </li>
        <li>
          <Link to="privacy">{t('Accounts and privacy')}</Link>
        </li>
        {repo && (
          <li>
            <Outside href={repo}>{t('Source code on GitHub')}</Outside>
          </li>
        )}
      </ul>
    </Page>
  )
}
