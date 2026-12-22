import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

import { formatCountdown } from "../hooks/use-question-countdown"
import waveSt from "../styles/timer-waves.module.scss"

interface IProps {
  remainingSeconds: number
  totalSeconds: number
  compact?: boolean
}

const RING_RADIUS = 42
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function TimerSeconds({ remainingSeconds, totalSeconds, compact = false }: IProps) {
  const isPanic = remainingSeconds <= 8
  const progress = totalSeconds > 0 ? Math.max(0, Math.min(1, remainingSeconds / totalSeconds)) : 0
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress)
  let maxScale = 2.8

  if (isPanic) {
    const safeSec = Math.max(0, Math.min(8, remainingSeconds))
    maxScale = 4.0 - safeSec * 0.275
  }

  return (
    <div
      role="timer"
      aria-live="polite"
      aria-label={`Осталось ${formatCountdown(remainingSeconds)}`}
      className={cn(
        "relative isolate flex items-center justify-center",
        compact ? "size-14" : "size-28 sm:size-32 md:size-36 lg:size-40",
      )}
      style={{ "--wave-max-scale": maxScale } as CSSProperties}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle
          cx="50"
          cy="50"
          r={RING_RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="4.5"
        />
        <circle
          cx="50"
          cy="50"
          r={RING_RADIUS}
          fill="none"
          stroke={isPanic ? "var(--unfaithful)" : "var(--accent-orb)"}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset,stroke] duration-300 ease-linear"
        />
      </svg>
      {isPanic ? <span key={remainingSeconds} className={waveSt.timerRingPulse} aria-hidden /> : null}
      <div className="relative z-10 flex flex-col items-center leading-none">
        <span
          className={cn(
            "font-pixel-display font-bold tracking-tight text-white",
            compact ? "text-xl" : "text-3xl sm:text-4xl",
            isPanic && "text-unfaithful",
          )}
        >
          {remainingSeconds}
        </span>
        <span
          className={cn(
            "font-medium tracking-[0.16em] text-white/45 uppercase",
            compact ? "mt-0.5 text-[0.45rem]" : "mt-1 text-[0.65rem]",
          )}
        >
          секунд
        </span>
      </div>
    </div>
  )
}

TimerSeconds.displayName = "TimerSeconds"
export default TimerSeconds
