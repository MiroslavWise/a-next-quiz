"use client"

import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"
import { type Dispatch, type SetStateAction, useMemo } from "react"

import UserPointsLeaderItem from "./UserPointsLeaderItem"

import { cn } from "@/lib/utils"
import { useFlipList } from "@/hooks/use-flip-list"
import type { LastSocketEventByType } from "@/hooks/socket-event-by-type"
import type { QuizEvent } from "@/hooks/useQuizSocketIO"
import { normalizeTelegramId } from "@/lib/normalize"
import { reportUserTotalPoints } from "@/api/reports"
import { useReportTeams } from "@/components/start/teams/use-report-teams"
import { pairColor, partnerTelegramId, teamOfMember } from "@/lib/report-teams"
import { PairBezierOverlay, type PairBezierLink } from "@/components/start/teams/PairBezierOverlay"
import { useAnswerOrderBy } from "../hooks/use-answer-order-by"
import { useReportUserPoints } from "../hooks/use-report-user-points"
import { statusesByIndexForUser, useUsersAnswersStatus } from "../hooks/use-users-answers-status"

import styles from "../styles/optimal.module.scss"

interface IProps {
  tgId: number
  lastByType: LastSocketEventByType<QuizEvent>
  reportId: string | number
  showDataPointsLeader: boolean
  prizes: number[]
  setVisibleDataPointsLeader: Dispatch<SetStateAction<boolean>>
  /** Порядок ответов на текущий вопрос (ключи `count-answers.users` в порядке появления). */
  answeredUserIds?: number[]
  showAnswerOrder?: boolean
  activeIndex: number
  /** Индекс вопроса из `count-answers.index` (должен совпадать с `activeIndex`). */
  answerProgressIndex?: number
  isQuestionEnded?: boolean
  elementAvatarId?: number | null
  totalQuestions?: number
}

/** Длительность FLIP-анимации при смене мест в таблице. */
const LEADERBOARD_REORDER_MS = 1_200

function DataPointsLeader({
  reportId,
  tgId,
  showDataPointsLeader,
  setVisibleDataPointsLeader,
  lastByType,
  prizes,
  answeredUserIds,
  showAnswerOrder = false,
  activeIndex,
  answerProgressIndex,
  isQuestionEnded,
  elementAvatarId,
  totalQuestions = 0,
}: IProps) {
  const { sortedData, isBackgroundRefreshing } = useReportUserPoints({
    reportId,
    tgId,
    lastByType,
    keepPrevious: true,
  })
  const { data: teamsState } = useReportTeams({ reportId, lastByType })

  const { matrix } = useUsersAnswersStatus({ reportId, tgId, lastByType })

  const answerEntriesByTelegramId = useMemo(() => {
    const map = new Map<number, ReturnType<typeof statusesByIndexForUser>>()
    for (const item of sortedData) {
      const tgKey = normalizeTelegramId(item.telegram_id)
      if (!Number.isFinite(tgKey)) continue
      map.set(tgKey, statusesByIndexForUser(matrix, item.telegram_id))
    }
    return map
  }, [matrix, sortedData])

  const answerOrderByTelegramId = useAnswerOrderBy(showAnswerOrder && answerProgressIndex === activeIndex ? (answeredUserIds ?? []) : [])
  const leaderboardListRef = useFlipList(sortedData, LEADERBOARD_REORDER_MS)
  const pairLinks = useMemo(() => {
    const present = new Set<number>()
    for (const item of sortedData) {
      const id = normalizeTelegramId(item.telegram_id)
      if (Number.isFinite(id)) present.add(id)
    }
    const links: PairBezierLink[] = []
    for (const team of teamsState?.teams ?? []) {
      const members = team.members.filter((id) => present.has(id))
      if (members.length < 2) continue
      const a = members[0]
      const b = members[1]
      if (a == null || b == null) continue
      links.push({ id: team.id, color: pairColor(team.id), a, b })
    }
    links.sort((a, b) => a.id.localeCompare(b.id))
    return links
  }, [sortedData, teamsState])

  function handleClose() {
    setVisibleDataPointsLeader(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setVisibleDataPointsLeader(true)}
        className={cn(
          "fixed right-0 z-114 hidden items-center gap-1.5 rounded-l-lg border-2 border-r-0 border-black/80 bg-(--accent-orb) px-2 py-2 text-xs font-bold text-white shadow-[-4px_4px_0_0_#0a0c0b] transition-[opacity,transform] duration-300 ease-out md:flex",
          "top-20 md:top-24",
          showDataPointsLeader ? "pointer-events-none translate-x-full opacity-0" : "translate-x-0 opacity-100",
        )}
        aria-label="Показать таблицу лидеров"
      >
        <ChevronLeftIcon className="size-4" aria-hidden />
        Таблица
      </button>
      <div
        className={cn(
          "flex flex-col overflow-hidden transition-[transform,opacity,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform",
          // Мобильный: fixed-панель поверх вопроса.
          "top-button-fixed fixed right-4 z-115 max-h-[50vh] w-full max-w-72",
          showDataPointsLeader
            ? "pointer-events-auto visible translate-x-0 opacity-100"
            : "pointer-events-none invisible translate-x-[calc(100%+1.5rem)] opacity-0",
          // md+: правая колонка grid (1/3) в `GAME_STAFF_SHELL_CLASS`. Панель прижата вправо и шире
          // схлопнутой колонки, поэтому при раскрытии grid она «выезжает» справа, а не сжимается.
          "md:static md:z-auto md:h-full md:max-h-none md:w-auto md:max-w-none md:min-w-0 md:flex-row md:justify-end md:pt-1 md:pr-4 md:pb-4 md:duration-500",
          !showDataPointsLeader && "md:translate-x-8",
        )}
        role="presentation"
      >
        <section
          className="glass-start-liquid-palette flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border-2 border-black/80 p-2 shadow-[6px_6px_0_0_#0a0c0b] md:w-[calc(100vw/3-1rem)] md:flex-none md:shrink-0 md:p-3"
          role="region"
          aria-labelledby="data-points-leader-title"
          onKeyDown={(e) => e.stopPropagation()}
        >
          <header className="flex shrink-0 flex-row items-center justify-between py-1.5">
            <h3
              id="data-points-leader-title"
              className="flex min-w-0 items-center gap-2 truncate text-sm font-semibold text-white lg:text-base"
            >
              <span className="truncate">Таблица лидеров</span>
              {isBackgroundRefreshing && (
                <span
                  className="inline-flex size-1.5 shrink-0 rounded-sm bg-(--accent-orb) outline outline-1 outline-black/80"
                  aria-label="Обновляем таблицу лидеров"
                  title="Обновляем таблицу лидеров"
                />
              )}
            </h3>
            <div className={cn("flex w-fit flex-row items-center gap-1", styles.buttonsPointsLeader)} onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex items-center justify-center"
                aria-label="Скрыть таблицу лидеров"
              >
                <ChevronRightIcon className="hidden size-5 md:block" aria-hidden />
                <XIcon className="size-5 md:hidden" aria-hidden />
              </button>
            </div>
          </header>
          <div className="mt-1 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain pt-1.5 pr-1 [-webkit-overflow-scrolling:touch]">
            <div className="relative">
              <ul ref={leaderboardListRef} className={cn("flex flex-col gap-1", pairLinks.length > 0 && "pl-4")}>
                {sortedData.map((item, index) => {
                  const rank = index + 1
                  const isPrizePlace = prizes.includes(rank)
                  const tgKey = normalizeTelegramId(item.telegram_id)
                  const answerOrder = Number.isFinite(tgKey) ? answerOrderByTelegramId.get(tgKey) : undefined
                  const answerEntriesByIndex = Number.isFinite(tgKey) ? answerEntriesByTelegramId.get(tgKey) : undefined
                  const team = Number.isFinite(tgKey) ? teamOfMember(teamsState?.teams, tgKey) : undefined
                  const partnerId = partnerTelegramId(team, tgKey)
                  return (
                    <UserPointsLeaderItem
                      key={item.telegram_id}
                      telegram_id={item.telegram_id}
                      tgId={tgId}
                      points={reportUserTotalPoints(item)}
                      rank={rank}
                      rank_delta={item.rank_delta}
                      points_delta={item.points_delta}
                      isPrizePlace={isPrizePlace}
                      answerOrder={answerOrder}
                      isQuestionEnded={isQuestionEnded}
                      elementAvatarId={elementAvatarId}
                      totalQuestions={totalQuestions}
                      activeIndex={activeIndex}
                      answerEntriesByIndex={answerEntriesByIndex}
                      pairColor={team ? pairColor(team.id) : undefined}
                      partnerTelegramId={partnerId}
                    />
                  )
                })}
                {!sortedData.length ? (
                  <li className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/65">Нет участников</li>
                ) : null}
                <li className="spacer-bottom-next hidden md:block" aria-hidden />
              </ul>
              <PairBezierOverlay pairs={pairLinks} orientation="vertical" />
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

DataPointsLeader.displayName = "DataPointsLeader"
export default DataPointsLeader
