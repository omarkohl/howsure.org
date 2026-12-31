import { useState } from 'react'
import { t } from '../i18n'
import Link from '../Link'
import { Button } from '../ui'
import Sheet from '../ui/Sheet'

/** For somebody who was sent a link and does not know the site. The page stays as it is. */
export default function WhatIsHowSure() {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <Button look="quiet" onClick={() => setIsOpen(true)}>
        {t('What is HowSure?')}
      </Button>
      <Sheet title={t('What is HowSure?')} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <div className="min-h-0 space-y-3 overflow-y-auto text-gray-900">
          <p>{t('HowSure is for predictions and friendly wagers on what nobody knows yet.')}</p>
          <p>
            {t(
              'Each person says how likely each answer is, for example 70%. When the result is known, a score shows who was closer to the truth.'
            )}
          </p>
          <p>
            {t(
              'In a wager, those who were closer get something from the others: money, or something for fun such as cookies. To say what you really believe is the best choice.'
            )}
          </p>
          <p>
            <Link to="learn">{t('Short lessons on belief and bets')}</Link>
          </p>
        </div>
      </Sheet>
    </>
  )
}
