import type { APIResponse } from '@playwright/test'
import { adminAddress } from './helpers/addresses'
import { readMail } from './helpers/mail'
import { operations, pathOf, problemsWith } from './helpers/openapi'
import { expect, test } from './helpers/test'

/** A small JPEG, all orange */
const ORANGE =
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAIAAgDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAABQb/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCuAkTb/9k='

/** What a browser gives out for push messages, with the keys of the example of RFC 8291. Nothing is sent there. */
const DEVICE = {
  endpoint: 'https://push.example/contract',
  p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',
  auth: 'BTBZMqHH6r4Tts7J_aSIgg',
}

test('the server answers every request as in openapi.yaml', async ({
  playwright,
  baseURL,
  address,
}, testInfo) => {
  const newBrowser = () =>
    playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: { 'X-Forwarded-For': '10.255.0.1' },
    })
  const request = await newBrowser()
  const others = await newBrowser()
  const succeeded = new Set<string>()
  const failed = new Set<string>()
  const send = async (
    method: string,
    path: string,
    data?: object,
    browser = request
  ): Promise<APIResponse> => {
    const response = await browser.fetch(`/api${path}`, { method, data, maxRedirects: 0 })
    const status = response.status()
    expect(problemsWith(method, response.url(), status, await response.text())).toBeNull()
    ;(status < 400 ? succeeded : failed).add(`${method} ${pathOf(response.url())}`)
    return response
  }

  // Without a session, or with a wrong body
  await send('GET', '/me')
  await send('PATCH', '/me', { username: 'x' })
  await send('POST', '/login', { email: 'nothing' })
  await send('POST', '/login/confirm', { token: 'unknown' })
  await send('POST', '/login/lookup', { token: 'unknown' })
  await send('POST', '/logout', { all: true })
  await send('GET', '/claims?kind=predictions')
  await send('POST', '/claims', {})
  await send('GET', '/tasks')
  await send('POST', '/reminders/off', { token: 'unknown' })
  await send('POST', '/invitations/off', { token: 'unknown' })
  await send('POST', '/results/off', { token: 'unknown' })
  await send('POST', '/unsubscribe/results/unknown')
  await send('GET', '/unsubscribe/others/unknown')
  await send('GET', '/notifications')
  await send('POST', '/notifications/read', { ids: [1] })
  await send('GET', '/notifications/read')
  await send('POST', '/push/state', { endpoint: null })
  await send('PUT', '/push/subscription', DEVICE)
  await send('DELETE', '/push/subscription', { endpoint: DEVICE.endpoint })
  await send('GET', '/payments')
  await send('GET', '/people')
  await send('GET', '/blocks')
  await send('GET', '/pictures')
  await send('GET', '/pictures/unknown')
  await send('PUT', '/me/picture', { jpeg: '' })
  await send('DELETE', '/me/picture')
  await send('GET', '/groups')
  await send('GET', '/shared')
  await send('PUT', '/blocks/nobody')
  await send('DELETE', '/blocks/nobody')
  await send('GET', '/me/export')
  await send('POST', '/me/email', { email: address })
  await send('POST', '/me/email/new', { email: address, confirmation: 'UNKNOWN', code: '123456' })
  await send('POST', '/me/email/confirm', { confirmation: 'UNKNOWN', code: '123456' })
  await send('POST', '/me/deletion')

  await send('GET', '/admin/statistics')
  await send('POST', '/admin/address', { username: 'nobody', email: address })
  const nothing = { confirmation: 'UNKNOWN', code: '123456' }
  await send('POST', '/admin/address/confirm', { username: 'nobody', email: address, ...nothing })
  await send('POST', '/admin/group-admins', { group: 'UNKNOWN', username: 'nobody' })

  await send('GET', '/health')
  await send('GET', '/contact')
  await send('POST', '/login', { email: address })
  const { link } = await readMail(address)
  await send('POST', '/login/lookup', { token: link.split('#')[1] })
  await send('POST', '/login/confirm', { token: link.split('#')[1] })
  await send('GET', '/me')
  await send('POST', '/claims', {}) // no username yet
  await send('GET', '/me/stats')
  await send('GET', '/me/offline')
  await send('PATCH', '/me', { username: `api${Date.now() % 1e9}` })

  await send('POST', '/claims', {}) // not valid
  await send('GET', '/claims/UNKNOWN')
  await send('PATCH', '/claims/UNKNOWN', {})
  await send('DELETE', '/claims/UNKNOWN')
  await send('POST', '/claims/UNKNOWN/entries', { probabilities: [] })
  await send('DELETE', '/claims/UNKNOWN/entries/1')
  await send('POST', '/claims/UNKNOWN/rounds', {})
  const today = new Date().toISOString().slice(0, 10)
  await send('PUT', '/claims/UNKNOWN/result', { outcome: null, knownOn: today })
  await send('DELETE', '/claims/UNKNOWN/result')

  const draft = { text: 'It rains', outcomes: ['Yes', 'No'], probabilities: [7000, 3000] }
  const claim = await (await send('POST', '/claims', draft)).json()
  const path = `/claims/${claim.id}`
  await send('DELETE', `${path}/entries/${claim.entries[0].id}`) // the only one
  await send('POST', `${path}/entries`, { probabilities: [6000, 4000], note: 'Sun' })
  await send('PATCH', path, { outcomes: [{ label: 'A' }, { label: 'B' }] }) // fixed
  await send('GET', path)
  await send('GET', '/claims?kind=predictions')
  await send('PATCH', path, { text: 'It snows', expectedOn: today })
  await send('GET', '/tasks')
  await send('DELETE', `${path}/entries/${claim.entries[0].id}`)
  await send('PUT', `${path}/result`, { outcome: null, knownOn: today })
  await send('PUT', `${path}/result`, { outcome: claim.outcomes[0].id, knownOn: today })
  await send('GET', path)
  await send('GET', '/claims?kind=predictions')
  await send('GET', '/me/stats')
  await send('DELETE', `${path}/result`)

  const bet = { probabilities: [6000, 4000], maxBet: 500 }
  const guest = { ...bet, name: 'Baani', probabilities: [1000, 9000] }
  await send('POST', `${path}/rounds`, {
    stakes: 'eur',
    own: bet,
    guests: [{ ...guest, name: '' }],
  })
  await send('POST', `${path}/rounds`, { stakes: 'eur', own: bet, guests: [guest] })
  await send('GET', path)
  await send('GET', '/me/offline')
  await send('PUT', `${path}/result`, { outcome: claim.outcomes[1].id, knownOn: today })
  await send('GET', '/claims?kind=wagers')
  await send('DELETE', path)

  // Another person joins, looks at the claim, and leaves again
  const friend = `friend.${address}`
  await send('POST', '/login', { email: friend }, others)
  const token = (await readMail(friend)).link.split('#')[1]
  await send('POST', '/login/confirm', { token }, others)
  const username = `friend${Date.now() % 1e9}`
  await send('PATCH', '/me', { username, displayName: 'A friend' }, others)
  const shared = await (await send('POST', '/claims', draft)).json()
  const wager = `/claims/${shared.id}`
  const chau = { kind: 'link', text: 'Chau' }
  for (const [method, wrong] of [
    ['POST', '/rounds/1/start'],
    ['PUT', '/rounds/1/answer'],
    ['DELETE', '/rounds/1/answer'],
    ['DELETE', '/rounds/1'],
    ['POST', '/invitations'],
    ['POST', '/invitations/1'],
    ['DELETE', '/invitations/1'],
    ['POST', '/proposals'],
    ['PUT', '/proposals/1/vote'],
    ['DELETE', '/proposals/1'],
  ]) {
    await send(method, wager + wrong, method === 'DELETE' ? undefined : { own: bet, ...chau })
  }
  for (const wrong of ['lookup', 'join', 'decline']) {
    await send('POST', `/invitations/${wrong}`, { token: 'unknown' })
  }
  await send('POST', `${wager}/rounds`, {
    ...{ stakes: 'eur', own: bet, guests: [guest] },
    invitations: [{ kind: 'username', text: username }, chau],
  })
  await send('GET', '/tasks', undefined, others)
  await send('GET', '/me/export', undefined, others)
  const invitation = await readMail(friend, 2)
  expect(invitation.subject).toMatch(/^api\d+ invites you to a wager$/)
  const off = /\/invitations#(\S+)/.exec(invitation.text)![1]
  await send('POST', '/invitations/off', { token: off })
  await send('POST', `${wager}/invitations`, {
    kind: 'email',
    text: 'nobody@example.org',
    name: 'Nobody',
  })
  const { waiting } = await (await send('GET', wager)).json()
  const [toFriend, toChau, toNobody] = waiting.invitations
  const renewed = await (await send('POST', `${wager}/invitations/${toChau.id}`, {})).json()
  const removal = `version=${renewed.version}&then=waits`
  await send('DELETE', `${wager}/invitations/${toNobody.id}?${removal}`)
  await send('POST', '/invitations/lookup', { token: toFriend.token })
  const invited = { invitation: toFriend.id }
  const { claim: offered } = await (
    await send('POST', '/invitations/lookup', invited, others)
  ).json()
  await send('POST', '/invitations/join', { ...invited, ...bet, terms: offered.terms }, others)
  const seen = await (await send('GET', wager, undefined, others)).json()
  const answer = { own: bet, version: seen.version }
  await send('PUT', `${wager}/rounds/1/answer`, answer, others)
  for (const browser of [request, others]) {
    await send('GET', wager, undefined, browser)
    await send('GET', '/claims?kind=wagers', undefined, browser)
    await send('GET', '/me/offline', undefined, browser)
    await send('GET', '/me/export', undefined, browser)
  }
  const { version } = await (await send('GET', wager, undefined, others)).json()
  await send('DELETE', `${wager}/rounds/1/answer?version=${version}`, undefined, others)
  const ready = await (await send('GET', wager)).json()
  await send('POST', `${wager}/rounds/1/start`, { version: ready.version })
  await send('GET', wager)
  await send('PUT', '/me/picture', { jpeg: ORANGE })
  const { pictures } = await (await send('GET', '/pictures')).json()
  await send('GET', `/pictures/${pictures[0].id}`)
  await send('GET', '/me/export')
  await send('DELETE', '/me/picture')
  await send('GET', '/people')
  await send('POST', '/people/lookup', { username })
  await send('POST', '/people/lookup', { username: 'nobody' })
  await send('PUT', `/blocks/${username}`)
  await send('GET', '/blocks')
  await send('GET', '/me/export')
  await send('DELETE', `/blocks/${username}`)
  const alone = `/claims/${(await (await send('POST', '/claims', draft)).json()).id}`
  await send('POST', `${alone}/rounds`, { stakes: 'eur', own: bet, guests: [guest] })
  await send('POST', '/guests/link', { name: 'Nobody' })
  const forGuest = await (await send('POST', '/guests/link', { name: guest.name })).json()
  await send('POST', '/links/mail', {
    token: forGuest.token,
    email: `guest-${username}@example.org`,
  })
  await send('POST', '/links/mail', { token: 'unknown', email: 'nobody@example.org' })
  const { text: mailToGuest } = await readMail(`guest-${username}@example.org`)
  const unsubscribe = `/unsubscribe/invitations/${mailToGuest.trim().split('/invitations#')[1]}`
  await send('GET', unsubscribe)
  await send('POST', unsubscribe)
  await send('POST', '/guests/accept', { token: forGuest.token }) // the owner
  await send('POST', '/guests/decline', { token: forGuest.token }) // the owner
  const wrong = await (await send('POST', '/guests/link', { name: guest.name })).json()
  await send('POST', '/guests/decline', { token: wrong.token }, others)
  Object.assign(forGuest, await (await send('POST', '/guests/link', { name: guest.name })).json())
  for (const path of ['lookup', 'accept', 'lookup']) {
    await send('POST', `/guests/${path}`, { token: forGuest.token }, others)
  }
  await send('POST', '/guests/lookup', { token: 'unknown' })
  const second = `/claims/${(await (await send('POST', '/claims', draft)).json()).id}`
  const round = { stakes: 'eur', own: bet, invitations: [chau, { ...chau, text: 'Devi' }] }
  const [toDecline] = (await (await send('POST', `${second}/rounds`, round)).json()).waiting
    .invitations
  await send('POST', '/invitations/decline', { token: toDecline.token })
  const [notice] = (await (await send('GET', '/tasks')).json()).notices
  await send('DELETE', `/notices/${notice.id}`)
  await send('DELETE', '/notices/none')
  const declined = await (await send('GET', second)).json()
  await send('DELETE', `${second}/rounds/1?version=${declined.version}`)

  // A second bet is refused
  const third = `/claims/${(await (await send('POST', '/claims', draft)).json()).id}`
  const started = await send('POST', `${third}/rounds`, { ...round, invitations: [chau] })
  const place = { token: (await started.json()).waiting.invitations[0].token }
  const { claim: terms } = await (await send('POST', '/invitations/lookup', place, others)).json()
  await send('POST', '/invitations/join', { ...place, ...bet, terms: terms.terms }, others)
  const now = async (browser = request) => (await send('GET', third, undefined, browser)).json()
  await send('POST', `${third}/rounds`, { ...round, invitations: [chau] })

  // Both have to agree to cancel the bet
  const cancel = async () => {
    const { version } = await now()
    await send('POST', `${third}/proposals`, { kind: 'cancel', round: 1, version })
    return (await now()).proposals[0].id
  }
  const kept = await cancel()
  for (const browser of [request, others]) {
    await send('GET', '/tasks', undefined, browser)
    await send('GET', '/me/offline', undefined, browser)
    await send('GET', '/me/export', undefined, browser)
  }
  await send('PUT', `${third}/proposals/${kept}/vote`, { agree: false }, others)
  await send('PUT', `${third}/proposals/${await cancel()}/vote`, { agree: true }, others)
  await send('POST', `${third}/proposals`, { kind: 'cancel', round: 1 })
  await send('GET', '/me/export')
  await send('GET', '/claims?kind=wagers')

  // And to change the text
  const change = async () => {
    const { version, details, outcomes } = await now()
    const text = { text: `It rains ${version}`, details, outcomes }
    await send('POST', `${third}/proposals`, { kind: 'change', version, change: text })
    return (await now()).proposals[0].id
  }
  const refusedChange = await change()
  await send('POST', `${third}/proposals`, {
    ...{ kind: 'cancel', round: 1, version: (await now()).version },
  })
  await send('GET', '/me/export', undefined, others)
  await send('PUT', `${third}/proposals/${refusedChange}/vote`, { agree: false }, others)
  await send('PUT', `${third}/proposals/${await change()}/vote`, { agree: true }, others)
  expect((await now()).versions).toHaveLength(1)
  await send('GET', '/me/export')

  // The own log can go on in a copy
  const copy = await send('POST', `${third}/copy`, { key: 'copy' })
  await send('POST', `${third}/copy`, { key: 'another' })
  await send('POST', `${third}/entries`, { probabilities: [5000, 5000] })
  await send('GET', `/claims/${(await copy.json()).id}`)
  await send('GET', third)
  await send('GET', '/me/export')

  // Leaving and coming back
  await send('POST', `${third}/leave`, { version: 0 })
  await send('POST', `${third}/leave`, {})
  await send('GET', '/claims?kind=wagers')
  await send('GET', '/me/export')
  await send('DELETE', `${third}/leave`)
  await send('DELETE', '/claims/unknown/leave')

  // Both have to agree about the result
  const propose = (allRounds: boolean) =>
    send('POST', `${third}/proposals`, {
      kind: 'result',
      result: { outcome: null, knownOn: today, allRounds },
    })
  const proposals = async () => (await (await send('GET', third)).json()).proposals
  await propose(false)
  // The first question about this wager today: there is only one such mail a day
  const resultMail = await readMail(friend, 3)
  expect(resultMail.subject).toBe('Do you agree with another text for your wager?')
  await send('POST', '/results/off', { token: /\/results#(\S+)/.exec(resultMail.text)![1] })
  await send('DELETE', `${third}/proposals/${(await proposals())[0].id}`)
  await propose(true)
  const vote = `${third}/proposals/${(await proposals())[0].id}/vote`
  for (const agree of [false, true]) {
    await send('PUT', vote, { agree }, others)
    for (const browser of [request, others]) {
      await send('GET', '/tasks', undefined, browser)
      await send('GET', '/me/offline', undefined, browser)
      await send('GET', '/me/export', undefined, browser)
      await send('GET', third, undefined, browser)
    }
  }

  // A group, which the friend joins, is removed from, joins again and leaves
  await send('POST', '/groups', { name: '' })
  await send('GET', '/groups')
  const group = await (await send('POST', '/groups', { name: 'Friends' })).json()
  const inGroup = `/groups/${group.id}`
  const member = async () => {
    const { members } = await (await send('GET', inGroup)).json()
    return `${inGroup}/members/${members.at(-1).id}`
  }
  await send('GET', inGroup)
  await send('GET', inGroup, undefined, others)
  await send('PATCH', inGroup, { name: 'Good friends' })
  await send('PATCH', inGroup, { name: 'Mine' }, others)
  await send('POST', `${inGroup}/link`, undefined, others)
  await send('PATCH', `${inGroup}/members/1`, { admin: true }, others)
  await send('DELETE', `${inGroup}/members/1`, undefined, others)
  const join = async () => {
    const { link } = await (await send('POST', `${inGroup}/link`)).json()
    const outside = await newBrowser()
    for (const browser of [outside, request, others]) {
      await send('POST', '/groups/lookup', { token: link.token }, browser)
    }
    await outside.dispose()
    await send('POST', '/groups/join', { token: link.token }, others)
  }
  // First in the app: the two are in a wager together
  await send('POST', `${inGroup}/invitations`, { username }, others)
  await send('POST', `${inGroup}/invitations`, { username: 'nobody' })
  const invite = async () => {
    await send('POST', `${inGroup}/invitations`, { username })
    const { groupInvitations } = await (await send('GET', '/tasks', undefined, others)).json()
    return { invitation: groupInvitations[0].id }
  }
  const toGroup = await invite()
  await send('GET', '/me/export')
  await send('GET', '/me/export', undefined, others)
  await send('POST', '/groups/lookup', toGroup, others)
  await send('POST', '/groups/decline', toGroup, others)
  await send('POST', '/groups/decline', toGroup, others)
  await send('POST', '/groups/join', await invite(), others)
  await send('DELETE', await member())
  const withLink = await (await send('POST', `${inGroup}/invitations`, { name: 'Zoe' })).json()
  const forOne = { token: withLink.invited.at(-1).token }
  await send('POST', '/groups/lookup', forOne, others)
  await send('POST', '/groups/decline', forOne, others)
  const toWithdraw = (await invite()).invitation
  await send('DELETE', `${inGroup}/invitations/${toWithdraw}`)
  await send('DELETE', `${inGroup}/invitations/1`, undefined, others)
  for (const wrong of ['lookup', 'join']) {
    await send('POST', `/groups/${wrong}`, { token: 'unknown' })
  }
  await join()
  await send('GET', inGroup, undefined, others)
  await send('GET', '/groups', undefined, others)
  await send('GET', '/shared', undefined, others)
  await send('GET', '/me/export', undefined, others)
  await send('DELETE', await member())
  await join()
  await send('PATCH', await member(), { admin: true })

  await send('GET', `${inGroup}/rankings`)
  await send('GET', '/groups/unknown/rankings')

  // It sees a log, a new wager, and one about which both have to agree
  const log = `/claims/${(await (await send('POST', '/claims', draft)).json()).id}`
  await send('PUT', `${log}/shares/unknown`)
  await send('PUT', `${log}/shares/${group.id}`)
  const more = await send('POST', `${log}/entries`, { probabilities: [5000, 5000] })
  await send('DELETE', `${log}/entries/${(await more.json()).entries[1].id}`)
  await send('GET', log, undefined, others)
  await send('GET', '/me/export')
  await send('DELETE', `${log}/shares/${group.id}`)
  await send('DELETE', `/claims/unknown/shares/${group.id}`)
  const invitations = [{ kind: 'link', text: 'Bo' }]
  const forGroup = await send('POST', `${log}/rounds`, {
    ...{ stakes: 'eur', own: bet, invitations, groups: [group.id] },
  })
  const [{ token: forFriend }] = (await forGroup.json()).waiting.invitations
  await send('GET', log, undefined, others)
  await send('POST', '/invitations/lookup', { token: forFriend }, others)
  await send('POST', `${third}/proposals`, { kind: 'share', share: { group: 'unknown' } })
  await send('POST', `${third}/proposals`, { kind: 'share', share: { group: group.id } })
  await send('GET', '/me/export', undefined, others)
  const share = `${third}/proposals/${(await proposals())[0].id}/vote`
  await send('PUT', share, { agree: true }, others)
  await send('GET', inGroup, undefined, others)
  await send('GET', '/me/export')

  // Anybody with the link can read a claim
  const open = `/claims/${(await (await send('POST', '/claims', draft)).json()).id}`
  const inPublic = await send('POST', `${open}/proposals`, { kind: 'link', link: { notes: true } })
  await send('POST', '/links/lookup', { token: (await inPublic.json()).link.token }, others)
  await send('GET', open)
  await send('POST', `${open}/link`)
  await send('DELETE', `${open}/link`)
  await send('POST', `${open}/link`)
  await send('DELETE', '/claims/unknown/link')
  await send('POST', '/links/lookup', { token: 'UNKNOWN' }, others)
  await send('POST', `${third}/proposals`, { kind: 'link', link: { notes: false } })
  await send('GET', '/me/export')

  await send('DELETE', await member(), undefined, others)

  const calculated = {
    ...draft,
    probabilities: undefined,
    stakes: 'eur',
    participants: [guest, { ...bet, name: null }],
    result: { outcome: 0, knownOn: today },
  }
  await send('POST', '/wagers', { ...calculated, participants: [guest] })
  await send('POST', '/wagers', calculated)

  // Only the user can say that a payment to them or to a guest has arrived
  const lost = { ...guest, name: 'Dana' }
  const won = { ...bet, name: null, probabilities: [9000, 1000] }
  const paid = await send('POST', '/wagers', { ...calculated, participants: [lost, won] })
  const { id: decided, settlements } = await paid.json()
  const received = `/claims/${decided}/settlements/${settlements[0].id}/received`
  await send('GET', '/payments')
  await send('GET', '/me/offline')
  await send('GET', '/notifications')
  await send('POST', '/notifications/read', { ids: [1] })
  await send('GET', '/notifications/read')
  await send('POST', '/push/state', { endpoint: null })
  await send('PUT', '/push/subscription', DEVICE)
  await send('DELETE', '/push/subscription', { endpoint: DEVICE.endpoint })
  for (const method of ['PUT', 'DELETE']) {
    for (const browser of [request, others]) await send(method, received, undefined, browser)
  }

  await send('PATCH', '/me', { remindResult: false, mailInvitation: false, mailResult: false })
  await send('PATCH', '/me', { language: 'de', stakes: 'chf' })
  await send('PATCH', '/me', { displayName: 'Bob' })
  await send('GET', '/me/export')
  const next = `new.${address}`
  const present = await (await send('POST', '/me/email', { email: next })).json()
  const first = { email: next, ...present, code: (await readMail(address, 2)).code }
  const { confirmation } = await (await send('POST', '/me/email/new', first)).json()
  const { code } = await readMail(next)
  await send('POST', '/me/email/confirm', { confirmation: 'UNKNOWN', code })
  await send('POST', '/me/email/confirm', { confirmation, code })
  const deletion = await (await send('POST', '/me/deletion')).json()
  await send('POST', '/me/deletion/confirm', { ...deletion, code: '' })
  await send('POST', '/logout', {})
  await send('POST', '/login', { email: next })
  await send('POST', '/login/confirm', { token: (await readMail(next, 3)).link.split('#')[1] })
  await send('POST', '/me/deletion/confirm', { ...deletion, code: (await readMail(next, 2)).code })

  const admin = await newBrowser()
  const site = adminAddress('contract', testInfo.retry, testInfo.project.name)
  await send('POST', '/login', { email: site }, admin)
  const { link: siteLink } = await readMail(site)
  await send('POST', '/login/confirm', { token: siteLink.split('#')[1] }, admin)
  const siteAdmin = `admin${Date.now() % 1e9}`
  await send('PATCH', '/me', { username: siteAdmin }, admin)
  await send('GET', '/admin/statistics', undefined, admin)
  const ownGroup = await (await send('POST', '/groups', { name: 'Us' }, admin)).json()
  await send('POST', '/admin/group-admins', { group: ownGroup.id, username: siteAdmin }, admin)
  const moved = { username, email: `lost.${friend}` }
  const asked = await (await send('POST', '/admin/address', moved, admin)).json()
  const siteCode = (await readMail(site, 2)).code
  await send('POST', '/admin/address/confirm', { ...moved, ...asked, code: siteCode }, admin)
  await admin.dispose()

  await request.dispose()
  await others.dispose()

  // A reminder takes a day, too long for this test. The Go tests turn them off.
  expect([...succeeded, 'POST /reminders/off'].sort()).toEqual([...operations].sort())
  // These two have nothing to refuse
  expect([...failed, 'GET /health', 'GET /contact'].sort()).toEqual([...operations].sort())
})
