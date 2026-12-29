import { useRef, useState } from 'react'
import { t } from '../i18n'
import { Button, ErrorText, Form, TextField } from '../ui'
import Face from '../ui/Face'
import { ApiError, call } from './api'
import { cleanName } from './bets'
import { formatTime, fullName } from './claims'
import { useChange, type Changes } from './groupChange'
import type { Group } from './groups'
import InviteLink from './InviteLink'
import { invalid } from './invalid'
import { mailLink } from './linkMails'
import PeopleField from './PeopleField'
import { Section } from './Section'
import { account, guest, type Friend } from './table/people'
import { useKnown } from './table/useKnown'

type Invited = Group['invited'][number]

const isOpen = ({ open, expiresAt }: Invited) => open && expiresAt * 1000 > Date.now()

/** For admins: asks one person. Whoever has an account sees it on the start page, and the others get a link. */
export default function InvitePeople(changes: Changes) {
  const { group } = changes
  const { known } = useKnown()
  const [person, setPerson] = useState<Friend | null>(null)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [problem, setProblem] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { busy, error, change } = useChange(changes)
  const taken = [...group.members, ...group.invited.filter(isOpen)].map(p => p.username)
  const free = known.filter(f => f.username && !taken.includes(f.username))

  const invite = () => {
    setMessage('')
    setProblem('')
    let told = ''
    let failed = ''
    void change(
      async () => {
        if (!person) throw invalid(t('Say whom you invite.'))
        const called = person.invite === 'email' ? name : person.name
        if (!called.trim()) throw invalid(t('Say what you call this person.'))
        const body = person.username ? { username: person.username } : { name: called }
        const after = await call('post', '/groups/{id}/invitations', {
          path: { id: group.id },
          body,
        })
        if (person.username) {
          told = t('{name} sees the invitation in the app.', { name: person.name })
          return after
        }
        const token = after.invited.reduce((a, b) => (b.id > a.id ? b : a)).token!
        told = t('The link for {name} is below. Send it to them.', { name: cleanName(called) })
        if (person.invite === 'email') {
          // The invitation is there already, so a mail that fails is only something to tell
          try {
            await mailLink(token, person.name)
            told = t('It is on its way to {email}.', { email: person.name })
          } catch (error) {
            if (!(error instanceof ApiError)) throw error
            failed = error.message
          }
        }
        return after
      },
      () => {
        setMessage(told)
        setProblem(failed)
        setPerson(null)
        setName('')
        headingRef.current?.focus()
      }
    )
  }
  const withdraw = (invited: Invited) => {
    setMessage('')
    setProblem('')
    const path = { id: group.id, invitation: invited.id }
    void change(
      () => call('delete', '/groups/{id}/invitations/{invitation}', { path }),
      () => {
        setMessage(t('{name} is not invited any more.', { name: fullName(invited) }))
        headingRef.current?.focus() // the button is gone
      }
    )
  }
  return (
    <Section title={t('Invite friends')} headingRef={headingRef}>
      <p role="status" className="text-sm wrap-anywhere text-gray-900">
        {message}
      </p>
      {problem && <ErrorText>{problem}</ErrorText>}
      <Form onSubmit={invite}>
        <PeopleField
          label={t('Whom do you want in the group?')}
          placeholder={t('Name, username or email address')}
          known={free}
          chosen={person ? [person] : []}
          isFull={person !== null}
          mayAddGuests={false}
          onChange={people => setPerson(people[0] ?? null)}
        />
        {person?.invite === 'email' && (
          <TextField
            label={t('What do you call this person?')}
            hint={t('The admins of the group see this name, and not the address.')}
            autoComplete="off"
            value={name}
            onChange={setName}
          />
        )}
        <p className="text-sm text-gray-700">
          {t(
            'With a username, they see the invitation in the app. For everybody else there is a link: it is for one person and works once.'
          )}
        </p>
        <Button submit>{busy ? t('Saving…') : t('Invite')}</Button>
      </Form>
      {error && <ErrorText>{error}</ErrorText>}
      {group.invited.length > 0 && (
        <ul aria-label={t('Invited')} className="space-y-1">
          {group.invited.map(invited => (
            <li key={invited.id} className="py-1.5 text-gray-900">
              <div className="flex items-center gap-3">
                <Face
                  person={
                    invited.username
                      ? account(invited.username, invited.name)
                      : guest(invited.name ?? '')
                  }
                  isGuest={!invited.username}
                  className="size-10 text-sm"
                />
                <span className="min-w-0 flex-1">
                  <span className="block wrap-anywhere">{fullName(invited)}</span>
                  <span className="block text-sm text-gray-700">
                    {isOpen(invited)
                      ? t('Invited until {time}', { time: formatTime(invited.expiresAt) })
                      : t('Has not joined')}
                  </span>
                </span>
                <Button
                  look="quiet"
                  name={
                    isOpen(invited)
                      ? t('Withdraw the invitation of {label}', { label: fullName(invited) })
                      : t('Remove {name}', { name: fullName(invited) })
                  }
                  isBlocked={busy}
                  onClick={() => withdraw(invited)}
                >
                  {isOpen(invited) ? t('Withdraw') : t('Remove')}
                </Button>
              </div>
              {invited.token && isOpen(invited) && (
                <div className="mt-2 space-y-1 pl-13">
                  <InviteLink to="groupJoin" label={fullName(invited)} token={invited.token} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}
