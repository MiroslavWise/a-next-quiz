import type { CSSProperties, PropsWithChildren, ReactNode } from "react"
import Image from "next/image"
import { Brain, Clock, Gift, ListChecks, Sparkles, Target, Trophy, Users, Zap } from "lucide-react"

import AppPageHeaders from "@/components/common/AppPageHeaders"
import Button from "@/components/ui/button"

import { ELEMENTAL_SKILLS, GAME_SKILLS, ULTIMATE_SKILLS, type GameSkillDefinition } from "@/enum/game-skill"
import { ElementAbilityEffectList } from "@/components/elements/ElementAbilityEffectList"
import {
  GAME_AVATAR_CARD,
  GAME_ELEMENT_CARDS,
  GAME_SKILL_RESONANCES,
  getResonanceAccent,
  getResonanceIconSrc,
  type GameElementCard,
} from "@/lib/game-elements-catalog"
import { GameSkillIcon } from "@/lib/game-skill-icons"
import { RANDOM_PRIZE_MIN_CORRECT_PERCENT } from "@/lib/report-prizes"
import { cn } from "@/lib/utils"
import {
  CHECKING_WINDOW_SECONDS,
  LUCKY_BONUS_PERCENT,
  START_SPLASH_SECONDS,
  STREAK_BONUS_MAX_PERCENT,
  STREAK_BONUS_STEP_PERCENT,
  STREAK_TIER_DEFINITIONS,
  streakBonusPercent,
} from "@/lib/game-streak-tiers"
import {
  ALL_ELEMENTS_BOOST_COMPARISON,
  PROGRESSIVE_BONUS_SCALE,
  QUESTION_BONUS_OPTIONS,
  SEQUENTIAL_ORDER_BONUS_EXAMPLE,
  QUESTION_BONUSES_AT_END,
  QUESTION_BONUSES_FOR_TEAMS,
  QUESTION_BONUSES_ON_ANSWER,
  getQuestionBonusLabel,
  isNegativeQuestionBonus,
  isTeamQuestionBonus,
  type QuestionBonus,
} from "@/enum/question-bonus"
import { QuestionBonusIcon } from "@/lib/question-bonus-icons"
import { MatchTitleMark } from "@/components/report/MatchTitleChip"
import { MATCH_TITLE_CATALOG } from "@/content/match-titles"
import { TEAM_BONUSES, type TeamBonusDefinition } from "@/lib/game-team-bonuses"

const ELEMENT_PITCH: Record<string, { headline: string; body: string }> = {
  FIRE: {
    headline: "Рискуй ради быстрых очков",
    body: "Сильнее всего награждает быстрые правильные ответы, но может сжечь серию.",
  },
  WATER: {
    headline: "Играй стабильно",
    body: "Получай бонус от правильных ответов других игроков и мягче переживай ошибки.",
  },
  EARTH: {
    headline: "Строй длинную серию",
    body: "Чем дольше отвечаешь правильно, тем сильнее становишься.",
  },
  AIR: {
    headline: "Доверься удаче",
    body: "Получай случайные усиления, но будь готов к неожиданным штрафам.",
  },
}

function MechanicsSection({
  title,
  children,
  id,
  calm,
}: PropsWithChildren<{ title: string; id?: string; calm?: boolean }>) {
  return (
    <section
      id={id}
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-lg p-3.5 sm:p-4",
        calm ? "border border-white/10 bg-white/[0.03]" : "game-liquid",
      )}
    >
      <h3 className="text-base font-bold tracking-tight text-white">{title}</h3>
      <div className="flex min-w-0 flex-col gap-2 text-sm leading-relaxed text-white/70">{children}</div>
    </section>
  )
}

function IconNote({ icon, children, className }: PropsWithChildren<{ icon: ReactNode; className?: string }>) {
  return (
    <p className={cn("flex min-w-0 items-start gap-2", className)}>
      <span className="shrink-0">{icon}</span>
      <span className="min-w-0 text-pretty">{children}</span>
    </p>
  )
}

function StepCard({ step, title, description }: { step: string; title: string; description: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3 sm:p-3.5">
      <div className="mb-1 flex min-w-0 flex-wrap items-center gap-2">
        <span className="shrink-0 rounded-md bg-(--accent-orb)/15 px-2 py-0.5 font-mono text-[0.65rem] font-bold tracking-wider text-(--accent-orb) uppercase">
          {step}
        </span>
        <span className="min-w-0 text-sm font-bold text-white">{title}</span>
      </div>
      <p className="text-xs leading-relaxed text-white/65">{description}</p>
    </div>
  )
}

function HeroPillar({ title, body }: { title: string; body: string }) {
  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5 sm:p-4">
      <h4 className="text-sm font-bold text-white">{title}</h4>
      <p className="mt-1.5 text-xs leading-relaxed text-white/65">{body}</p>
    </article>
  )
}

function ElementPitchCard({ card }: { card: GameElementCard }) {
  const pitch = ELEMENT_PITCH[card.id]
  if (!pitch) return null
  const accent = card.accentColor

  return (
    <article
      className="relative flex min-w-0 flex-col overflow-hidden rounded-lg border-2 bg-white/[0.03] p-4"
      style={{ borderColor: `${accent}88` }}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-16 opacity-60"
        style={{ background: `linear-gradient(180deg, ${accent}22 0%, transparent 100%)` }}
        aria-hidden
      />
      <div className="relative flex items-start gap-3">
        <div
          className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-black/50 p-2"
          style={{ backgroundColor: `${accent}22` }}
        >
          <Image src={card.iconSrc} alt="" className="size-8 object-contain" width={32} height={32} />
      </div>
        <div className="min-w-0 pt-0.5">
          <h4 className="text-base font-bold tracking-tight" style={{ color: accent }}>
            {card.name}
          </h4>
          <p className="mt-0.5 text-sm font-semibold text-white/90">{pitch.headline}</p>
          <p className="mt-1.5 text-xs leading-relaxed text-white/65">{pitch.body}</p>
        </div>
      </div>
    </article>
  )
}

function skillCodeLabel(skillId: string): string | null {
  if (skillId.startsWith("ELEM_") || skillId.startsWith("ULT_")) return null
  return skillId
}

function GuideSkillCard({ skill }: { skill: GameSkillDefinition }) {
  const code = skillCodeLabel(skill.id)

  return (
    <details className="group rounded-lg border border-white/10 bg-white/[0.03] open:bg-white/[0.05]">
      <summary className="flex cursor-pointer list-none items-start gap-3 p-3 sm:p-3.5 [&::-webkit-details-marker]:hidden">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-(--accent-orb)/15 text-(--accent-orb)">
          <GameSkillIcon skillId={skill.id} className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h4 className="text-sm font-bold text-white">{skill.title}</h4>
            {code ? <span className="text-[0.6rem] tracking-wide text-white/40 uppercase">{code}</span> : null}
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-white/65">{skill.short}</p>
        </div>
      </summary>
      <div className="border-t border-white/10 px-3 pb-3 sm:px-3.5 sm:pb-3.5">
        <p className="pt-2.5 text-xs leading-relaxed text-white/70">{skill.detail}</p>
        {skill.condition ? <p className="mt-2 text-xs leading-relaxed text-white/50">{skill.condition}</p> : null}
      </div>
    </details>
  )
}

function GuideTeamBonusCard({ bonus }: { bonus: TeamBonusDefinition }) {
  const isCushion = bonus.id === "team_split"

  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.03] p-3 sm:p-3.5">
      <h4 className="text-sm font-bold text-white">{bonus.title}</h4>
      {isCushion ? (
        <p className="mt-1.5 text-xs leading-relaxed text-white/70">
          Если из пары правильно ответил только один игрок, часть его награды получает партнёр. Так пара может поддерживать друг друга
          даже при разных результатах.
        </p>
      ) : (
        <p className="mt-1.5 text-xs leading-relaxed text-white/70">{bonus.short}</p>
      )}
    </article>
  )
}

function DeepSkillCard({ skill }: { skill: GameSkillDefinition }) {
  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.03] p-3 sm:p-3.5">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-(--accent-orb)/15 text-(--accent-orb)">
          <GameSkillIcon skillId={skill.id} className="size-5" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h4 className="text-sm font-bold text-white">{skill.title}</h4>
            <span className="text-[0.6rem] tracking-wide text-white/40 uppercase">{skill.id}</span>
          </div>
          <p className="mt-0.5 text-xs font-medium text-(--accent-orb)">{skill.short}</p>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-white/70">{skill.detail}</p>
      {skill.condition ? <p className="mt-2 text-xs leading-relaxed text-white/50">{skill.condition}</p> : null}
    </article>
  )
}

function DeepTeamBonusCard({ bonus }: { bonus: TeamBonusDefinition }) {
  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.03] p-3 sm:p-3.5">
      <h4 className="text-sm font-bold text-white">{bonus.title}</h4>
      <p className="mt-0.5 text-xs font-medium text-(--accent-orb)">{bonus.short}</p>
      <p className="mt-2 text-xs leading-relaxed text-white/70">{bonus.detail}</p>
    </article>
  )
}

function ResonanceList() {
  return (
    <ul className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
      {GAME_SKILLS.map((skill) => {
        const resonance = GAME_SKILL_RESONANCES[skill.id]
        if (!resonance) return null
        const accent = getResonanceAccent(resonance.element)

        return (
          <li
            key={skill.id}
            className="flex min-w-0 items-start gap-3 rounded-lg border p-3"
            style={{ borderColor: `${accent}88`, backgroundColor: `${accent}0d` }}
          >
            <span className="relative flex size-10 shrink-0 items-center justify-center rounded-lg bg-(--accent-orb)/15 text-(--accent-orb)">
              <GameSkillIcon skillId={skill.id} className="size-5" />
              <Image
                src={getResonanceIconSrc(resonance.element)}
                alt=""
                width={16}
                height={16}
                className="absolute -right-1 -bottom-1 size-4 rounded-md border border-black/70 bg-black/70 object-contain p-px"
              />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold" style={{ color: accent }}>
                {resonance.title}
                <span className="ml-1.5 text-xs font-medium text-white/50">· {skill.title}</span>
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-white/70">{resonance.detail}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function StreakTierCard({
  title,
  badgeText,
  rangeLabel,
  bonusPercent,
  containerClass,
  titleClass,
  badgeClass,
}: {
  title: string
  badgeText: string
  rangeLabel: string
  bonusPercent: number
  containerClass: string
  titleClass: string
  badgeClass: string
}) {
  return (
    <li className={cn("rounded-lg border border-black/50 px-4 py-3", containerClass)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("text-xs font-bold tracking-[0.16em] uppercase", titleClass)}>{title}</span>
            <span
              className={cn(
                "inline-flex items-center rounded-md border border-black/50 px-2 py-0.5 text-[0.65rem] font-bold tracking-[0.14em]",
                badgeClass,
              )}
            >
              {badgeText}
            </span>
          </div>
          <p className="mt-1 text-xs text-white/65">{rangeLabel}</p>
        </div>
        {bonusPercent > 0 ? <span className="shrink-0 text-sm font-bold text-white/90 tabular-nums">+{bonusPercent}%</span> : null}
      </div>
    </li>
  )
}

function QuestionBonusTimingGroup({
  title,
  description,
  bonuses,
}: {
  title: string
  description: string
  bonuses: readonly QuestionBonus[]
}) {
  return (
    <div className="min-w-0 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3">
      <p className="text-sm font-bold text-white/90">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-white/60">{description}</p>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {bonuses.map((bonus) => {
          const team = isTeamQuestionBonus(bonus)
          const negative = !team && isNegativeQuestionBonus(bonus)

          return (
            <li
              key={bonus}
              className={cn(
                "inline-flex items-center gap-1 rounded-md border border-black/50 px-2 py-0.5 text-[0.65rem] font-bold",
                team && "bg-[#07141c] text-sky-50",
                negative && "bg-[#1a1012] text-rose-50",
                !team && !negative && "bg-[#121418] text-(--accent-orb)",
              )}
            >
              <QuestionBonusIcon bonus={bonus} className="size-3 shrink-0 opacity-90" />
              {getQuestionBonusLabel(bonus)}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function AllElementsBoostTable() {
  return (
    <div className="min-w-0 overflow-x-auto rounded-lg border border-white/10 bg-white/[0.03]">
      <table className="w-full min-w-136 border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-white/10 text-[0.65rem] tracking-[0.12em] text-white/50 uppercase">
            <th className="px-3 py-2.5 font-bold">Стихия</th>
            <th className="px-3 py-2.5 font-bold">Обычно</th>
            <th className="px-3 py-2.5 font-bold">С усилением всех стихий</th>
          </tr>
        </thead>
        <tbody>
          {ALL_ELEMENTS_BOOST_COMPARISON.map((row) => (
            <tr key={row.name} className="border-b border-white/8 last:border-b-0">
              <td className="px-3 py-2.5 align-top">
                <span className="inline-flex items-center gap-2 font-semibold" style={{ color: row.accentColor }}>
                  <img src={row.iconSrc} alt="" className="size-5 object-contain" width={20} height={20} />
                  {row.name}
                </span>
              </td>
              <td className="px-3 py-2.5 align-top leading-relaxed text-white/70">{row.normal}</td>
              <td className="px-3 py-2.5 align-top leading-relaxed text-white/85">{row.boosted}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-white/10 px-3 py-2 text-[0.68rem] leading-relaxed text-white/55">
        Меняются только числа бонусов. Аватар игры и игроки без стихии не затрагиваются.
      </p>
    </div>
  )
}

function ProgressiveBonusTable() {
  return (
    <div className="min-w-0 overflow-x-auto rounded-lg border border-white/10 bg-white/[0.03]">
      <table className="w-full min-w-64 border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-white/10 text-[0.65rem] tracking-[0.12em] text-white/50 uppercase">
            <th className="px-3 py-2.5 font-bold">Место в очереди верных</th>
            <th className="px-3 py-2.5 font-bold">Бонус</th>
          </tr>
        </thead>
        <tbody>
          {PROGRESSIVE_BONUS_SCALE.map((row) => (
            <tr key={row.positionLabel} className="border-b border-white/8 last:border-b-0">
              <td className="px-3 py-2.5 text-white/80">{row.positionLabel}</td>
              <td className="px-3 py-2.5 font-semibold text-(--accent-orb) tabular-nums">+{row.percent}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-white/10 px-3 py-2 text-[0.68rem] leading-relaxed text-white/55">
        Далее +2% за каждого следующего верного (7-й → +15%, 8-й → +17% …). Неверные ответы до вас не сдвигают место. Только верный
        ответ.
      </p>
    </div>
  )
}

function SequentialOrderBonusTable() {
  return (
    <div className="min-w-0 overflow-x-auto rounded-lg border border-white/10 bg-white/[0.03]">
      <table className="w-full min-w-80 border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-white/10 text-[0.65rem] tracking-[0.12em] text-white/50 uppercase">
            <th className="px-3 py-2.5 font-bold">Место среди верных</th>
            <th className="px-3 py-2.5 font-bold">% от базы</th>
            <th className="px-3 py-2.5 font-bold">Очки (база 1000)</th>
          </tr>
        </thead>
        <tbody>
          {SEQUENTIAL_ORDER_BONUS_EXAMPLE.map((row) => (
            <tr key={row.positionLabel} className="border-b border-white/8 last:border-b-0">
              <td className="px-3 py-2.5 text-white/80">{row.positionLabel}</td>
              <td
                className={cn(
                  "px-3 py-2.5 font-semibold tabular-nums",
                  row.percent < 0 ? "text-unfaithful" : row.percent > 0 ? "text-(--accent-orb)" : "text-white/70",
                )}
              >
                {row.percent > 0 ? `+${row.percent}%` : `${row.percent}%`}
              </td>
              <td
                className={cn(
                  "px-3 py-2.5 font-semibold tabular-nums",
                  row.points < 0 ? "text-unfaithful" : row.points > 0 ? "text-(--accent-orb)" : "text-white/70",
                )}
              >
                {row.points > 0 ? `+${row.points}` : row.points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-white/10 px-3 py-2 text-[0.68rem] leading-relaxed text-white/55">
        Пример при <strong className="font-medium text-white/75">N = 10</strong> игроков. Первый верный получает штраф, последний —
        максимум. Штраф не глубже −15% базы даже в большом зале. Только верный ответ.
      </p>
    </div>
  )
}

function CharacterLadder({ title, lines }: { title: string; lines: string[] }) {
  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.03] p-3 sm:p-3.5">
      <h4 className="text-sm font-bold text-white">{title}</h4>
      <ul className="mt-2 space-y-1 text-xs leading-relaxed text-white/70">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </article>
  )
}

function ElementMechanicsCard({ card }: { card: GameElementCard }) {
  const isAvatar = card.id === "AVATAR"
  const accent = card.accentColor

  return (
    <article
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-lg border-2 bg-white/[0.03] p-4",
        card.wide ? "md:p-5" : "h-full",
      )}
      style={
        {
          borderColor: isAvatar ? "color-mix(in srgb, white 35%, #0a0c0b)" : `${accent}88`,
          "--element-accent": accent,
        } as CSSProperties
      }
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-20 opacity-70"
        style={{
          background: isAvatar
            ? "linear-gradient(180deg, rgb(255 255 255 / 0.1) 0%, transparent 100%)"
            : `linear-gradient(180deg, ${accent}28 0%, transparent 100%)`,
        }}
        aria-hidden
      />

      <div className="relative flex min-w-0 items-start gap-3">
        <div
          className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-black/50 p-2"
          style={isAvatar ? { backgroundColor: "rgb(255 255 255 / 0.1)" } : { backgroundColor: `${accent}22` }}
        >
          <Image src={card.iconSrc} alt="" className="size-10 object-contain" width={40} height={40} />
        </div>
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-base font-bold tracking-tight" style={{ color: isAvatar ? "#fff" : accent }}>
              {card.name}
            </h4>
            <span
              className="inline-flex rounded-md border border-black/50 px-2 py-0.5 text-[0.6rem] font-bold tracking-[0.12em] uppercase"
              style={{
                color: isAvatar ? "rgb(255 255 255 / 0.85)" : accent,
                backgroundColor: isAvatar ? "rgb(255 255 255 / 0.08)" : `${accent}18`,
              }}
            >
              {card.tagline}
            </span>
          </div>
          <p className="mt-0.5 text-[0.7rem] font-medium text-white/50">{card.archetype}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-white/80">{card.description}</p>
        </div>
      </div>

      <blockquote
        className="relative mt-3 rounded-lg border border-black/40 px-3 py-2.5 text-xs leading-relaxed text-white/75 italic"
        style={{
          backgroundColor: isAvatar ? "rgb(255 255 255 / 0.05)" : `${accent}12`,
        }}
      >
        {card.uiHint}
      </blockquote>

      <div className={cn("relative mt-3 grid min-w-0 gap-3", card.shortcomings.length > 0 ? "sm:grid-cols-2" : "grid-cols-1")}>
        <ElementAbilityEffectList title="Бонусы" effects={card.bonuses} variant="bonus" accentColor={accent} />
        <ElementAbilityEffectList title="Недостатки" effects={card.shortcomings} variant="penalty" accentColor={accent} />
      </div>
    </article>
  )
}

export default function GameMechanicsContent() {
  return (
    <div className="flex w-full min-w-0 flex-col">
      <AppPageHeaders
        title="Механика QAND"
        description="Отвечай быстро, собирай серию, выбирай стихию и обгоняй соперников"
        toolbarTitle="Правила"
        accent="four"
        backTo="/"
        backAriaLabel="На главную"
        toolbarClassName="mb-4"
      />

      <div className="flex min-w-0 flex-col gap-8 sm:gap-10">
        <section className="flex min-w-0 flex-col gap-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <HeroPillar title="1. Отвечай" body="У каждого вопроса есть таймер. Чем быстрее правильный ответ, тем больше очков." />
            <HeroPillar title="2. Усиливайся" body="Выбирай стихию, открывай способности и используй их один раз за матч." />
            <HeroPillar title="3. Побеждай" body="Занимай призовое место или попади в случайный дополнительный розыгрыш." />
          </div>
          <div>
            <Button asChild variant="outline" size="sm">
              <a href="#deep-rules">Посмотреть подробные правила</a>
            </Button>
          </div>
        </section>

        <MechanicsSection title="Как проходит матч" calm>
          <div className="flex flex-col gap-2">
            <StepCard
              step="1"
                  title="Лобби"
              description="Подключись по коду или QR. Выбери стихию и при желании собери пару из двух. Ведущий настраивает призы и сам не играет."
            />
            <StepCard
              step="2"
              title={`Подтверждение (${CHECKING_WINDOW_SECONDS} с)`}
              description={`Нажми «Участвую» за ${CHECKING_WINDOW_SECONDS} секунд. Не подтвердившие выбывают. Наблюдатель может смотреть игру, но не отвечает на вопросы.`}
            />
            <StepCard
              step="3"
              title="Выбор стихии и пары"
              description="Стихия и состав пары фиксируются к старту. После старта пару уже не собрать и не распустить."
            />
            <StepCard
              step="4"
                  title="Вопросы"
              description={`Короткая заставка (${START_SPLASH_SECONDS} с), затем вопросы. На каждый можно ответить один раз — пока идёт таймер.`}
                />
            <StepCard
              step="5"
                  title="Финиш"
              description="Смотри рейтинг, призы и опыт персонажа. Призёрам уходит поздравление в Telegram-бота."
                />
              </div>
            </MechanicsSection>

        <MechanicsSection title="Очки" calm>
          <p>За правильный ответ ты получаешь:</p>
          <ul className="list-disc space-y-1 pl-5 text-white/70">
            <li>очки за правильность;</li>
            <li>очки за скорость;</li>
            <li>бонус серии;</li>
            <li>бонус стихии;</li>
            <li>бонусы пары и вопроса.</li>
              </ul>
                <IconNote icon={<Clock className="mt-0.5 size-4 text-(--accent-orb)" aria-hidden />}>
            Чем быстрее ответ, тем больше очков. Ответ в первые 3 секунды приносит максимум. К концу таймера остаётся 30% очков за
            скорость.
                </IconNote>
          <p className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs text-white/65">
            Пример: вопрос на 1000 очков → быстрый ответ принесёт около 1000 за скорость, поздний — около 300.
          </p>
          <p className="text-xs text-white/55">
            Неправильный ответ и пропуск не дают очков за скорость. Штрафы могут увести вопрос ниже нуля, но не глубже стоимости
            этого вопроса. Все бонусы вместе не поднимают вопрос выше 1,75 базы; у аватара потолок 1,4 базы.
          </p>
          <p className="text-xs text-white/55">
            Итог за каждый вопрос сначала режется общим балансом: обычный игрок не получает больше 1,75× исходной базы и не теряет
            больше 1× базы. У аватара верхняя граница 1,4× базы. На решающем раунде исходная база умножается на 1,5, но начисляются
            только очки за скорость — серии, стихии, Lucky, пары, скилы и прочие бонусы или эффекты не работают.
          </p>
        </MechanicsSection>

        <MechanicsSection title="Выбор стихии" calm>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {GAME_ELEMENT_CARDS.map((card) => (
              <ElementPitchCard key={card.id} card={card} />
            ))}
              </div>
          <p className="text-xs text-white/55">
            Без стихии остаются скорость, серия и Lucky — опыт персонажа не копится. После подтверждения один случайный игрок
            становится аватаром матча: у него свои правила, бонусы выбранной стихии не действуют.
          </p>
            </MechanicsSection>

        <MechanicsSection title="Способности" calm>
          <p>
            Каждую способность можно использовать один раз за матч, а на одном вопросе — только одну. Нажми на карточку, чтобы
            увидеть подробности.
          </p>
          <p className="text-sm font-semibold text-white/85">Общие способности</p>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
            {GAME_SKILLS.map((skill) => (
              <GuideSkillCard key={skill.id} skill={skill} />
            ))}
          </div>
          <p className="mt-2 text-sm font-semibold text-white/85">Способность стихии</p>
          <p className="text-xs text-white/55">Открывается с третьего вопроса. Один раз за матч. Аватар и игрок без стихии слот не получают.</p>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {ELEMENTAL_SKILLS.map((skill) => (
              <GuideSkillCard key={skill.id} skill={skill} />
            ))}
          </div>
          <p className="mt-2 text-sm font-semibold text-white/85">Ультимативная способность</p>
          <p className="text-xs text-white/55">Открывается на 10 уровне стихии. Один раз за матч. Аватар ульту стихии не получает.</p>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {ULTIMATE_SKILLS.map((skill) => (
              <GuideSkillCard key={skill.id} skill={skill} />
            ))}
          </div>
        </MechanicsSection>

        <MechanicsSection title="Пары" calm>
          <p>
            В лобби двое игроков могут встать в пару. Места, призы и способности остаются личными — общего рейтинга пары нет. Собрать
            или выйти из пары можно только до старта. У того, кто в паре ведёт по счёту, положительные бонусы пары считаются на 75%.
          </p>
          <div className="mt-1 grid grid-cols-1 gap-2 md:grid-cols-2">
                {TEAM_BONUSES.map((bonus) => (
              <GuideTeamBonusCard key={bonus.id} bonus={bonus} />
                ))}
              </div>
            </MechanicsSection>

        <MechanicsSection title="Призы и рейтинг" calm>
          <IconNote icon={<Trophy className="mt-0.5 size-4 text-(--accent-orb)" aria-hidden />}>
            Призовые места задаёт ведущий в лобби. Рейтинг строится по сумме всех очков за матч.
          </IconNote>
          <IconNote icon={<Gift className="mt-0.5 size-4 text-(--accent-orb)" aria-hidden />}>
            <strong className="text-white">Дополнительный приз.</strong> После игры случайно выбирается ещё один победитель среди
            игроков, которые не заняли основные призовые места и правильно ответили минимум на {RANDOM_PRIZE_MIN_CORRECT_PERCENT}%
            закрытых вопросов.
          </IconNote>
          <p className="text-xs text-white/55">Пропуск считается неправильным ответом.</p>
          <p className="text-xs text-white/55">
            При равных очках выше тот, у кого больше верных, меньше пропусков, быстрее сумма верных ответов.
          </p>
        </MechanicsSection>

        <details
          id="deep-rules"
          className="group scroll-mt-6 rounded-lg border border-white/15 bg-white/[0.02] open:bg-white/[0.04]"
        >
          <summary className="cursor-pointer list-none px-3.5 py-4 sm:px-4 [&::-webkit-details-marker]:hidden">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold tracking-tight text-white">Подробности для тех, кто хочет разобраться глубже</h3>
                <p className="mt-1 text-xs text-white/50">Формулы, лестницы уровней, мана, бонусы вопроса и достижения</p>
              </div>
              <span className="text-xs font-medium text-(--accent-orb) group-open:hidden">Раскрыть</span>
              <span className="hidden text-xs font-medium text-(--accent-orb) group-open:inline">Свернуть</span>
            </div>
          </summary>

          <div className="flex min-w-0 flex-col gap-6 border-t border-white/10 px-3.5 pt-4 pb-4 sm:gap-8 sm:px-4 sm:pb-5">
            <MechanicsSection title="Скорость и серия" calm>
              <IconNote icon={<Clock className="mt-0.5 size-4 text-(--accent-orb)" aria-hidden />}>
                Базовая стоимость вопроса делится на очки за правильность и за скорость. В первые 3 секунды — 100% части за скорость,
                затем плавное падение до 30% к концу таймера.
              </IconNote>
              <IconNote icon={<Brain className="mt-0.5 size-4 text-(--accent-orb)" aria-hidden />}>
                Серия считается по завершённым вопросам: каждый верный ответ увеличивает её, ошибка или пропуск сбрасывает в 0.
                Исключения — Щит, ульты «Феникс» и «Гранит», «Защитный прилив» воды, а также некоторые недостатки на верном ответе
                (серия не растёт и не сбрасывается, бонус всё равно от текущей длины).
              </IconNote>
              <IconNote icon={<Zap className="mt-0.5 size-4 text-(--accent-orb)" aria-hidden />}>
                Со 2-го подряд верного к очкам добавляется процент: +{STREAK_BONUS_STEP_PERCENT}%, затем +10%, +15% и так далее —
                шаг {STREAK_BONUS_STEP_PERCENT}%, максимум <strong className="text-white">{STREAK_BONUS_MAX_PERCENT}%</strong>.
                Пример: при 5 верных подряд — +{streakBonusPercent(5)}%; при 8 и более — потолок {STREAK_BONUS_MAX_PERCENT}%.
              </IconNote>
              <ul className="mt-1 flex flex-col gap-2">
                <li className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold tracking-[0.16em] text-white/60 uppercase">Warm-up</span>
                    <span className="inline-flex items-center rounded-md border border-black/50 bg-white/8 px-2 py-0.5 text-[0.65rem] font-bold tracking-[0.14em] text-white/75">
                      START
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-white/65">0 ответов или 1 верный — без бонуса за серию</p>
                </li>
                {[...STREAK_TIER_DEFINITIONS].reverse().map((tier) => (
                  <StreakTierCard
                    key={tier.title}
                    title={tier.title}
                    badgeText={tier.badgeText}
                    rangeLabel={tier.rangeLabel}
                    bonusPercent={streakBonusPercent(tier.minStreak)}
                    containerClass={tier.containerClass}
                    titleClass={tier.titleClass}
                    badgeClass={tier.badgeClass}
                  />
                ))}
              </ul>
            </MechanicsSection>

            <MechanicsSection title={`Lucky +${LUCKY_BONUS_PERCENT}%`} calm>
              <IconNote icon={<Sparkles className="mt-0.5 size-4 text-(--accent-orb)" aria-hidden />}>
                После закрытия вопроса среди верно ответивших вне топ-N (N = максимум из 3 и четверти участников) разыгрывается один
                бонус +{LUCKY_BONUS_PERCENT}% от базовых очков. Для 4–11 участников N = 3, для 16 — топ-4, для 24 — топ-6.
              </IconNote>
              <p className="text-xs text-white/55">
                Бонус вопроса «Усиленный Lucky» добавляет ещё +5% базы. У воздуха с 3 уровня Lucky 24%, с 8 — 28%. Редкая стихия матча
                даёт +2% победителю Lucky.
              </p>
            </MechanicsSection>

            <MechanicsSection title="Мана" calm>
                <p>
                Ресурс только на время матча. Старт — <strong className="text-white/85">уровень персонажа стихии × 2</strong> (аватар
                начинает с 0). Потолок — <strong className="text-white/85">1250 + 10 × уровень</strong>, у аватара всегда{" "}
                  <strong className="text-white/85">1500</strong>. За любой положительный прирост очков мана растёт на{" "}
                <strong className="text-white/85">35%</strong>; ошибки и штрафы её не снимают. Остаток маны в конце матча переводится в
                опыт персонажа один к одному.
              </p>
              <p className="text-xs text-white/55">
                Стоимость каста: ускорение и щит — 312; ставка и прилив — 437; вор и туман — 500; стихийный слот — 625; ульта — 1125
                и не дорожает. После каждого успешного каста, кроме ульты, цена следующих обычных способностей растёт на +8% от базы.
              </p>
              <p className="text-xs text-white/55">
                «Вор» и «Туман» доступны только вне топ-3 и при 4+ участниках. Цель — случайно среди топ-3, партнёр по паре из целей
                вычёркивается. Щит блокирует Вора, но не Туман. «Ставка» удваивает стихию, серию, бонусы вопроса, парные эффекты и Lucky —
                очки за скорость не меняются.
              </p>
            </MechanicsSection>

            <MechanicsSection title="Способности — полный список" calm>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                {GAME_SKILLS.map((skill) => (
                  <DeepSkillCard key={skill.id} skill={skill} />
                ))}
              </div>
              <p className="mt-2 text-sm font-semibold text-white/85">Стихийный слот</p>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {ELEMENTAL_SKILLS.map((skill) => (
                  <DeepSkillCard key={skill.id} skill={skill} />
                ))}
              </div>
              <p className="mt-2 text-sm font-semibold text-white/85">Ульты 10 уровня</p>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {ULTIMATE_SKILLS.map((skill) => (
                  <DeepSkillCard key={skill.id} skill={skill} />
                ))}
              </div>
            </MechanicsSection>

            <MechanicsSection title="Резонансы" calm>
              <p>
                Если способность совпадает со стихией игрока, она получает дополнительный эффект. Под туманом стихия гаснет, и
                резонанс не срабатывает.
              </p>
              <ResonanceList />
            </MechanicsSection>

            <MechanicsSection title="Пары — проценты" calm>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {TEAM_BONUSES.map((bonus) => (
                  <DeepTeamBonusCard key={bonus.id} bonus={bonus} />
                ))}
              </div>
            </MechanicsSection>

            <MechanicsSection title="Персонажи и уровни" calm>
              <p>
                У профиля четыре персонажа — по одному на стихию. Уровень от 0 до 50: первые два по 4 000 очков, дальше каждый
                следующий дороже предыдущего на 835. После 10 уровня новых способностей нет.
              </p>
              <p className="text-xs text-white/55">
                Уровень открывает способности стихии и не даёт отдельный процент к очкам вопроса. На 0 уровне у выбранной стихии
                работают только недостатки. Опыт приходит в конце матча и равен итоговым очкам (не ниже нуля):
                1 место +7%, 2 — +5%, 3 — +3%, призовое место ещё +3%. Аватар делит итог на четыре персонажа поровну. Ведущий получает
                по 35% от среднего результата на каждого персонажа. Без стихии и не аватар — опыт 0.
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
                <CharacterLadder
                  title="Огонь"
                  lines={[
                    "0 — ожог и пепел",
                    "1 — жар, скорость ×1.15",
                    "2 — искра, первому верному +10%",
                    "3 — горение с серии 3+",
                    "4 — жар ×1.17",
                    "5 — искра +12%",
                    "6 — ожог слабее, −12%",
                    "7 — горение уже с серии 2+",
                    "8 — пепел реже, 12%",
                    "9 — ожог реже, 9%",
                    "10 — ульта «Феникс»",
                  ]}
                />
                <CharacterLadder
                  title="Вода"
                  lines={[
                    "0 — водоворот",
                    "1 — течение +5%",
                    "2 — эмпатия +5 за игрока, потолок 60",
                    "3 — ошибка снимает 1 шаг серии, если зал в основном прав",
                    "4 — течение +7%",
                    "5 — потолок эмпатии 72",
                    "6 — водоворот −16%",
                    "7 — в половине случаев серия не уменьшается",
                    "8 — водоворот реже, 13%",
                    "9 — эмпатия +6 за игрока",
                    "10 — ульта «Прилив жизни»",
                  ]}
                />
                <CharacterLadder
                  title="Земля"
                  lines={[
                    "0 — обвал",
                    "1 — корни: серия 6% за шаг, потолок 45%",
                    "2 — терпение, последний верный в первые 80% таймера +17%",
                    "3 — монолит каждые 3 верных",
                    "4 — потолок серии 48%",
                    "5 — терпение +20% (тот же порог по таймеру)",
                    "6 — обвал −13%",
                    "7 — монолит каждые 2 верных",
                    "8 — обвал реже, 14%",
                    "9 — терпение +23% (тот же порог по таймеру)",
                    "10 — ульта «Гранит»",
                  ]}
                />
                <CharacterLadder
                  title="Воздух"
                  lines={[
                    "0 — сквозняк",
                    "1 — лёгкий ветер: серия 4% за шаг, потолок 42%",
                    "2 — порыв, 40% шанс +7%",
                    "3 — Lucky 24% вместо 12%",
                    "4 — усиленный порыв, 20% шанс +14%",
                    "5 — Lucky крадёт 3% у лидера",
                    "6 — порыв чаще, 45%",
                    "7 — сквозняк −12%",
                    "8 — Lucky 28%",
                    "9 — усиленный порыв чаще, 25%",
                    "10 — ульта «Смерч»",
                  ]}
                />
              </div>
            </MechanicsSection>

            <MechanicsSection title="Стихии, аватар, редкость" calm>
              <p>
                Если у вопроса стоит метка стихии, верный ответ той же стихии даёт +7% базы. Аватар и игрок без стихии метку не
                получают. Туман и «первый теряет стихию» метку гасят.
              </p>
              <p className="text-xs text-white/55">
                По снимку стихий зала строится лестница редкости: самая частая — без бонуса, реже — +3% / +5% / +8% базы на каждый
                верный и +1 / +2 / +3 к Lucky. В квизах от 2 вопросов последний раунд — решающий: база ×1.5 и только очки за скорость.
                Серия, стихии, Lucky, пары, способности, бонусы вопроса и другие эффекты на нём не действуют. Вода на верный ответ получает не меньше +10
                плоских очков. Первая ошибка земли за матч снимает один шаг серии, а не всю. Усиленный порыв воздуха — исход того же
                броска, что и обычный.
              </p>
              <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
                {GAME_ELEMENT_CARDS.map((card) => (
                  <ElementMechanicsCard key={card.id} card={card} />
                ))}
              </div>
              <div className="mt-3">
                <ElementMechanicsCard card={GAME_AVATAR_CARD} />
              </div>
            </MechanicsSection>

            <MechanicsSection title="Бонусы вопроса" calm>
              <p>
                Ведущий может назначить дополнительные правила на конкретный вопрос. В игре активные бонусы показываются на карточке
                вопроса.
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 lg:grid-cols-2">
                <QuestionBonusTimingGroup
                  title="При закрытии вопроса"
                  description="Дописываются после закрытия. «Усиленный Lucky» усиливает розыгрыш Lucky."
                  bonuses={QUESTION_BONUSES_AT_END}
                />
                <QuestionBonusTimingGroup
                  title="При ответе или пропуске"
                  description="Влияют на начисление сразу. Не отменяют стихии — добавляют поправку или меняют числа."
                  bonuses={QUESTION_BONUSES_ON_ANSWER}
                />
                <QuestionBonusTimingGroup
                  title="Только для пары"
                  description="Считаются после подушки и серии пары. Игроку без пары ничего не меняют."
                  bonuses={QUESTION_BONUSES_FOR_TEAMS}
                />
              </div>
              <ul className="mt-3 flex flex-col gap-2">
                {QUESTION_BONUS_OPTIONS.map((option) => {
                  const team = isTeamQuestionBonus(option.value)
                  const isNegative = !team && isNegativeQuestionBonus(option.value)

                  return (
                    <li
                      key={option.value}
                      className={cn(
                        "rounded-lg border px-4 py-3",
                        team && "border-sky-300/40 bg-sky-400/10",
                        isNegative && "border-(--unfaithful)/35 bg-(--unfaithful)/8",
                        !team && !isNegative && "border-(--accent-orb)/35 bg-(--accent-orb)/10",
                      )}
                    >
                        <span
                          className="inline-flex items-center gap-1.5 text-sm font-semibold"
                          style={{ color: team ? "#7dd3fc" : isNegative ? "var(--unfaithful)" : "var(--accent-orb)" }}
                        >
                          <QuestionBonusIcon bonus={option.value} className="size-3.5 shrink-0 opacity-90" />
                          {option.label}
                        </span>
                      <p className="mt-1 text-xs leading-relaxed text-white/70">{option.detail}</p>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-4 flex min-w-0 flex-col gap-2">
                <p className="text-sm font-semibold text-white/85">Усиление всех стихий</p>
                <AllElementsBoostTable />
              </div>
              <div className="mt-4 flex min-w-0 flex-col gap-2">
                <p className="text-sm font-semibold text-white/85">Нарастающий бонус верным</p>
                <ProgressiveBonusTable />
              </div>
              <div className="mt-4 flex min-w-0 flex-col gap-2">
                <p className="text-sm font-semibold text-white/85">Порядок верных (N игроков)</p>
                <SequentialOrderBonusTable />
              </div>
              <p className="text-xs text-white/55">
                Если активно усиление всех стихий, классическое «терпение» земли при закрытии вопроса не начисляется — вместо него
                любой верный ответ земли в первые 80% таймера получает +15% базы сразу.
              </p>
            </MechanicsSection>

            <MechanicsSection title="Достижения" calm>
              <p>
                В конце матча сервер один раз записывает факты вечера. Достижение не даёт очков и не делит место. Кружки сидят на
                рамке карточки игрока.
              </p>
              <ul className="mt-2 flex flex-col gap-2">
                {MATCH_TITLE_CATALOG.map((item) => (
                  <li
                    key={item.id}
                    className={
                      item.rare
                        ? "rounded-lg border border-amber-500/30 bg-[#1a1610] px-4 py-3"
                        : "rounded-lg border border-white/10 bg-[#121418] px-4 py-3"
                    }
                  >
                    <p className="flex items-center gap-2 text-sm font-semibold text-(--accent-orb)">
                      <MatchTitleMark id={item.id} className="size-4" />
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-white/70">{item.detail}</p>
                  </li>
                ))}
              </ul>
            </MechanicsSection>

            <MechanicsSection title="Полезно ведущему" calm>
              <ul className="space-y-2">
                <li>
                  <IconNote icon={<Users className="mt-0.5 size-4 text-(--accent-orb)" aria-hidden />}>
                    В лобби настройте призовые места до старта — с пустым списком останется только случайный приз.
                  </IconNote>
                </li>
                <li>
                  <IconNote icon={<Gift className="mt-0.5 size-4 text-(--accent-orb)" aria-hidden />}>
                    После финиша призёры получают личное сообщение в бота (нужен хотя бы один заход в Mini App).
                  </IconNote>
                </li>
                <li>
                  <IconNote icon={<ListChecks className="mt-0.5 size-4 text-(--accent-orb)" aria-hidden />}>
                    В шаблоне квиза можно помечать отдельные вопросы бонусами — финальные раунды, ловушки на стихии, обратный счёт,
                    усиление всех стихий, усиленный Lucky или правила пары.
                  </IconNote>
                </li>
                <li>
                  <IconNote icon={<Target className="mt-0.5 size-4 text-(--accent-orb)" aria-hidden />}>
                    После истечения таймера ответы блокируются. Повтор того же варианта принимается, смена ответа — нет. Пропуск в
                    статистике отдельная категория, но для серии и штрафов считается ошибкой.
                  </IconNote>
                </li>
              </ul>
            </MechanicsSection>
          </div>
        </details>
      </div>
    </div>
  )
}
