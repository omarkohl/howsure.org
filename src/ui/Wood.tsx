export const Mug = ({ x, y, turn }: { x: number; y: number; turn: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <rect x="12" y="-4" width="12" height="8" rx="4" fill="#fff" />
    <circle r="15" cy="3" fill="#0002" />
    <circle r="15" fill="#fff" />
    <circle r="11" fill="#6b3f22" />
  </g>
)

/** The kitchen table, for a square box. `hasRoom`: something else lies in the place of a mug, at `COASTER` (seats.ts). */
export default function Wood({ hasRoom = false }: { hasRoom?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 300 300" className="absolute inset-[11%] size-[78%]">
      <ellipse cx="150" cy="160" rx="141" ry="139" fill="#a8741c" />
      <circle cx="150" cy="150" r="141" fill="#e2b26b" />
      <circle cx="150" cy="150" r="133" fill="#f8e3b9" />
      <g fill="none" stroke="#edcf98" strokeWidth="2.5">
        <path d="M34 96c70-22 160 10 232-8M20 132c60 16 90-14 150-4s70 16 110 2M19 172c70-20 120 18 262-6M34 212c60 14 150-16 232 0M74 250c50-14 110 10 156-4" />
      </g>
      {!hasRoom && <Mug x={88} y={214} turn={30} />}
      <Mug x={215} y={84} turn={200} />
      <g transform="translate(218 208) rotate(18)">
        <rect x="-17" y="-22" width="32" height="40" rx="3" fill="#fff" />
        <path d="M-11 -13h20M-11 -6h20M-11 1h13" stroke="#99bbbb" strokeWidth="2" />
        <rect
          x="4"
          y="-2"
          width="5"
          height="26"
          rx="2"
          fill="#0b5563"
          transform="rotate(-32 6 10)"
        />
      </g>
    </svg>
  )
}
