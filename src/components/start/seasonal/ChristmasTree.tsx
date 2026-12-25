import { cn } from "@/lib/utils"

import styles from "./christmas-tree.module.scss"

/** Ярусы снизу вверх: [y верхушки яруса, полуширина основания, высота]. Рисуем нижние первыми. */
const TIERS: ReadonlyArray<readonly [number, number, number]> = [
  [178, 132, 92],
  [134, 108, 86],
  [92, 84, 78],
  [54, 60, 70],
  [22, 38, 60],
]

const CX = 160
const LIGHT_COLORS = ["#ffd54a", "#ff5a6e", "#7fd6ff", "#b98cff", "#7dffb2"] as const

/** Гирлянда: точки вдоль провисающей дуги на каждом ярусе. */
const GARLANDS = TIERS.slice(0, 4).map(([top, half, h], tierIndex) => {
  const y = top + h * 0.78
  const span = half * 0.86
  const count = 5 + (3 - tierIndex)
  return {
    path: `M${CX - span} ${y - 10} Q${CX} ${y + 14} ${CX + span} ${y - 10}`,
    lights: Array.from({ length: count }, (_, i) => {
      const t = (i + 0.5) / count
      // Точка на квадратичной кривой Безье
      const x = (1 - t) ** 2 * (CX - span) + 2 * (1 - t) * t * CX + t ** 2 * (CX + span)
      const ly = (1 - t) ** 2 * (y - 10) + 2 * (1 - t) * t * (y + 14) + t ** 2 * (y - 10)
      return { x, y: ly, color: LIGHT_COLORS[(i + tierIndex) % LIGHT_COLORS.length], delay: ((i * 7 + tierIndex * 3) % 10) / 10 }
    }),
  }
})

const BAUBLES = [
  { x: 128, y: 118, r: 7, color: "#ff5a6e" },
  { x: 196, y: 150, r: 8, color: "#ffd54a" },
  { x: 112, y: 206, r: 8, color: "#7fd6ff" },
  { x: 214, y: 236, r: 7, color: "#b98cff" },
  { x: 160, y: 182, r: 6, color: "#ffffff" },
  { x: 90, y: 252, r: 7, color: "#ffd54a" },
] as const

type ChristmasTreeProps = {
  className?: string
}

/** Декоративная SVG-ёлка: мерцающая гирлянда, сияющая звезда, подарки и сугроб. */
function ChristmasTree({ className }: ChristmasTreeProps) {
  return (
    <svg
      viewBox="0 0 320 320"
      className={cn("pointer-events-none select-none", styles.tree, className)}
      aria-hidden
      focusable="false"
      preserveAspectRatio="xMidYMax meet"
    >
      <defs>
        <linearGradient id="xmas-needles" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#36b56f" />
          <stop offset="1" stopColor="#13643a" />
        </linearGradient>
        <linearGradient id="xmas-snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4fbff" />
          <stop offset="1" stopColor="#cfe4ef" />
        </linearGradient>
        <radialGradient id="xmas-star-glow">
          <stop offset="0" stopColor="#fff3b0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffd54a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Сугроб */}
      <ellipse cx={CX} cy={316} rx={176} ry={30} fill="url(#xmas-snow)" />

      {/* Ствол */}
      <rect x={CX - 14} y={262} width={28} height={40} rx={3} fill="#6b3f1f" />

      {/* Ярусы */}
      {TIERS.map(([top, half, h]) => (
        <g key={top}>
          <path
            d={`M${CX} ${top} L${CX + half} ${top + h} Q${CX} ${top + h - 16} ${CX - half} ${top + h} Z`}
            fill="url(#xmas-needles)"
            stroke="#0b3d24"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          {/* Снег на кончиках лап */}
          <path
            d={`M${CX + half - 14} ${top + h - 4} Q${CX + half - 4} ${top + h - 2} ${CX + half} ${top + h} M${CX - half + 14} ${top + h - 4} Q${CX - half + 4} ${top + h - 2} ${CX - half} ${top + h}`}
            stroke="#f4fbff"
            strokeWidth={4}
            strokeLinecap="round"
            fill="none"
            opacity={0.85}
          />
        </g>
      ))}

      {/* Шары */}
      {BAUBLES.map((b) => (
        <g key={`${b.x}-${b.y}`}>
          <circle cx={b.x} cy={b.y} r={b.r} fill={b.color} stroke="#0a0c0b" strokeWidth={1.5} />
          <circle cx={b.x - b.r * 0.35} cy={b.y - b.r * 0.35} r={b.r * 0.3} fill="#fff" opacity={0.6} />
        </g>
      ))}

      {/* Гирлянда */}
      {GARLANDS.map((g, gi) => (
        <g key={gi}>
          <path d={g.path} stroke="#0a0c0b" strokeOpacity={0.55} strokeWidth={1.2} fill="none" />
          {g.lights.map((l, li) => (
            <circle
              key={li}
              cx={l.x}
              cy={l.y}
              r={3.4}
              fill={l.color}
              className={styles.light}
              style={{ animationDelay: `${l.delay * -2.4}s`, color: l.color }}
            />
          ))}
        </g>
      ))}

      {/* Звезда */}
      <circle cx={CX} cy={22} r={30} fill="url(#xmas-star-glow)" className={styles.starGlow} />
      <polygon
        className={styles.star}
        points="160,2 166.5,16 182,17.5 170.5,28 174,43 160,35 146,43 149.5,28 138,17.5 153.5,16"
        fill="#ffd54a"
        stroke="#0a0c0b"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      {/* Подарки */}
      <g>
        <rect x={60} y={276} width={46} height={34} rx={3} fill="#e2384d" stroke="#0a0c0b" strokeWidth={2} />
        <rect x={79} y={276} width={8} height={34} fill="#ffd54a" />
        <rect x={60} y={289} width={46} height={7} fill="#ffd54a" />
        <path d="M83 276 q-12 -12 -16 -2 q6 4 16 2 q12 -12 16 -2 q-6 4 -16 2" fill="none" stroke="#ffd54a" strokeWidth={3} />
      </g>
      <g>
        <rect x={214} y={284} width={40} height={28} rx={3} fill="#3b6fd8" stroke="#0a0c0b" strokeWidth={2} />
        <rect x={230} y={284} width={8} height={28} fill="#ffd54a" />
        <rect x={214} y={294} width={40} height={6} fill="#ffd54a" />
      </g>
      <g>
        <rect x={186} y={294} width={26} height={20} rx={2} fill="#7dd87a" stroke="#0a0c0b" strokeWidth={2} />
        <rect x={196} y={294} width={6} height={20} fill="#e2384d" />
      </g>
    </svg>
  )
}

ChristmasTree.displayName = "ChristmasTree"
export default ChristmasTree
