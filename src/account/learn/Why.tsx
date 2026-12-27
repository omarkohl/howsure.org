import { useState } from 'react'
import { t, type Text } from '../../i18n'
import Sheet from '../table/Sheet'
import { Button } from '../ui'
import { LESSON_IDS, LESSONS, type LessonId } from './lessons'

/** One lesson over the page, which stays as it is */
export function LessonSheet({
  id,
  onChange,
}: {
  /** Null: closed */
  id: LessonId | null
  onChange: (id: LessonId | null) => void
}) {
  if (!id) return null
  const { title, Body } = LESSONS[id]
  const next = LESSON_IDS[(LESSON_IDS.indexOf(id) + 1) % LESSON_IDS.length]
  return (
    <Sheet title={t(title)} isOpen onClose={() => onChange(null)}>
      <div key={id} className="min-h-0 space-y-3 overflow-y-auto text-gray-900">
        <Body />
      </div>
      <div>
        <Button look="quiet" onClick={() => onChange(next)}>
          {t('Next: {title}', { title: t(LESSONS[next].title) })}
        </Button>
      </div>
    </Sheet>
  )
}

/** A question beside the thing that it is about */
export default function Why({ lesson, text }: { lesson: LessonId; text: Text }) {
  const [open, setOpen] = useState<LessonId | null>(null)
  return (
    <>
      <Button look="hint" onClick={() => setOpen(lesson)}>
        {t(text)}
      </Button>
      <LessonSheet id={open} onChange={setOpen} />
    </>
  )
}
