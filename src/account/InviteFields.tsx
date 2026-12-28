import { t } from '../i18n'
import { TextField } from '../ui'
import Pills from '../ui/Pills'
import EarlierPeople from './EarlierPeople'
import type { InviteDraft } from './InviteForm'

/**
 * Whom to invite, and how. The kinds are not mixed in one field: a first name could be the username of a
 * stranger.
 */
export default function InviteFields({
  value: { kind, text, isTyped },
  taken,
  mayType,
  onChange,
}: {
  value: InviteDraft
  /** Those that are in the form already */
  taken: string[]
  /** Whether the user can speak for guests */
  mayType: boolean
  onChange: (change: Partial<InviteDraft>) => void
}) {
  const field = {
    username: {
      label: t('Username'),
      hint: t('For whoever has an account. The others in the wager see it.'),
    },
    email: {
      label: t('Email address'),
      hint: t('It is not stored, and the others do not see it.'),
    },
    guest: { label: t('Name'), hint: t('What you call them. The others in the wager see it.') },
  }[kind]
  return (
    <>
      <Pills
        label={t('How to invite')}
        options={[
          { value: 'username', name: t('Username') },
          { value: 'email', name: t('Email address') },
          { value: 'guest', name: t('Guest') },
        ]}
        value={kind}
        onChange={kind => onChange({ kind })}
      />
      <TextField
        {...field}
        type={kind === 'email' ? 'email' : 'text'}
        autoFocus
        autoComplete="off"
        autoCapitalize={kind === 'guest' ? undefined : 'none'}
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
      {kind === 'guest' && (
        <div className="space-y-2">
          {mayType && (
            <Pills
              label={t('Who enters their numbers?')}
              options={[
                { value: 'user', name: t('I type them in') },
                { value: 'guest', name: t('They do, with a link') },
              ]}
              value={isTyped ? 'user' : 'guest'}
              onChange={by => onChange({ isTyped: by === 'user' })}
            />
          )}
          <p className="text-sm text-gray-700">
            {isTyped && mayType
              ? t(
                  'They need no account. If they get one later, even after months, a link gives them this wager.'
                )
              : t(
                  'You get a link for them. They create an account with it, and answer themselves.'
                )}
          </p>
        </div>
      )}
    </>
  )
}
