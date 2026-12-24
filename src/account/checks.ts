import { getAccount, hasAccount } from './account'
import { toNewClaim } from './claims'
import type { Change } from './outbox'

/**
 * What the server would refuse. The browser has to say it before something waits for a connection, as the
 * user may have forgotten about it by then. The server says the rest: see valid.go.
 */
export function problemOf(change: Change): string | null {
  switch (change.kind) {
    case 'new': {
      const body = toNewClaim(change.draft)
      return problemOfText(body) ?? problemOfLabels(body.outcomes) ?? problemOfNumbers(body)
    }
    case 'numbers':
      return problemOfNumbers(change.body)
    case 'edit': {
      const { body } = change
      return (
        problemOfText(body) ??
        problemOfLabels(body.outcomes.map(o => o.label)) ??
        (body.entry ? problemOfNumbers(body.entry) : null)
      )
    }
    case 'bet':
      return problemOfBet(change.body)
    case 'wager': {
      const { participants } = change.body
      const own = { note: '', ...participants.find(p => p.name === null)! }
      const guests = participants.flatMap(({ name, ...bet }) =>
        name === null ? [] : { name, ...bet }
      )
      return problemOfText(change.body) ?? problemOfBet({ own, guests })
    }
    case 'result':
      return null
  }
}

function problemOfBet({
  own,
  guests,
}: Pick<Extract<Change, { kind: 'bet' }>['body'], 'own' | 'guests'>): string | null {
  const names = guests.map(g => g.name.toLowerCase())
  const nobody =
    guests.length === 1 ? 'The other person needs a name.' : 'Each of the others needs a name.'
  if (names.includes('')) return nobody
  if (names.some((name, i) => names.indexOf(name) < i)) {
    return 'Two people have the same name. Nobody could tell who has to pay.'
  }
  if (names.some(name => length(name) > 50)) return 'A name is longer than 50 characters.'
  const account = getAccount()
  const username = hasAccount(account) ? account.username.toLowerCase() : ''
  if (names.some(name => name === 'you' || name === username)) {
    return 'Another person cannot have your name.'
  }
  if (own.maxBet < 1 || own.maxBet > MOST) {
    return 'The amount must be between 0.01 and 99,999,999.99.'
  }
  return [own, ...guests.map(g => ({ ...g, note: '' }))].map(problemOfNumbers).find(Boolean) ?? null
}

const MOST = 99_999_999_99
const length = (text: string) => [...text].length

function problemOfText({ text, details = '' }: { text: string; details?: string }): string | null {
  if (!text.trim()) return 'The claim is empty.'
  if (length(text) > 500) return 'The claim is longer than 500 characters.'
  if (length(details) > 5000) return 'The details are longer than 5000 characters.'
  return null
}

function problemOfLabels(labels: string[]): string | null {
  if (labels.includes('')) return 'An outcome has no name.'
  if (labels.some(label => length(label) > 100)) {
    return 'The name of an outcome is longer than 100 characters.'
  }
  if (new Set(labels).size < labels.length) return 'Two outcomes have the same name.'
  return null
}

function problemOfNumbers({ probabilities, note }: { probabilities: number[]; note: string }) {
  if (probabilities.reduce((sum, p) => sum + p, 0) !== 10_000) {
    return 'The numbers must add up to 100%.'
  }
  if (length(note) > 2000) return 'The note is longer than 2000 characters.'
  return null
}
