import Decimal from 'decimal.js'
import { noteChoice } from './choices'

const KEY = 'howsure.amount'

/** What the user had at stake in the last wager, in hundredths */
export function getSavedAmount(): number | null {
  try {
    const amount = Number(localStorage.getItem(KEY))
    return Number.isInteger(amount) && amount > 0 ? amount : null
  } catch {
    return null // Private mode
  }
}

/** With which the next wager starts */
export const preferredAmount = () => new Decimal(getSavedAmount() ?? 500).div(100)

export function saveAmount(amount: Decimal): void {
  const hundredths = amount.times(100).round().toNumber()
  if (hundredths === getSavedAmount()) return
  takeOverAmount(hundredths)
  noteChoice('amount')
}

/** Of the profile: from another device */
export function takeOverAmount(hundredths: number): void {
  try {
    localStorage.setItem(KEY, String(hundredths))
  } catch {
    // Private mode
  }
}
