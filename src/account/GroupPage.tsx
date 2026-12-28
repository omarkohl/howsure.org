import { useEffect, useRef, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Link from '../Link'
import { t } from '../i18n'
import { navigate, redirect } from '../navigation'
import { pathFor } from '../routes'
import { ApiError, call } from './api'
import { formatTime, fullName } from './claims'
import GroupNameField from './GroupNameField'
import {
  checkedName,
  me,
  messageOnArrival,
  whatFollows,
  type Arrival,
  type Group,
  type Member,
} from './groups'
import InviteLink from './InviteLink'
import { forgetGroup } from './keepCopy'
import LoadFailed from './LoadFailed'
import type { NewWith } from './NewPage'
import { preload } from './preload'
import Rankings from './Rankings'
import SharedClaims from './SharedClaims'
import Tabs from './Tabs'
import { CopyNote, OfflineNote, type Copy } from './notes'
import { Section } from './Section'
import { asUser } from './session'
import { account, guest } from './table/people'
import { Button, ErrorText, Form, FormButtons, Page } from '../ui'
import Face from '../ui/Face'
import Split from '../ui/Split'
import { QUESTION } from '../ui/seats'
import TableOf from '../ui/TableOf'
import { useArrival } from './useArrival'
import { useHashView } from './useHashView'
import { useIsOpen } from './useIsOpen'
import { useLoad } from './useLoad'
import { usePageTitle } from './usePageTitle'
import { useRequest } from './useRequest'
import { useWhenVisible } from './useWhenVisible'

export default function GroupPage({
  id,
  onLoaded,
}: {
  id: string
  /** The heading is the final one now */
  onLoaded: () => void
}) {
  const { data, setData, copiedAt, busy, error, code, retry, look } = useLoad('/groups/{id}', {
    path: { id },
  })
  const isGone = code === 'not_found'
  usePageTitle(data?.name ?? (isGone && 'Page not found'))
  useEffect(() => {
    if (isGone) void forgetGroup(id)
  }, [isGone, id])
  useArrival(data !== null || error !== null, onLoaded)
  useWhenVisible(look) // others join, and admins change something

  if (data) {
    const copy = { copiedAt, busy, retry }
    return <GroupView group={data} copy={copy} onChange={setData} onLook={look} />
  }
  if (isGone) {
    return (
      <Page title="Page not found">
        <p className="mt-2 text-gray-700">
          There is no such group, or you are not in it. <Link to="groups">Go to your groups</Link>.
        </p>
      </Page>
    )
  }
  if (error) {
    return (
      <LoadFailed
        title="This page could not be loaded"
        failure={{ message: error }}
        onRetry={retry}
      />
    )
  }
  return <Page title="Loading…">{null}</Page>
}

interface Changes {
  group: Group
  onChange: (group: Group) => void
  /** Loads the present state, without the user */
  onLook: () => void
}

/** Sends one change at a time. If somebody else was faster, the page shows the present state. */
function useChange({ onChange, onLook }: Changes) {
  const { busy, error, run } = useRequest()
  const change = (request: () => Promise<Group>, then: () => void) =>
    run(async () => {
      try {
        onChange(await asUser(request()))
        then()
      } catch (error) {
        if (error instanceof ApiError && ['not_found', 'not_allowed'].includes(error.code)) onLook()
        throw error
      }
    })
  return { busy, error, change }
}

function GroupView({ copy, ...changes }: Changes & { copy: Copy }) {
  const { group } = changes
  const canChange = copy.copiedAt === null
  const canManage = canChange && group.admin
  const { view, show, open, close } = useHashView(
    ['shared', 'rankings', 'members', 'rename'],
    v => v !== 'rename' || canManage
  )
  const [message, setMessage] = useState(messageOnArrival)
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Back from the form, whose buttons are gone
  const lastView = useRef(view)
  useEffect(() => {
    if (view !== 'rename' && lastView.current === 'rename') headingRef.current?.focus()
    lastView.current = view
  }, [view])

  if (view === 'rename') {
    return (
      <Rename
        {...changes}
        onDone={() => {
          setMessage('The group has a new name.')
          close()
        }}
        onCancel={close}
      />
    )
  }
  return (
    <Split
      table={<TableOfGroup group={group} />}
      foot={
        <Button look="primary" wide onClick={() => betIn(group)}>
          {t('New wager')}
        </Button>
      }
    >
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-semibold wrap-anywhere text-gray-900 focus:outline-none lg:text-3xl"
      >
        {group.name}
      </h1>
      <div role="status" className="text-sm text-gray-900">
        {message && <p className="mt-2">{message}</p>}
      </div>
      <CopyNote {...copy}>You cannot change the group without it.</CopyNote>
      <Tabs
        label="Parts of the group"
        selected={view}
        onSelect={next => {
          setMessage('')
          show(next)
        }}
        tabs={[
          { id: 'shared', name: 'Shared', content: <SharedClaims group={group} /> },
          { id: 'rankings', name: 'Rankings', content: <Rankings group={group.id} /> },
          {
            id: 'members',
            name: 'Members',
            content: (
              <>
                {canManage && <Invite {...changes} />}
                <Members {...changes} canManage={canManage} />
                {canManage && (
                  <Button
                    onClick={() => {
                      setMessage('')
                      open('rename')
                    }}
                  >
                    Rename the group
                  </Button>
                )}
                {canChange && !group.admin && (
                  <p className="text-sm text-gray-700">
                    Only an admin can invite people, with a link to this group.
                  </p>
                )}
                {canChange && <Leave {...changes} />}
              </>
            ),
          },
        ]}
      />
    </Split>
  )
}

/** The form for a new bet, at the table of the group */
function betIn({ id }: Group) {
  const state: NewWith = { with: [], isYouIn: true, table: id }
  navigate(pathFor('new', import.meta.env.BASE_URL), state)
}

const personOf = (member: Member) =>
  member.username ? account(member.username, member.name) : guest(fullName(member))

function TableOfGroup({ group }: { group: Group }) {
  return (
    <TableOf
      label={t('At the table')}
      seats={group.members.map(member => ({
        ...{ id: String(member.id), name: member.name ?? fullName(member), isYou: member.you },
        person: personOf(member),
      }))}
    >
      <p aria-hidden="true" className={QUESTION}>
        {group.name}
      </p>
    </TableOf>
  )
}

function Rename({
  onDone,
  onCancel,
  ...changes
}: Changes & { onDone: () => void; onCancel: () => void }) {
  const { id, name: present } = changes.group
  const [name, setName] = useState(present)
  const { busy, error, change } = useChange(changes)
  const isOpen = useIsOpen()
  const save = () =>
    change(
      async () =>
        call('patch', '/groups/{id}', { path: { id }, body: { name: checkedName(name) } }),
      () => {
        if (isOpen()) onDone()
      }
    )
  return (
    <Page title="Rename the group">
      <OfflineNote checksFirst>You cannot change the name without it.</OfflineNote>
      <Form onSubmit={() => void save()}>
        <GroupNameField value={name} onChange={setName} />
        {error && <ErrorText>{error}</ErrorText>}
        <FormButtons>
          <Button submit look="primary">
            {busy ? 'Saving…' : 'Save'}
          </Button>
          <Button look="quiet" onClick={onCancel}>
            Cancel
          </Button>
        </FormButtons>
      </Form>
    </Page>
  )
}

const works = (link: Group['link']) => link !== null && link.expiresAt * 1000 > Date.now()

/** The link of the group, for admins */
function Invite(changes: Changes) {
  const { group } = changes
  const [isAsked, setIsAsked] = useState(false)
  const [message, setMessage] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { busy, error, change } = useChange(changes)
  const renew = () => {
    setMessage('')
    void change(
      () => call('post', '/groups/{id}/link', { path: { id: group.id } }),
      () => {
        setMessage('There is a new link. Send it to the people whom you want in the group.')
        headingRef.current?.focus() // another button is there
      }
    )
  }
  return (
    <Section title="Invite people" headingRef={headingRef}>
      <p role="status" className="text-sm text-gray-900">
        {works(group.link) && message}
      </p>
      {works(group.link) ? (
        <>
          <p className="text-sm text-gray-700">
            The link works for several people until {formatTime(group.link!.expiresAt)}. Whoever has
            it can join.
          </p>
          <InviteLink
            key={group.link!.token}
            to="groupJoin"
            label={group.name}
            token={group.link!.token}
          />
          <Button look="quiet" onClick={() => setIsAsked(true)}>
            {busy ? 'Replacing…' : 'Replace the link'}
          </Button>
        </>
      ) : (
        <>
          <p className="text-sm text-gray-700">
            Everybody with the link can join, for 7 days. There is none at the moment.
          </p>
          <Button onClick={renew}>{busy ? 'Saving…' : 'Make a link'}</Button>
        </>
      )}
      {error && <ErrorText>{error}</ErrorText>}
      <ConfirmDialog
        isOpen={isAsked}
        onClose={() => setIsAsked(false)}
        onConfirm={renew}
        title="Replace the link?"
        message="You get a new one for 7 days. The present link does not work any more."
        confirmLabel="Replace"
        isHarmless
      />
    </Section>
  )
}

interface Asked {
  member: Member
  action: 'appoint' | 'remove'
}

function Members({ canManage, ...changes }: Changes & { canManage: boolean }) {
  const { group } = changes
  const [asked, setAsked] = useState<Asked | null>(null)
  const [message, setMessage] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { busy, error, change } = useChange(changes)
  const ask = (next: Asked) => {
    changes.onLook() // another admin may have made a link, which ends with somebody
    setAsked(next)
  }
  const decide = ({ member, action }: Asked) => {
    setMessage('')
    const input = { path: { id: group.id, member: member.id } }
    const path = '/groups/{id}/members/{member}'
    void change(
      () =>
        action === 'appoint'
          ? call('patch', path, { ...input, body: { admin: true } })
          : (call('delete', path, input) as Promise<Group>), // of somebody else
      () => {
        setMessage(
          action === 'appoint'
            ? `${fullName(member)} is an admin now.`
            : `${fullName(member)} is not in the group any more.`
        )
        headingRef.current?.focus() // the button is gone
      }
    )
  }
  return (
    <Section title="Members" headingRef={headingRef}>
      <p role="status" className="text-sm wrap-anywhere text-gray-900">
        {busy ? 'Saving…' : message}
      </p>
      {error && <ErrorText>{error}</ErrorText>}
      <ul aria-label="Members" className="space-y-1">
        {group.members.map(member => (
          <li key={member.id} className="flex items-center gap-3 py-1.5 text-gray-900">
            <Face person={member.you ? null : personOf(member)} className="size-10 text-sm" />
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3">
              <span className="min-w-0 wrap-anywhere">{fullName(member)}</span>
              {member.you && <Tag>You</Tag>}
              {member.admin && <Tag>Admin</Tag>}
            </span>
            {canManage && !member.you && (
              <span className="flex flex-wrap gap-x-6">
                {!member.admin && (
                  <Button
                    look="quiet"
                    name={`Make ${fullName(member)} an admin`}
                    isBlocked={busy}
                    onClick={() => ask({ member, action: 'appoint' })}
                  >
                    Make admin
                  </Button>
                )}
                <Button
                  look="quiet"
                  name={`Remove ${fullName(member)}`}
                  isBlocked={busy}
                  onClick={() => ask({ member, action: 'remove' })}
                >
                  Remove
                </Button>
              </span>
            )}
          </li>
        ))}
      </ul>
      {asked && (
        <ConfirmDialog
          isOpen
          onClose={() => setAsked(null)}
          onConfirm={() => decide(asked)}
          isHarmless={asked.action === 'appoint'}
          {...questionFor(asked, group)}
        />
      )}
    </Section>
  )
}

function questionFor({ member, action }: Asked, group: Group) {
  const name = fullName(member)
  if (action === 'appoint') {
    return {
      title: `Make ${name} an admin?`,
      message:
        'Admins rename the group, invite and remove people, also you, and make others admin. You cannot take this back, only remove the person.',
      confirmLabel: 'Make admin',
    }
  }
  return {
    title: `Remove ${name}?`,
    message: `They do not see the group any more, and find out when they look for it. The group does not see any more what they have shared.${works(group.link) ? ' The link ends too, or they could come back with it. For others, make a new one.' : ''}`,
    confirmLabel: 'Remove',
  }
}

const Tag = ({ children }: { children: string }) => (
  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{children}</span>
)

function Leave({ group, onLook }: Changes) {
  const [isAsked, setIsAsked] = useState(false)
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const { message, isEnd } = whatFollows(group)
  const leave = () =>
    run(async () => {
      const path = { id: group.id, member: me(group).id }
      await asUser(call('delete', '/groups/{id}/members/{member}', { path })).catch(error => {
        // Perhaps an earlier try whose answer was lost
        if (!(error instanceof ApiError && error.code === 'not_found')) throw error
      })
      await forgetGroup(group.id) // before the page of the list keeps a new one
      void preload()
      if (isOpen()) {
        const arrived = isEnd ? 'deleted' : 'left'
        redirect(pathFor('groups', import.meta.env.BASE_URL), { arrived } satisfies Arrival)
      }
    })
  return (
    <div className="mt-8 space-y-3">
      <Button
        onClick={() => {
          onLook() // others may have come or gone: what follows depends on them
          setIsAsked(true)
        }}
      >
        {busy ? 'Leaving…' : 'Leave the group'}
      </Button>
      {error && <ErrorText>{error}</ErrorText>}
      <ConfirmDialog
        isOpen={isAsked}
        onClose={() => setIsAsked(false)}
        onConfirm={() => void leave()}
        title={`Leave ${group.name}?`}
        message={message}
        confirmLabel={isEnd ? 'Leave and delete' : 'Leave'}
      />
    </div>
  )
}
