import { QuestionMarkCircleIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { t, type Text } from '../i18n'
import { IconButton } from '../ui'
import Sheet from '../ui/Sheet'

const PARTS: [string, Text][] = [
  ['is:open  is:due  is:finished  is:left', 'The state'],
  ['is:wager  is:prediction', 'The kind'],
  ['is:mine  is:others', 'With you, or only between others'],
  ['is:public  is:in-group', 'With a public link, or seen by a group'],
  ['with:bob  with:"Bob Ross"', 'Who takes part. Several are possible.'],
  ['of:bob', 'Wagers with a number of somebody. The statistics are about them then.'],
  ['group:"Quiz night"', 'A group that can see it'],
  ['after:2026-09  before:2026-10', 'The day of the result, or on which it is expected'],
  ['sort:day  sort:-score', 'The order. With - the other way round.'],
  ['show:bob  sort:score:bob', 'Columns of somebody else, to compare. Several are possible.'],
  ['columns:score,payout', 'Only these columns for each person'],
]

/** The search does the same as the filters, only faster for whoever knows it. */
export default function SearchHelp() {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <IconButton name={t('What can I search for?')} onClick={() => setIsOpen(true)}>
        <QuestionMarkCircleIcon aria-hidden="true" className="size-6" />
      </IconButton>
      <Sheet title={t('What can I search for?')} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <div className="space-y-4 overflow-y-auto text-gray-700">
          <p>
            {t(
              'Type any words of the claim, the outcomes or the names. The filters write these parts for you, and you can type them too:'
            )}
          </p>
          <dl className="space-y-3">
            {PARTS.map(([part, what]) => (
              <div key={part}>
                <dt className="font-mono text-sm wrap-anywhere whitespace-pre-wrap text-gray-900">
                  {part}
                </dt>
                <dd className="text-sm">{t(what)}</dd>
              </div>
            ))}
          </dl>
          <p>
            {t('The address of the page has the search in it, so you can keep it as a bookmark.')}
          </p>
        </div>
      </Sheet>
    </>
  )
}
