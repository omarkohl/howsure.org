import type { CSSProperties, ReactNode } from 'react'
import { t } from '../../i18n'
import Face from './Face'
import { isGuest, type Friend } from './people'

/** The seats around the table, the user in front. With more people, the names would cover each other. */
export const PLACES = 8

const at = (i: number, all: number): CSSProperties => {
  const angle = Math.PI / 2 + (2 * Math.PI * i) / all
  return { left: `${50 + 41 * Math.cos(angle)}%`, top: `${50 + 41 * Math.sin(angle)}%` }
}

const SEAT =
  'absolute z-10 flex w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 rounded-xl text-center focus:outline-none'
const FACE = 'size-12 text-base sm:size-14 sm:text-lg shadow-[0_3px_0_#0003]'
const NAME =
  'max-w-full rounded-md bg-gray-50 px-1.5 text-sm leading-tight font-semibold text-gray-900'

/**
 * Friends around a kitchen table, with the question in the middle. Each seat is a button that is on or off, the user's
 * own too if `onYou` is there.
 */
export default function RoundTable({
  label,
  seats,
  more,
  chosen,
  isYouOn = false,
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
  isYouOn?: boolean
  onYou?: () => void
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
      className="relative mx-auto aspect-square w-full max-w-88 sm:max-w-md"
    >
      <Wood />
      <div className="pointer-events-none absolute inset-[26%] flex flex-col items-center justify-center text-center text-gray-900">
        {children}
      </div>
      {onYou ? (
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
      ) : (
        <span style={at(0, places)} className={SEAT}>
          <Face person={null} className={FACE} />
          <span className="sr-only">{t('You')}</span>
        </span>
      )}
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
              <Face person={friend} className={FACE} />
            </Ring>
            <span className={NAME}>
              <span className="line-clamp-1 break-all">{friend.name}</span>{' '}
              {isGuest(friend) && (
                <span className="block text-xs font-normal text-gray-700">{t('guest')}</span>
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

const Ring = ({ isOn, children }: { isOn: boolean; children: ReactNode }) => (
  <span
    className={`rounded-full p-0.5 transition-transform group-focus-visible:outline-3 group-focus-visible:outline-offset-2 group-focus-visible:outline-blue-500 motion-reduce:transition-none ${
      isOn ? 'scale-110 bg-white ring-4 ring-gray-900' : ''
    }`}
  >
    {children}
  </span>
)

const Mug = ({ x, y, turn }: { x: number; y: number; turn: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <rect x="12" y="-4" width="12" height="8" rx="4" fill="#fff" />
    <circle r="15" cy="3" fill="#0002" />
    <circle r="15" fill="#fff" />
    <circle r="11" fill="#6b3f22" />
  </g>
)

const Wood = () => (
  <svg aria-hidden="true" viewBox="0 0 300 300" className="absolute inset-[11%] size-[78%]">
    <ellipse cx="150" cy="160" rx="141" ry="139" fill="#a8741c" />
    <circle cx="150" cy="150" r="141" fill="#e2b26b" />
    <circle cx="150" cy="150" r="133" fill="#f8e3b9" />
    <g fill="none" stroke="#edcf98" strokeWidth="2.5">
      <path d="M34 96c70-22 160 10 232-8M20 132c60 16 90-14 150-4s70 16 110 2M19 172c70-20 120 18 262-6M34 212c60 14 150-16 232 0M74 250c50-14 110 10 156-4" />
    </g>
    <Mug x={88} y={214} turn={30} />
    <Mug x={215} y={84} turn={200} />
    <g transform="translate(218 208) rotate(18)">
      <rect x="-17" y="-22" width="32" height="40" rx="3" fill="#fff" />
      <path d="M-11 -13h20M-11 -6h20M-11 1h13" stroke="#99bbbb" strokeWidth="2" />
      <rect x="4" y="-2" width="5" height="26" rx="2" fill="#0b5563" transform="rotate(-32 6 10)" />
    </g>
  </svg>
)
