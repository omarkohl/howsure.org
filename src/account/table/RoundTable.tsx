import { CheckIcon } from '@heroicons/react/20/solid'
import type { ReactNode } from 'react'
import { t } from '../../i18n'
import Face from '../../ui/Face'
import Help from '../help/Help'
import { isGuest, type Friend } from './people'
import { COASTER, FACE, MIDDLE, NAME, NAME_COLORS, seatAt, SEAT, TABLE } from '../../ui/seats'
import Wood from '../../ui/Wood'

/** The seats around the table, the user in front. With more people, the names would cover each other. */
export const PLACES = 7

/**
 * Friends around a kitchen table, with the question in the middle. Each seat is a button that is on or off, the user's
 * own too.
 */
export default function RoundTable({
  label,
  seats,
  more,
  chosen,
  isYouOn,
  onYou,
  onToggle,
  onMore,
  hasHelp = false,
  children,
}: {
  label: string
  seats: Friend[]
  /** How many have no seat */
  more: number
  chosen: Friend[]
  isYouOn: boolean
  /** Not there if the user takes part in any case */
  onYou?: () => void
  onToggle: (friend: Friend) => void
  /** Opens the list of all, where one can also add somebody */
  onMore: () => void
  /** Only where the middle has little text, which it would cover */
  hasHelp?: boolean
  children: ReactNode
}) {
  const places = seats.length + 2
  return (
    <div role="group" aria-label={label} className={TABLE}>
      <Wood hasRoom={hasHelp} />
      {hasHelp && (
        <div className={COASTER}>
          <Help topic="table" isCoaster />
        </div>
      )}
      <div className={`pointer-events-none ${MIDDLE}`}>{children}</div>
      <button
        type="button"
        aria-pressed={isYouOn}
        disabled={!onYou}
        onClick={onYou}
        style={seatAt(0, places)}
        className={`group rounded-xl focus:outline-none ${SEAT}`}
      >
        <Ring isOn={isYouOn}>
          <Face person={null} className={FACE} />
        </Ring>
        <span className="sr-only">{t('You')}</span>
      </button>
      {seats.map((friend, i) => {
        const isOn = chosen.some(c => c.key === friend.key)
        return (
          <button
            key={friend.key}
            type="button"
            aria-pressed={isOn}
            onClick={() => onToggle(friend)}
            style={seatAt(i + 1, places)}
            className={`group rounded-xl focus:outline-none ${SEAT}`}
          >
            <Ring isOn={isOn}>
              <Face person={friend} isGuest={isGuest(friend)} className={FACE} />
            </Ring>
            <span className={`${NAME} ${isOn ? 'bg-blue-600 text-white' : NAME_COLORS}`}>
              <span className="line-clamp-1 break-all">{friend.name}</span>{' '}
              {isGuest(friend) && (
                <span className="block text-xs font-normal lg:text-sm">{t('guest')}</span>
              )}
            </span>
          </button>
        )
      })}
      <button
        type="button"
        onClick={onMore}
        style={seatAt(seats.length + 1, places)}
        className={`group rounded-xl focus:outline-none ${SEAT}`}
      >
        <Ring isOn={false} isPerson={false}>
          <span
            aria-hidden="true"
            className={`flex items-center justify-center rounded-full bg-white font-semibold text-gray-900 ${FACE}`}
          >
            +{more > 0 && more}
          </span>
        </Ring>
        <span className={`${NAME} ${NAME_COLORS}`}>
          {more > 0 ? t('More') : t('Somebody else')}
        </span>
      </button>
    </div>
  )
}

/** Whoever takes part has a tick: a ring alone is hard to see around a dark face. The others are a bit grey. */
const Ring = ({
  isOn,
  isPerson = true,
  children,
}: {
  isOn: boolean
  isPerson?: boolean
  children: ReactNode
}) => (
  <span
    className={`relative rounded-full p-1 transition group-focus-visible:outline-3 group-focus-visible:outline-offset-4 group-focus-visible:outline-blue-500 group-enabled:group-hover:scale-110 motion-reduce:transition-none ${
      isOn
        ? 'bg-white ring-4 ring-blue-600'
        : isPerson
          ? 'opacity-65 grayscale-60 group-hover:opacity-100 group-hover:grayscale-0'
          : ''
    }`}
  >
    {children}
    {isOn && (
      <span
        aria-hidden="true"
        className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full bg-blue-600 text-white ring-2 ring-white lg:size-8"
      >
        <CheckIcon className="size-4 lg:size-5" />
      </span>
    )}
  </span>
)
