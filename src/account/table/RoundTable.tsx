import { CheckIcon } from '@heroicons/react/20/solid'
import type { CSSProperties, ReactNode } from 'react'
import { t } from '../../i18n'
import Face from '../../ui/Face'
import { isGuest, type Friend } from './people'
import Wood from '../../ui/Wood'

/** The seats around the table, the user in front. With more people, the names would cover each other. */
export const PLACES = 7

const at = (i: number, all: number): CSSProperties => {
  const angle = Math.PI / 2 + (2 * Math.PI * i) / all
  return { left: `${50 + 41 * Math.cos(angle)}%`, top: `${50 + 41 * Math.sin(angle)}%` }
}

const SEAT =
  'absolute z-10 flex w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 rounded-xl text-center focus:outline-none sm:w-24 lg:w-32'
const FACE =
  'size-12.5 text-lg shadow-[0_4px_0_#0003] sm:size-14 lg:size-18 lg:text-2xl xl:size-20 xl:text-3xl'
const NAME =
  'max-w-full rounded-lg bg-sun px-1.5 text-sm leading-tight font-semibold text-gray-900 lg:text-lg'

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
  children,
}: {
  label: string
  seats: Friend[]
  /** How many have no seat */
  more: number
  chosen: Friend[]
  isYouOn: boolean
  onYou: () => void
  onToggle: (friend: Friend) => void
  /** Opens the list of all, where one can also add somebody */
  onMore: () => void
  children: ReactNode
}) {
  const places = seats.length + 2
  return (
    <div
      role="group"
      aria-label={label}
      className="relative mx-auto aspect-square w-full max-w-85 sm:max-w-md lg:max-w-[min(38rem,calc(100dvh-17rem))]"
    >
      <Wood />
      <div className="pointer-events-none absolute inset-[26%] flex flex-col items-center justify-center text-center text-gray-900 lg:text-xl">
        {children}
      </div>
      <button
        type="button"
        aria-pressed={isYouOn}
        onClick={onYou}
        style={at(0, places)}
        className={`group ${SEAT}`}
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
            style={at(i + 1, places)}
            className={`group ${SEAT}`}
          >
            <Ring isOn={isOn}>
              <Face person={friend} isGuest={isGuest(friend)} className={FACE} />
            </Ring>
            <span className={NAME}>
              <span className="line-clamp-1 break-all">{friend.name}</span>{' '}
              {isGuest(friend) && (
                <span className="block text-xs font-normal text-gray-900 lg:text-sm">
                  {t('guest')}
                </span>
              )}
            </span>
          </button>
        )
      })}
      <button
        type="button"
        onClick={onMore}
        style={at(seats.length + 1, places)}
        className={`group ${SEAT}`}
      >
        <Ring isOn={false}>
          <span
            aria-hidden="true"
            className={`flex items-center justify-center rounded-full bg-white font-semibold text-gray-900 ${FACE}`}
          >
            +{more > 0 && more}
          </span>
        </Ring>
        <span className={NAME}>{more > 0 ? t('More') : t('Somebody else')}</span>
      </button>
    </div>
  )
}

/** Whoever takes part has a tick: a ring alone is hard to see around a dark face. */
const Ring = ({ isOn, children }: { isOn: boolean; children: ReactNode }) => (
  <span
    className={`relative rounded-full p-1 transition-transform group-hover:scale-110 group-focus-visible:outline-3 group-focus-visible:outline-offset-4 group-focus-visible:outline-blue-500 motion-reduce:transition-none ${
      isOn ? 'bg-white ring-4 ring-blue-600' : ''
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
