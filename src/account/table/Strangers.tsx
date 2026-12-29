import { useState } from 'react'
import { t } from '../../i18n'
import { ErrorText } from '../../ui'
import AskName from './AskName'
import { checkUsername } from './checkUsername'
import { waysToInvite } from './invite'
import type { Friend } from './people'
import { ROW } from './PeopleSheet'

/** In the sheet with all people: for somebody with whom the user has never bet */
export default function Strangers({
  typed,
  known,
  onInvite,
}: {
  typed: string
  known: Friend[]
  onInvite: (friend: Friend) => void
}) {
  const [problem, setProblem] = useState<{ typed: string; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [nameless, setNameless] = useState('')
  if (!typed) {
    return (
      <p className="text-sm text-gray-700">
        {t('For somebody new, type a name, a username or an email address.')}
      </p>
    )
  }
  const invite = async (friend: Friend) => {
    if (busy) return
    if (friend.email) return setNameless(friend.email)
    setBusy(true)
    setProblem(null)
    try {
      const text = await checkUsername(friend)
      if (text) setProblem({ typed, text })
      else onInvite(friend)
    } finally {
      setBusy(false)
    }
  }
  if (nameless === typed) {
    return (
      <AskName
        email={nameless}
        taken={known.filter(friend => friend.invite)}
        onDone={friend => {
          setNameless('')
          onInvite(friend)
        }}
      />
    )
  }
  const ways = waysToInvite(typed).filter(({ friend }) => !known.some(k => k.key === friend.key))
  return (
    <>
      <ul aria-label={t('Invite')} className="-mx-2">
        {ways.map(({ friend, text }) => (
          <li key={friend.key}>
            <button type="button" onClick={() => void invite(friend)} className={ROW}>
              <span className="font-medium wrap-anywhere text-blue-700 underline">{text}</span>
            </button>
          </li>
        ))}
      </ul>
      {problem?.typed === typed && <ErrorText>{problem.text}</ErrorText>}
    </>
  )
}
