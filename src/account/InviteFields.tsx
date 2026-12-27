import type { NewInvitation } from './bets'
import EarlierPeople from './EarlierPeople'
import Pills from '../ui/Pills'
import { TextField } from '../ui'

const KINDS: { value: NewInvitation['kind']; name: string }[] = [
  { value: 'username', name: 'Username' },
  { value: 'email', name: 'Email address' },
  { value: 'link', name: 'Only a link' },
]

const HINTS: Record<NewInvitation['kind'], string> = {
  username: 'Whoever has an account can tell you theirs. The others in the wager see it.',
  email: 'It is not stored, and the others do not see it.',
  link: 'What you call them. The others in the wager see it.',
}

/**
 * Whom to invite, and how. The kinds are not mixed in one field: a first name could be the username of a
 * stranger.
 */
export default function InviteFields({
  value: { kind, text },
  taken = [],
  autoFocus = true,
  onChange,
}: {
  value: NewInvitation
  /** Those that are in the form already */
  taken?: string[]
  autoFocus?: boolean
  onChange: (change: Partial<NewInvitation>) => void
}) {
  const isAddress = kind === 'email'
  return (
    <>
      <Pills
        label="How to invite"
        options={KINDS}
        value={kind}
        onChange={kind => onChange({ kind })}
      />
      <TextField
        label={kind === 'link' ? 'Name' : isAddress ? 'Email address' : 'Username'}
        hint={HINTS[kind]}
        type={isAddress ? 'email' : 'text'}
        autoFocus={autoFocus}
        autoComplete="off"
        autoCapitalize={kind === 'link' ? undefined : 'none'}
        spellCheck={false}
        enterKeyHint="next"
        value={text}
        onChange={text => onChange({ text })}
      />
      {kind === 'username' && (
        <EarlierPeople
          typed={text}
          taken={taken}
          onPick={username => onChange({ text: username })}
        />
      )}
    </>
  )
}
