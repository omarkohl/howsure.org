import type { CSSProperties, ReactNode } from 'react'
import { t } from '../i18n'
import Face from './Face'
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

const at = (i: number, all: number, isYouThere: boolean): CSSProperties => {
  const angle = Math.PI / 2 + (2 * Math.PI * (i + (isYouThere ? 0 : 0.5))) / all
  return { left: `${50 + 41 * Math.cos(angle)}%`, top: `${50 + 39 * Math.sin(angle)}%` }
}

const FACE = 'size-12 text-lg shadow-[0_4px_0_#0003] sm:size-14 lg:size-18 lg:text-2xl'
const SEAT =
  'absolute z-10 flex w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center sm:w-24 lg:w-32'
const NAME =
  'max-w-full rounded-lg bg-sun px-1.5 text-sm leading-tight font-semibold text-gray-900 lg:text-lg'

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
    <div className="relative mx-auto aspect-square w-full max-w-80 sm:max-w-md lg:max-w-[min(36rem,calc(100dvh-9rem))]">
      <Wood />
      <div className="absolute inset-[27%] flex flex-col items-center justify-center text-center text-gray-900">
        {children}
      </div>
      <ul aria-label={label}>
        {shown.map((seat, i) => (
          <li key={seat.id} style={at(i, places, isYouThere)} className={SEAT}>
            <Face
              person={seat.isYou ? null : seat.person}
              isGuest={seat.isGuest}
              className={`${FACE} ${seat.isBest ? 'outline-4 outline-offset-2 outline-green-600' : ''}`}
            />
            <span className={seat.isYou ? 'sr-only' : NAME}>
              <span className="line-clamp-1 break-all">{seat.name}</span>
              {seat.isGuest && (
                <span className="block text-xs font-normal lg:text-sm"> {t('guest')}</span>
              )}
            </span>{' '}
            {seat.says}
          </li>
        ))}
        {rest > 0 && (
          <li style={at(places - 1, places, isYouThere)} className={SEAT}>
            <span
              className={`flex items-center justify-center rounded-full bg-white font-semibold text-gray-900 ${FACE}`}
            >
              +{rest}
            </span>
            <span className={NAME}>{t('More')}</span>
          </li>
        )}
      </ul>
    </div>
  )
}
