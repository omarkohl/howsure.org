import { useRef, useState } from 'react'
import { t } from '../i18n'
import { Button, ErrorText, Form } from '../ui'
import Face from '../ui/Face'
import { call } from './api'
import { formatTime, fullName } from './claims'
import { useChange, type Changes } from './groupChange'
import type { Group } from './groups'
import { invalid } from './invalid'
import PeopleField from './PeopleField'
import { Section } from './Section'
import { account, type Friend } from './table/people'
import { useKnown } from './table/useKnown'

type Invited = Group['invited'][number]

const isOpen = ({ open, expiresAt }: Invited) => open && expiresAt * 1000 > Date.now()

/** For admins: asks people whom they know, who see it on their start page. Everybody else needs the link. */
export default function InviteKnown(changes: Changes) {
  const { group } = changes
  const { known } = useKnown()
  const [person, setPerson] = useState<Friend | null>(null)
  const [message, setMessage] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { busy, error, change } = useChange(changes)
  const taken = [...group.members, ...group.invited.filter(isOpen)].map(p => p.username)
  const free = known.filter(f => f.username && !taken.includes(f.username))
  if (free.length + group.invited.length === 0 && !message && !person) return null

  const invite = () => {
    setMessage('')
    void change(
      async () => {
        if (!person) throw invalid(t('Say whom you invite.'))
        const body = { username: person.username! }
        return call('post', '/groups/{id}/invitations', { path: { id: group.id }, body })
      },
      () => {
        setMessage(t('{name} sees the invitation in the app.', { name: person!.name }))
        setPerson(null)
        headingRef.current?.focus()
      }
    )
  }
  const withdraw = (invited: Invited) => {
    setMessage('')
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
      {(free.length > 0 || person) && (
        <Form onSubmit={invite}>
          <PeopleField
            label={t('Whom do you want in the group?')}
            placeholder={t('Name or username')}
            known={free}
            chosen={person ? [person] : []}
            isFull={person !== null}
            onlyKnown
            onChange={people => setPerson(people[0] ?? null)}
          />
          <p className="text-sm text-gray-700">
            {t('These are the people from your wagers and groups. Send others the link.')}
          </p>
          <Button submit>{busy ? t('Saving…') : t('Invite')}</Button>
        </Form>
      )}
      {error && <ErrorText>{error}</ErrorText>}
      {group.invited.length > 0 && (
        <ul aria-label={t('Invited')} className="space-y-1">
          {group.invited.map(invited => (
            <li key={invited.id} className="flex items-center gap-3 py-1.5 text-gray-900">
              <Face
                person={account(invited.username ?? '', invited.name)}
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
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}
