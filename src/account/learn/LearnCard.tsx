import { useState } from 'react'
import { t } from '../../i18n'
import Link from '../../Link'
import { Button } from '../ui'
import { LESSON_IDS, LESSONS, type LessonId } from './lessons'
import { LessonSheet } from './Why'

const SETTING = 'howsure.lessons'

/** How many the user has opened or passed over, on this device */
function readSeen(): number {
  try {
    return Number(localStorage.getItem(SETTING)) || 0
  } catch {
    return 0 // Private mode
  }
}

/** One lesson after the other, until the user has seen all. Then it is gone. */
export default function LearnCard() {
  const [seen, setSeen] = useState(readSeen)
  const [open, setOpen] = useState<LessonId | null>(null)
  const id = LESSON_IDS[seen]
  const goOn = () => {
    setSeen(seen + 1)
    try {
      localStorage.setItem(SETTING, String(seen + 1))
    } catch {
      // Private mode: it comes again
    }
  }
  const sheet = <LessonSheet id={open} onChange={setOpen} />
  if (!id) return sheet
  return (
    <aside aria-label={t('Good thinking')} className="mt-10 rounded-2xl bg-blue-50 px-4 pt-3 pb-1">
      <p className="text-sm text-gray-700">{t('Good thinking, in 30 seconds')}</p>
      <p className="text-lg font-semibold text-gray-900">{t(LESSONS[id].title)}</p>
      <p className="text-gray-900">{t(LESSONS[id].short)}</p>
      <div className="flex flex-wrap items-center gap-x-6">
        <Button
          look="quiet"
          onClick={() => {
            setOpen(id)
            goOn()
          }}
        >
          {t('Read it')}
        </Button>
        <Button look="quiet" onClick={goOn}>
          {t('Not now')}
        </Button>
        <Link to="learn">{t('All of them')}</Link>
      </div>
      {sheet}
    </aside>
  )
}
