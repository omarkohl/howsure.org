import { useState } from 'react'
import { listOf, t } from '../../i18n'
import { QUESTION } from '../../ui/seats'
import { MAX_OTHERS } from '../bets'
import type { NewBet } from '../claims'
import { seated, type Friend } from './people'
import PeopleSheet from './PeopleSheet'
import RoundTable, { PLACES } from './RoundTable'
import Strangers from './Strangers'
import type { useKnown } from './useKnown'

/** The usual friends. A tap is enough to bet with somebody. */
export default function TableOfPeople({
  bet: { people, table, isOfOthers },
  isYouFixed = false,
  text,
  groups,
  known,
  onChange,
}: {
  bet: NewBet
  /** The user takes part in any case */
  isYouFixed?: boolean
  text: string
  groups: ReturnType<typeof useKnown>['groups']
  known: Friend[]
  onChange: (change: Partial<NewBet>) => void
}) {
  const [isSearching, setIsSearching] = useState(false)
  // Those of the table from which the user has come are the nearest. Here, nobody sits at the table of a group
  const group = groups.find(g => g.id === table)
  const isNear = (f: Friend) => !!f.username && !!group?.usernames.includes(f.username)
  const nearest = [...known.filter(isNear), ...known.filter(f => !isNear(f))]
  const { seats, more } = seated(nearest, people, PLACES)
  const toggle = (friend: Friend) => {
    const isIn = people.some(p => p.key === friend.key)
    if (!isIn && people.length >= MAX_OTHERS) return
    onChange({
      people: isIn ? people.filter(p => p.key !== friend.key) : [...people, friend],
    })
  }
  return (
    <>
      <RoundTable
        label={t('Who bets with you?')}
        seats={seats}
        more={more}
        chosen={people}
        isYouOn={!isOfOthers}
        onYou={isYouFixed ? undefined : () => onChange({ isOfOthers: !isOfOthers })}
        onToggle={toggle}
        onMore={() => setIsSearching(true)}
      >
        <p className={QUESTION}>
          {text ||
            (people.length === 0
              ? t('Tap whoever sees it differently')
              : listOf([...(isOfOthers ? [] : [t('You')]), ...people.map(p => p.name)]))}
        </p>
      </RoundTable>
      <PeopleSheet
        title={t('Who bets with you?')}
        isOpen={isSearching}
        people={nearest}
        groups={groups}
        chosen={people}
        onToggle={toggle}
        onClose={() => setIsSearching(false)}
        extra={(typed, add) => (
          <Strangers typed={typed} known={[...known, ...people]} onInvite={add} />
        )}
      />
    </>
  )
}
