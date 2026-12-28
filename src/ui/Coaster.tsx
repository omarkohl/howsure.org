import { Mug } from './Wood'

/**
 * A mug on a coaster, with a question mark in the coffee. Square and coral, so that nobody takes it for a person: faces
 * are round and dark, petrol is the user and the buttons, black is what is selected.
 */
export default function Coaster() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className="size-full overflow-visible">
      <rect x="2" y="8" width="96" height="96" rx="15" fill="#c96a50" />
      <rect x="2" y="2" width="96" height="96" rx="15" fill="#ffa288" />
      <g transform="translate(50 50) scale(2.5)">
        <Mug x={0} y={0} turn={35} />
      </g>
      <text x="50" y="67" textAnchor="middle" fontSize="48" fontWeight="700" fill="#fff">
        ?
      </text>
    </svg>
  )
}
