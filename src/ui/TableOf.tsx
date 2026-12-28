import type { ReactNode } from 'react'
import { t } from '../i18n'
import Face from './Face'
import { FACE, MIDDLE, NAME, NAME_COLORS, seatAt, SEAT, TABLE } from './seats'
import Wood from './Wood'

export interface Seat {
  id: string
  name: string
  isYou: boolean
  /** Decides the color of the face */
  person: { key: string; name: string } | null
  isGuest?: boolean
  /** Has a green ring */
  isBest?: boolean
  /** What this person says or thinks */
  says?: ReactNode
}

/** With more, the names would cover each other. */
const MOST = 9

/** The kitchen table with people who are already there. To choose people, see `RoundTable`. */
export default function TableOf({
  label,
  seats,
  children,
}: {
  label: string
  seats: Seat[]
  children: ReactNode
}) {
  // The user sits in front, as on the start page
  const all = [...seats.filter(s => s.isYou), ...seats.filter(s => !s.isYou)]
  const shown = all.length > MOST ? all.slice(0, MOST - 1) : all
  const rest = all.length - shown.length
  const places = shown.length + (rest > 0 ? 1 : 0)
  const isYouThere = all[0]?.isYou ?? false
  return (
    <div className={TABLE}>
      <Wood />
      <div className={MIDDLE}>{children}</div>
      <ul aria-label={label}>
        {shown.map((seat, i) => (
          <li key={seat.id} style={seatAt(i, places, isYouThere)} className={SEAT}>
            <Face
              person={seat.isYou ? null : seat.person}
              isGuest={seat.isGuest}
              className={`${FACE} ${seat.isBest ? 'outline-4 outline-offset-2 outline-green-600' : ''}`}
            />
            <span className={seat.isYou ? 'sr-only' : `${NAME} ${NAME_COLORS}`}>
              <span className="line-clamp-1 break-all">{seat.name}</span>
              {seat.isGuest && (
                <span className="block text-xs font-normal lg:text-sm"> {t('guest')}</span>
              )}
            </span>{' '}
            {seat.says}
          </li>
        ))}
        {rest > 0 && (
          <li style={seatAt(places - 1, places, isYouThere)} className={SEAT}>
            <span
              className={`flex items-center justify-center rounded-full bg-white font-semibold text-gray-900 ${FACE}`}
            >
              +{rest}
            </span>
            <span className={`${NAME} ${NAME_COLORS}`}>{t('More')}</span>
          </li>
        )}
      </ul>
    </div>
  )
}
