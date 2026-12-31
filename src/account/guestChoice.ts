import { t } from '../i18n'
import type { Wager } from '../domain/wager'
import { cleanName } from './bets'
import { asKnown } from './calculator'
import type { ClaimSummary } from './claims'
import { isGuest, partnersIn } from './table/people'

/** Who the people of a calculator wager are in the account. A guest is known by name only, so a choice is a name. */

export interface KnownGuest {
  name: string
  /** The text of the latest wager, to tell two people called Ben apart */
  lastWager: string
}

export interface GuestChoice {
  isNew: boolean
  name: string
}

/** By the place of the person in the wager. Missing: the user has left it as proposed */
export type GuestChoices = Record<number, GuestChoice>

/** The guests of the user, in the order of the alphabet. */
export function guestsIn(wagers: ClaimSummary[]): KnownGuest[] {
  const found = new Map<string, KnownGuest>()
  for (const wager of [...wagers].sort((a, b) => b.updatedAt - a.updatedAt)) {
    for (const { name } of partnersIn(wager).filter(isGuest)) {
      if (!found.has(asKnown(name))) found.set(asKnown(name), { name, lastWager: wager.text })
    }
  }
  return [...found.values()].sort((a, b) => a.name.localeCompare(b.name))
}

export const findGuest = (known: KnownGuest[], name: string) =>
  known.find(g => asKnown(g.name) === asKnown(name))

/** What the user has chosen, or else the guest with the same name, or else a new one. */
export function choiceFor(
  name: string,
  chosen: GuestChoice | undefined,
  known: KnownGuest[]
): GuestChoice {
  if (chosen && (chosen.isNew || findGuest(known, chosen.name))) return chosen
  const same = findGuest(known, name)
  return same ? { isNew: false, name: same.name } : { isNew: true, name: cleanName(name) }
}

/** The name with a number behind it, if somebody has it already. */
export function freeName(name: string, taken: string[]): string {
  const isTaken = (text: string) => taken.some(other => asKnown(other) === asKnown(text))
  const clean = cleanName(name)
  if (!clean || !isTaken(clean)) return clean
  let n = 2
  while (isTaken(`${clean} ${n}`)) n++
  return `${clean} ${n}`
}

/** The wager with the names that the guests have in the account. */
export const withGuests = (wager: Wager, choices: GuestChoice[], you: number): Wager => ({
  ...wager,
  participants: wager.participants.map((p, i) => (i === you ? p : { ...p, name: choices[i].name })),
})

/** New guests with the name of one that there is: they would be the same person. */
export const problemsOfNewGuests = (
  choices: GuestChoice[],
  you: number,
  known: KnownGuest[]
): string[] =>
  choices.flatMap((choice, i) => {
    const same = choice.isNew && i !== you && findGuest(known, choice.name)
    return same
      ? [
          t(
            'You have a guest called {name} already. Choose them in the list, or type another name.',
            {
              name: same.name,
            }
          ),
        ]
      : []
  })
