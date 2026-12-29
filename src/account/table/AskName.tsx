import { useState } from 'react'
import { t } from '../../i18n'
import { Button, ErrorText, TextField } from '../../ui'
import { cleanName } from '../bets'
import { stranger, type Friend } from './people'

/** For somebody of whom only the address is known: all who take part see the name, and nobody the address. */
export default function AskName({
  email,
  taken,
  onDone,
}: {
  email: string
  /** Those who are chosen already */
  taken: Friend[]
  onDone: (friend: Friend) => void
}) {
  const [name, setName] = useState('')
  const [problem, setProblem] = useState('')
  const done = () => {
    const friend = { ...stranger('link', cleanName(name)), email }
    if (!friend.name) setProblem(t('Say what you call this person.'))
    else if (taken.some(({ key }) => key === friend.key)) {
      setProblem(t('You have the same person twice.'))
    } else onDone(friend)
  }
  return (
    // Not a form: it can be in one, which Enter must not send
    <div
      className="mt-3 space-y-2"
      onKeyDown={event => {
        if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) return
        event.preventDefault()
        event.stopPropagation()
        done()
      }}
    >
      <TextField
        label={t('What do you call {email}?', { email })}
        hint={t('The others see this name, and not the address.')}
        autoFocus
        autoComplete="off"
        value={name}
        onChange={setName}
      />
      <Button onClick={done}>{t('Add')}</Button>
      {problem && <ErrorText>{problem}</ErrorText>}
    </div>
  )
}
