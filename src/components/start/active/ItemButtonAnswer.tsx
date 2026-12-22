"use client"

import { Check, Lock } from "lucide-react"

import Spinner from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

interface IProps {
  id: string
  results: boolean
  description: string
  activeIndex: number
  isSelected: boolean
  isCorrect: boolean
  endTintClass: string
  isSubmitting: boolean
  playerInputsLocked: boolean
  answerOptionGlassBase: string
  playerHasSubmittedThisRound: boolean
  answerColor?: string
  /** Напарник выбрал этот вариант. */
  partnerPicked?: boolean
  pairColor?: string
  handleAnswer(answerId: string, index: number): Promise<void>
}

function ItemButtonAnswer({
  playerInputsLocked,
  id,
  activeIndex,
  results,
  handleAnswer,
  isSelected,
  isCorrect,
  isSubmitting,
  description,
  endTintClass,
  answerOptionGlassBase,
  playerHasSubmittedThisRound,
  answerColor,
  partnerPicked = false,
  pairColor,
}: IProps) {
  const showBurst = results && isCorrect && isSelected
  const showPartner = partnerPicked && !!pairColor
  const answerColorStyle =
    !results && answerColor
      ? {
          borderColor: `color-mix(in srgb, ${answerColor} 80%, white 10%)`,
          backgroundColor: `color-mix(in srgb, ${answerColor} 22%, #121418)`,
          boxShadow: `4px 4px 0 0 color-mix(in srgb, ${answerColor} 55%, #0a0c0b 45%)`,
        }
      : undefined

  return (
    <button
      type="button"
      onClick={() => handleAnswer(id, activeIndex)}
      disabled={playerInputsLocked}
      aria-busy={isSubmitting}
      aria-label={showPartner ? `${description}. Ответ напарника` : undefined}
      className={cn(
        answerOptionGlassBase,
        "relative isolate overflow-hidden text-left transition-all duration-200 select-none disabled:cursor-not-allowed",
        results ? endTintClass : cn(isSelected && "glass-start-slab-selected"),
      )}
      style={
        showPartner
          ? {
              ...answerColorStyle,
              boxShadow: `4px 4px 0 0 color-mix(in srgb, ${pairColor} 70%, #0a0c0b 30%)`,
              borderColor: pairColor,
            }
          : answerColorStyle
      }
      aria-pressed={isSelected}
    >
      {showBurst ? <span className="answer-burst" aria-hidden /> : null}
      <span className="relative z-10 flex w-full items-center gap-3">
        <span className="min-w-0 flex-1 md:text-xl md:leading-snug lg:pr-7 xl:text-2xl">{description}</span>
        {showPartner ? (
          <span
            className="shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase"
            style={{ borderColor: pairColor, color: pairColor }}
          >
            Пара
          </span>
        ) : null}
        {isSubmitting ? (
          <Spinner className="size-4 shrink-0 xl:size-5" />
        ) : results && isCorrect ? (
          <Check className="size-4.5 shrink-0 text-faithful lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2" aria-hidden />
        ) : playerHasSubmittedThisRound && isSelected && !results ? (
          <Lock className="size-4 shrink-0 text-(--accent-orb)" aria-label="Ответ зафиксирован" />
        ) : null}
      </span>
    </button>
  )
}

ItemButtonAnswer.displayName = "ItemButtonAnswer"
export default ItemButtonAnswer
