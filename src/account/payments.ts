import { t } from '../i18n'
import { formatPayout } from '../domain/stakes'
import { call, type ResultOf } from './api'
import { amountInWords } from './bets'
import { DELETED, fullName } from './claims'
import { asUser } from './session'

export type Payment = ResultOf<'/payments', 'get'>['payments'][number]
export type PaymentOfOthers = ResultOf<'/payments', 'get'>['forOthers'][number]

type Pays = { name: string; isYou: boolean }

/** "You pay Bob", "Bob has paid you" */
export function paysInWords(from: Pays, to: Pays, isDone: boolean): string {
  if (from.isYou)
    return isDone
      ? t('You have paid {name}', { name: to.name })
      : t('You pay {name}', { name: to.name })
  const { name } = from
  if (to.isYou) return isDone ? t('{name} has paid you', { name }) : t('{name} pays you', { name })
  return isDone
    ? t('{name} has paid {to}', { name, to: to.name })
    : t('{name} pays {to}', { name, to: to.name })
}

/** "4.50 € from Bob", as the user sees it */
export const transferInWords = (amount: string, from: Pays, to: Pays) =>
  to.isYou
    ? t('{amount} from {name}', { amount, name: from.name })
    : from.isYou
      ? t('{amount} to {name}', { amount, name: to.name })
      : t('{amount} from {name} to {name2}', { amount, name: from.name, name2: to.name })

/** Whoever marks what they pay to a guest cannot say that it was received. */
export const markName = (from: Pays, isOff = false) => {
  if (isOff) return from.isYou ? t('Not paid') : t('Not received')
  return from.isYou ? t('Paid') : t('Received')
}

/** Marks a payment as received, or as not received after all. Both can be sent twice. */
export function mark(claim: string, settlement: number, isReceived: boolean) {
  const path = '/claims/{id}/settlements/{settlement}/received'
  const input = { path: { id: claim, settlement } }
  return asUser(isReceived ? call('put', path, input) : call('delete', path, input))
}

/** An open payment, with who makes and who gets it */
interface Item extends Pick<Payment, 'id' | 'claim' | 'text' | 'stakes' | 'amount' | 'mayMark'> {
  from: Pays
  to: Pays
}

/** All payments from one person to another in one unit */
export interface Group {
  key: string
  name: string
  /** With the username, unless the page says who they are */
  from: Pays
  to: Pays
  total: string
  payments: Item[]
}

type Party = PaymentOfOthers['from']

const you = (): Pays => ({ name: t('You'), isYou: true })
const short = (p: Party): Pays => ({ name: p.name ?? t(DELETED), isYou: false })
const full = (p: Party): Pays => ({
  name: p.kind === 'guest' ? t('{name} (without an account)', { name: p.name ?? '' }) : fullName(p),
  isYou: false,
})

/** What the user has to pay to one person, or gets from them. Wagers are never offset against each other. */
export const groupsOf = (payments: Payment[]): (Group & { toGet: boolean })[] =>
  grouped(payments, p => [p.toGet, ...keyOf(p, p.id)]).map(({ key, payments }) => {
    const [first] = payments
    const sides = (other: Pays) =>
      first.toGet ? { from: other, to: you() } : { from: you(), to: other }
    return {
      ...{ key, toGet: first.toGet, name: full(first).name, total: totalOf(payments) },
      ...sides(full(first)),
      payments: payments.map(p => ({ ...p, ...sides(short(p)) })),
    }
  })

/** What only the user can mark, as they have made the wager and whoever gets it has no account */
export const groupsOfOthers = (payments: PaymentOfOthers[]): Group[] =>
  grouped(payments, p => [...keyOf(p.from, p.id), ...keyOf(p.to, p.id)]).map(
    ({ key, payments }) => {
      const from = full(payments[0].from)
      const to = short(payments[0].to)
      return {
        ...{ key, from, to, name: paysInWords(from, to, false), total: totalOf(payments) },
        payments: payments.map(p => ({ ...p, from: short(p.from), to, mayMark: true })),
      }
    }
  )

/** Two deleted accounts can be two people. */
const keyOf = (p: Party, payment: number) => [
  p.kind,
  p.kind === 'deleted' ? payment : p.kind === 'guest' ? p.name : p.username,
]

function grouped<P extends Payment | PaymentOfOthers>(payments: P[], people: (p: P) => unknown[]) {
  const groups = new Map<string, P[]>()
  for (const p of payments) {
    // What "Other" means is in the details of each wager
    const unit = p.stakes === 'other' ? p.claim : ''
    const key = JSON.stringify([...people(p), p.stakes, unit])
    groups.set(key, [...(groups.get(key) ?? []), p])
  }
  return [...groups].map(([key, payments]) => ({ key, payments }))
}

/** Each wager is paid by itself: so for cookies, the rounded amounts count. */
function totalOf(payments: Pick<Payment, 'stakes' | 'amount'>[]): string {
  const [{ stakes, amount }] = payments
  if (payments.length === 1) return amountInWords(amount, stakes)
  const cents = payments.map(p =>
    Math.round(formatPayout(p.amount / 100, stakes).roundedAmount * 100)
  )
  return amountInWords(
    cents.reduce((sum, n) => sum + n, 0),
    stakes
  )
}
