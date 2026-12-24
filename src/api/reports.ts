import getApiHeaders from "./api-headers"
import { ApiRequestError } from "./errors"
import { reportPath } from "./report-path"
import { api } from "./instance"
import type { IElementEffect } from "@/interface/element-effect"
import type { IQuiz } from "@/interface/quiz"
import type { IReport } from "@/interface/report"
import type { IAnswer } from "@/interface/answer"
import type { IQuestion } from "@/interface/question"
import type { ICharacterAward } from "@/api/characters"
import type { EReportStatus } from "@/enum/report"
import { normalizeActiveIndexSnapshot } from "@/lib/normalize-active-index"

/** Ответ `GET /report/{report_id}` — см. docs/API.md. `element_avatar_id` заполняется после перехода в `START`. */
export type IReportByIdResponse = Omit<IReport, "quiz"> & {
  quiz: IQuiz | null
  questions?: IQuestion[]
}

/** Ответ `GET /report/{report_id}/active-index` — снимок активного вопроса и индекса. */
export interface IReportActiveIndexResponse {
  /** Вопрос активного индекса; `bonuses` — `string[]` или ключ отсутствует, если бонусов нет. */
  question: IQuestion
  answers: IAnswer[]
  start: unknown
  status: EReportStatus
  end: unknown
  active_index: number
}

export const postReport = async (quizId: string) => {
  return api.post("/report/create", { quiz_id: quizId }, { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return res.data as IReport
    throw new Error("Failed to post report")
  })
}

export const updateToStartReport = async (reportId: string | number) => {
  return api
    .post(reportPath(reportId, "start"), undefined, {
      headers: getApiHeaders(),
    })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IReport
      throw new Error("Failed to update report to start")
    })
}

/** Ответ `PATCH /report/{report_id}/prizes` — см. docs/API.md (ведущий = админ). */
export interface IReportPrizesPatchResponse {
  id: number
  prizes: number[]
}

export const patchReportPrizes = async (reportId: string | number, prizes: number[]) => {
  return api.patch(reportPath(reportId, "prizes"), { prizes }, { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return res.data as IReportPrizesPatchResponse
    throw new Error("Failed to update report prizes")
  })
}

export const nextQuestion = async (reportId: string) => {
  return api
    .patch(reportPath(reportId, "next-question"), undefined, {
      headers: getApiHeaders(),
    })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as unknown
      throw new Error("Failed to next question")
    })
}

export const getRepostById = async (reportId: string) => {
  return api.get(reportPath(reportId), { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return res.data as IReportByIdResponse
    throw new Error("Failed to get report by id")
  })
}

export const getReports = async () => {
  return api
    .get("/reports", {
      headers: getApiHeaders(),
    })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IReport[]
      throw new Error("Failed to get reports")
    })
}

export const getActiveIndexQuestion = async (report: string) => {
  return api.get(reportPath(report, "active-index"), { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return normalizeActiveIndexSnapshot(res.data as IReportActiveIndexResponse)
    throw new Error("Failed to get active index question")
  })
}

export const getReportById = async (reportId: string) => {
  return api.get(reportPath(reportId), { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return res.data as IReportByIdResponse
    throw new Error("Failed to get report")
  })
}

export const deleteReport = async (reportId: string | number) => {
  return api.delete(reportPath(reportId), { headers: getApiHeaders() }).then((res) => {
    if (res.status === 204 || (res.status >= 200 && res.status < 300)) return
    throw new Error("Failed to delete report")
  })
}

export const getReportByCode = async (code: string) => {
  return api.get(`/report`, { params: { code }, headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return res.data as IReport
    const data = res.data as unknown
    const message =
      typeof data === "string"
        ? data
        : data && typeof data === "object"
          ? (data as { message?: unknown }).message && typeof (data as { message?: unknown }).message === "string"
            ? (data as { message: string }).message
            : (data as { error?: unknown }).error && typeof (data as { error?: unknown }).error === "string"
              ? (data as { error: string }).error
              : (data as { detail?: unknown }).detail && typeof (data as { detail?: unknown }).detail === "string"
                ? (data as { detail: string }).detail
                : undefined
          : undefined

    const err = new Error(message ?? "Не удалось получить квиз по коду")
    ;(err as any).status = res.status
    ;(err as any).data = data
    throw err
  })
}

export const addMemberToReport = async (reportId: string | number) => {
  return api.patch(reportPath(reportId, "add"), undefined, { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return res.data as IReport
    throw new Error("Failed to add member to report")
  })
}

interface IAnswerQuestion {
  index: number
  questionId: string
  answerId: string
}

/** Ответ `PATCH /report/{report_id}/answer` (см. docs/API.md). */
export interface IReportAnswerPatchResponse {
  id?: number
  active_index?: number
  is_right?: boolean
  /** Текущая мана после ответа. */
  mana?: number
  mana_max?: number
  /** Прирост маны за этот ответ (если был). */
  mana_gained?: number
  /** Идемпотентный повтор того же ответа. */
  already_answered?: boolean
  /** Принятый вариант ответа. */
  accepted_answer_id?: string
  /** Эффекты стихии сразу после ответа (жар, искра, streak и т.д.). */
  element_effects?: IElementEffect[]
  /** Эффекты активированной одноразовой способности. */
  skill_effects?: ISkillEffect[]
  /** Вариант напарника, если оба уже ответили на этот вопрос. */
  partner_answer_id?: string
}

export const answerQuestion = async (reportId: string, data: IAnswerQuestion) => {
  return api
    .patch(
      reportPath(reportId, "answer"),
      { index: data.index, question_id: data.questionId, answer_id: data.answerId },
      { headers: getApiHeaders() },
    )
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IReportAnswerPatchResponse
      const body = res.data as { code?: unknown; message?: unknown } | undefined
      const message = typeof body?.message === "string" && body.message.trim() ? body.message : "Не удалось отправить ответ"
      const code = typeof body?.code === "string" ? body.code : undefined
      throw new ApiRequestError(message, res.status, code)
    })
}

/** Ответ `GET /report/{report_id}/pair-answer` — вариант напарника, когда ответили оба. */
export interface IPairAnswer {
  partner_telegram_id: number | null
  answer_id: string | null
}

export const getPairAnswer = async (reportId: string, index: number) => {
  return api.get(reportPath(reportId, "pair-answer"), { params: { index }, headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) {
      const body = res.data as { partner_telegram_id?: unknown; answer_id?: unknown }
      const partner = typeof body?.partner_telegram_id === "number" ? body.partner_telegram_id : null
      const answerId = typeof body?.answer_id === "string" && body.answer_id.trim() ? body.answer_id : null
      return { partner_telegram_id: partner, answer_id: answerId } satisfies IPairAnswer
    }
    throw new Error("Failed to get pair answer")
  })
}

export type SkillId =
  | "BOOST"
  | "SHIELD"
  | "THIEF"
  | "GAMBIT"
  | "TIDE"
  | "FOG"
  | "ELEM_FIRE"
  | "ELEM_WATER"
  | "ELEM_AIR"
  | "ELEM_EARTH"
  | "ULT_FIRE"
  | "ULT_WATER"
  | "ULT_EARTH"
  | "ULT_AIR"

export type SkillStatus = "available" | "active" | "used" | "locked"

export interface ISkillState {
  id: SkillId
  title: string
  status: SkillStatus
  active_index?: number
  used_at_index?: number
  /** Эффективная стоимость маны (с эскалацией +8% × skill_casts). */
  mana_cost?: number
  /** Способность в резонансе со стихией игрока (см. docs/API.md «Резонансы»). */
  resonance?: boolean
  /** Стихийный 4-й слот. До третьего вопроса статус `locked`. */
  is_elemental?: boolean
  /** Ульта 10 уровня. Закрытая тоже приходит, со статусом `locked`. */
  is_ultimate?: boolean
  element?: "FIRE" | "WATER" | "EARTH" | "AIR"
}

export type ElementPhase = "FIRE" | "WATER" | "EARTH" | "AIR"

/** Персональные стихийные состояния на активном вопросе (`my-skills.element_state`). */
export interface IElementState {
  fire_burning: boolean
  earth_monolith: boolean
  avatar_phase: ElementPhase | null
  /** Режим «Плотный хвост»: шансовые штрафы стихий отключены. */
  comeback_active?: boolean
}

export interface ISkillEffect {
  id:
    | "skill_boost"
    | "skill_shield"
    | "skill_shield_bonus"
    | "skill_thief_gain"
    | "skill_thief_loss"
    | "skill_thief_blocked"
    | "skill_thief_empty"
    | "skill_gambit"
    | "skill_tide"
    | "skill_fog"
    | "skill_fog_cast"
    | "skill_inferno"
    | "skill_tidal"
    | "skill_whirlwind"
    | "skill_stalwart"
    | "skill_boost_resonance"
    | "earth_firmness"
    | "earth_shield_refund"
  title: string
  points: number
  status?: string
  source_telegram_id?: string
  /** Цель PvP-эффекта (например `skill_fog_cast`). */
  target_telegram_id?: string
}

export interface IReportMySkillsResponse {
  telegram_id: string
  active_index: number
  active_skill?: SkillId
  /** Текущая мана в матче. */
  mana?: number
  /** Потолок маны. */
  mana_max?: number
  /** Сколько способностей уже использовано (эскалация цены). */
  skill_casts?: number
  skills: ISkillState[]
  element_state?: IElementState
  /** Лестница редкости стихии матча (из снимка character_levels, без БД). */
  element_diversity?: {
    percent: number
    lucky_bonus: number
    element: string
    counts: Partial<Record<"FIRE" | "WATER" | "EARTH" | "AIR", number>>
  }
  visible_answer_ids?: string[]
}

export interface IActivateReportSkillResponse {
  skill_id: SkillId
  active_index: number
  activated_at: string
  mana?: number
  mana_max?: number
  skill_casts?: number
  target_telegram_id?: string
  /** FOG аватара (резонанс): обе цели тумана. */
  target_telegram_ids?: string[]
  skill_effects?: ISkillEffect[]
  skills: ISkillState[]
  visible_answer_ids?: string[]
}

export const getReportMySkills = async (reportId: string | number) => {
  return api.get(reportPath(reportId, "my-skills"), { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return res.data as IReportMySkillsResponse
    throw new Error("Не удалось загрузить способности")
  })
}

export const activateReportSkill = async (
  reportId: string | number,
  data: { skillId: SkillId; index: number; questionId: string },
) => {
  return api
    .post(
      reportPath(reportId, "skill"),
      { skill_id: data.skillId, index: data.index, question_id: data.questionId },
      { headers: getApiHeaders() },
    )
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IActivateReportSkillResponse
      const body = res.data as { code?: unknown; message?: unknown } | undefined
      const message = typeof body?.message === "string" && body.message.trim() ? body.message : "Не удалось активировать способность"
      const code = typeof body?.code === "string" ? body.code : undefined
      throw new ApiRequestError(message, res.status, code)
    })
}

/** Состояние окна подтверждения участия (`POST /report/{id}/confirm`, `GET /report/{id}/checking`) — см. docs/API.md. */
export interface IReportCheckingState {
  id: number
  status: EReportStatus
  /** Только в `GET /checking`: `true`, если окно сейчас открыто в памяти сервера. */
  active?: boolean
  /** `telegram_id[]` уже подтвердивших участие, в порядке нажатия. У наблюдателя в ответе `POST /confirm` приходит `false`. */
  confirmed: number[] | false
  confirmed_count?: number
  participants_total?: number
  /** Только в ответе `POST /confirm` для наблюдателя. */
  role?: "observer"
}

/** Подтвердить участие в фазе `CHECKING` (кнопка «Участвую»). Пустой POST, `telegram_id` берётся из JWT. */
export const confirmReportParticipation = async (reportId: string | number) => {
  return api
    .post(reportPath(reportId, "confirm"), undefined, {
      headers: getApiHeaders(),
    })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IReportCheckingState
      const body = res.data as { code?: unknown; message?: unknown } | undefined
      const message = typeof body?.message === "string" && body.message.trim() ? body.message : "Не удалось подтвердить участие"
      const code = typeof body?.code === "string" ? body.code : undefined
      throw new ApiRequestError(message, res.status, code)
    })
}

/** Текущее состояние окна подтверждения (для «догона» поздно подключившихся). */
export const getReportChecking = async (reportId: string | number) => {
  return api
    .get(reportPath(reportId, "checking"), {
      headers: getApiHeaders(),
    })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IReportCheckingState
      throw new Error("Failed to get report checking state")
    })
}

export const getReportUsers = async (reportId: string | number) => {
  return api.get(reportPath(reportId, "users"), { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300)
      return res.data as {
        users: number[]
        observers: number[]
      }
    throw new Error("Failed to get report users")
  })
}

/** Пара из двух игроков — `GET /report/{id}/teams` (docs/API.md). */
export interface ITeam {
  id: string
  members: number[]
  /** Сколько вопросов подряд оба ответили верно. Нет поля — ноль. */
  pair_streak?: number
}

/** Живая заявка в пару. История declined/cancelled клиенту не приходит. */
export interface ITeamInvite {
  id: string
  from: number
  to: number
  status: "pending" | "accepted" | "declined" | "cancelled"
  created_at?: string
}

export interface IReportTeams {
  teams: ITeam[]
  invites: ITeamInvite[]
}

function teamError(res: { status: number; data: unknown }, fallback: string): never {
  const body = res.data as { code?: unknown; message?: unknown } | undefined
  const message = typeof body?.message === "string" && body.message.trim() ? body.message : fallback
  const code = typeof body?.code === "string" ? body.code : undefined
  throw new ApiRequestError(message, res.status, code)
}

export const getReportTeams = async (reportId: string | number) => {
  return api.get(reportPath(reportId, "teams"), { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) {
      const data = res.data as Partial<IReportTeams>
      return {
        teams: Array.isArray(data.teams) ? data.teams : [],
        invites: Array.isArray(data.invites) ? data.invites : [],
      } satisfies IReportTeams
    }
    return teamError(res, "Не удалось загрузить команды")
  })
}

export const postTeamInvite = async (reportId: string | number, to: number) => {
  return api.post(reportPath(reportId, "team-invites"), { to }, { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return res.data as { invite?: ITeamInvite; team?: ITeam }
    return teamError(res, "Не удалось отправить заявку")
  })
}

export const acceptTeamInvite = async (reportId: string | number, inviteId: string) => {
  return api.post(reportPath(reportId, `team-invites/${inviteId}/accept`), undefined, { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return res.data as { team?: ITeam }
    return teamError(res, "Не удалось принять заявку")
  })
}

export const declineTeamInvite = async (reportId: string | number, inviteId: string) => {
  return api.post(reportPath(reportId, `team-invites/${inviteId}/decline`), undefined, { headers: getApiHeaders() }).then((res) => {
    if (res.status === 204 || (res.status >= 200 && res.status < 300)) return
    return teamError(res, "Не удалось отклонить заявку")
  })
}

export const revokeTeamInvite = async (reportId: string | number, inviteId: string) => {
  return api.delete(reportPath(reportId, `team-invites/${inviteId}`), { headers: getApiHeaders() }).then((res) => {
    if (res.status === 204 || (res.status >= 200 && res.status < 300)) return
    return teamError(res, "Не удалось отозвать заявку")
  })
}

export const leaveTeam = async (reportId: string | number, teamId: string) => {
  return api.delete(reportPath(reportId, `teams/${teamId}`), { headers: getApiHeaders() }).then((res) => {
    if (res.status === 204 || (res.status >= 200 && res.status < 300)) return
    return teamError(res, "Не удалось выйти из пары")
  })
}

/** Исключить участника из `reports.users` (см. `DELETE /report/{report_id}/users/{telegram_id}` в docs/API.md). */
export const removeUserFromReportUsers = async (reportId: string | number, targetTelegramId: string | number) => {
  return api.delete(reportPath(reportId, `users/${targetTelegramId}`), { headers: getApiHeaders() }).then((res) => {
    if (res.status === 204 || (res.status >= 200 && res.status < 300)) return
    throw new Error("Failed to remove user from report")
  })
}

export const moveToObservers = async (reportId: string | number) => {
  return api
    .patch(reportPath(reportId, "move-to-observers"), undefined, {
      headers: getApiHeaders(),
    })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as { id: number }
      const body = res.data as { code?: unknown; message?: unknown } | undefined
      const message = typeof body?.message === "string" && body.message.trim() ? body.message : "Не удалось перевести в наблюдатели"
      const code = typeof body?.code === "string" ? body.code : undefined
      throw new ApiRequestError(message, res.status, code)
    })
}

type ReportMyRole = "user" | "observer"

interface IReportMyRoleResponse {
  report_id: number
  status: string
  role: ReportMyRole
}

export const getReportMyRole = async (reportId: string | number) => {
  return api
    .get(reportPath(reportId, "my-role"), {
      headers: getApiHeaders(),
    })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IReportMyRoleResponse
      const body = res.data as { code?: unknown; message?: unknown } | undefined
      const message =
        typeof body?.message === "string" && body.message.trim()
          ? body.message
          : res.status === 403
            ? "Нет прав"
            : "Не удалось загрузить роль"
      const code = typeof body?.code === "string" ? body.code : undefined
      throw new ApiRequestError(message, res.status, code)
    })
}

/** Результат по одному вопросу в отчёте (см. API «report-my-score» / «report-user-points»). */
export interface IReportQuestionScore {
  index: number
  question_id: string
  answered: boolean
  points?: number
  is_right?: boolean
  /** Пропуск / воздержание (`users_answers.abstained`); после END может быть `true` при `is_right: false`. */
  abstained?: boolean
  /** Итог за вопрос (`points_awarded`); может быть отрицательным из-за недостатков стихии. */
  /** Текст вопроса (если отдаёт API) */
  title?: string
  /** Метка стихии вопроса из снимка квиза. Нет ключа — метки не было. */
  element?: "FIRE" | "WATER" | "EARTH" | "AIR" | null
  /** Разбивка очков по эффектам стихии за вопрос — см. docs/API.md. */
  element_effects?: IElementEffect[]
  /** Сплит пары после личного итога. Не входит в `element_effects`. */
  team_effects?: IElementEffect[]
}

/** Звание матча — id константы (`docs/API.md`, `titles`). Подпись берётся из каталога на клиенте. */
export interface IMatchTitle {
  id: string
}

export interface IReportUserPoints {
  telegram_id: string | number
  /** Итоговые очки за квиз (приоритет над `points`); могут быть отрицательными из-за недостатков стихий. */
  total_points?: number
  rank?: number
  /** Изменение места относительно предыдущего раунда: prev_rank - current_rank */
  rank_delta?: number
  /** Очки, полученные/потерянные за сравниваемый раунд (может быть отрицательным). */
  points_delta?: number
  points?: number
  questions?: IReportQuestionScore[]
  /** Звания матча. Пустой массив, если званий нет или матч ещё не завершён. */
  titles?: IMatchTitle[]
  /** Опыт персонажа за этот матч. `null`, пока игра не завершена. */
  character_award?: ICharacterAward | null
}

export function reportUserTotalPoints(item: Pick<IReportUserPoints, "points" | "total_points">): number {
  return item?.total_points ?? item?.points ?? 0
}

export const getReportUserPoints = async (reportId: string | number) => {
  return api
    .get(reportPath(reportId, "user-points"), {
      headers: getApiHeaders(),
    })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IReportUserPoints[]
      throw new Error("Failed to get report user points")
    })
}

/** Участник в bucket ответов — `answers-correct` / `question-answer-counts` (docs/API.md). */
export interface IAnswerUserEntry {
  telegram_id: number
  /** Итог за вопрос (`points_awarded`); может быть отрицательным. */
  score: number
}

/** Категория ответов с числом и списком участников — `answers-correct` / buckets (docs/API.md). */
export interface IAnswerUsersBucket {
  count: number
  users: IAnswerUserEntry[]
}

/** Статистика ответов по вопросу — `GET /reports/{report_id}/answers-correct?index=<n>` (docs/API.md). */
export interface IReportAnswersCorrect {
  participants_total: number
  right: IAnswerUsersBucket
  wrong: IAnswerUsersBucket
  abstained: IAnswerUsersBucket
}

export const getReportsAnswersCorrect = async (reportId: string | number, index: number) => {
  return api
    .get(`/reports/${reportId}/answers-correct`, {
      params: {
        index: index,
      },
      headers: getApiHeaders(),
    })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IReportAnswersCorrect
      throw new Error("Failed to get report answers correct")
    })
}

/** Элемент сводки — `GET /report/{id}/questions-outcome-stats` (docs/API.md). */
export interface IQuestionOutcomeStat {
  index: number
  question_id: string
  title?: string
  element?: "FIRE" | "WATER" | "EARTH" | "AIR" | null
  participants_total: number
  right: IAnswerUsersBucket
  wrong: IAnswerUsersBucket
  abstained: IAnswerUsersBucket
  right_pct: number
  wrong_pct: number
  abstained_pct: number
}

export interface IReportQuestionsOutcomeStats {
  questions: IQuestionOutcomeStat[]
}

/** Сводка по всем END-вопросам: title, %, списки игроков (admin/manager). */
export const getReportQuestionsOutcomeStats = async (reportId: string | number) => {
  return api.get(reportPath(reportId, "questions-outcome-stats"), { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) {
      const data = res.data as Partial<IReportQuestionsOutcomeStats>
      return {
        questions: Array.isArray(data.questions) ? data.questions : [],
      } satisfies IReportQuestionsOutcomeStats
    }
    const body = res.data as { code?: unknown; message?: unknown } | undefined
    const message =
      typeof body?.message === "string" && body.message.trim()
        ? body.message
        : "Не удалось загрузить статистику по вопросам"
    const code = typeof body?.code === "string" ? body.code : undefined
    throw new ApiRequestError(message, res.status, code)
  })
}

export interface IReportQuestionAnswerCounts {
  question_id: string
  responses: {
    answer_id: string
    count: number
    users: IAnswerUserEntry[]
  }[]
  participants_total: number
}

export const getReportsAnswersCorrectCounts = async (reportId: string | number, index: number) => {
  return api
    .get(reportPath(reportId, "question-answer-counts"), {
      params: {
        index: index,
      },
      headers: getApiHeaders(),
    })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IReportQuestionAnswerCounts
      throw new Error("Failed to get report answers correct counts")
    })
}

export const reportMyScore = async (reportId: string | number) => {
  return api
    .get(reportPath(reportId, "my-score"), {
      headers: getApiHeaders(),
    })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IReportUserPoints | number
      throw new Error("Failed to get report my score")
    })
}

/** Статистика участника по отчёту (админ/менеджер); структура как у `report-my-score`. */
export const reportUserScore = async (reportId: string | number, targetTelegramId: string | number) => {
  return api
    .get(reportPath(reportId, `user-score/${targetTelegramId}`), {
      headers: getApiHeaders(),
    })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IReportUserPoints
      const body = res.data as { code?: unknown; message?: unknown } | undefined
      const message = typeof body?.message === "string" && body.message.trim() ? body.message : "Не удалось загрузить статистику"
      const code = typeof body?.code === "string" ? body.code : undefined
      throw new ApiRequestError(message, res.status, code)
    })
}

export interface IPrizesUsers {
  telegram_id: number
  place: number
  points: number
  /** Для случайного приза в конце игры — `place: 0` и `is_random: true` (см. docs/API.md). */
  is_random: boolean
}

function normalizePrizesUsers(raw: unknown): IPrizesUsers[] {
  if (!Array.isArray(raw)) return []

  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null
      const row = item as Record<string, unknown>
      const telegram_id = Number(row.telegram_id)
      const place = Number(row.place ?? row.prize)
      const points = Number(row.points)
      const is_random = Boolean(row.is_random ?? row.isRandom ?? false)
      if (!Number.isFinite(telegram_id) || !Number.isFinite(place) || !Number.isFinite(points)) return null
      return { telegram_id, place, points, is_random }
    })
    .filter((item): item is IPrizesUsers => item != null)
}

export const getReportPrizesUsers = async (reportId: string | number) => {
  return api.get(reportPath(reportId, "prizes-users"), { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return normalizePrizesUsers(res.data)
    const body = res.data as { code?: unknown; message?: unknown } | undefined
    const message = typeof body?.message === "string" && body.message.trim() ? body.message : "Не удалось загрузить список игроков"
    const code = typeof body?.code === "string" ? body.code : undefined
    throw new ApiRequestError(message, res.status, code)
  })
}

export enum EReportMyPassedQuestionsResult {
  CORRECT = "correct",
  WRONG = "wrong",
  SKIPPED = "skipped",
}

export interface IReportMyPassedQuestions {
  telegram_id: number
  count: number
  passed: {
    index: number
    question_id: string
    result: EReportMyPassedQuestionsResult
    answer_status: "Верно" | "Не верно" | "Воздержался (пропустил)"
    /** Для пропуска после END всегда `false` (экономически = ошибка). */
    is_right: boolean
    points: number
    element_effects?: IElementEffect[]
  }[]
}

export const getReportMyPassedQuestions = async (reportId: string | number) => {
  return api.get(reportPath(reportId, "my-passed-questions"), { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return res.data as IReportMyPassedQuestions
    const body = res.data as { code?: unknown; message?: unknown } | undefined
    const message =
      typeof body?.message === "string" && body.message.trim() ? body.message : "Не удалось загрузить список пройденных вопросов"
    const code = typeof body?.code === "string" ? body.code : undefined
    throw new ApiRequestError(message, res.status, code)
  })
}

/**
 * Статус ответа участника по вопросу — `GET /report/{id}/users-answers-status` (docs/API.md).
 * `waiting` только на фронте: вопрос ещё не `END` / нет ключа в матрице.
 */
export enum EUsersAnswerStatus {
  CORRECT = "correct",
  WRONG = "wrong",
  SKIPPED = "skipped",
  WAITING = "waiting",
}

/** Значения, которые реально отдаёт бэкенд (без `waiting`). */
export type TUsersAnswerStatusFromApi =
  | EUsersAnswerStatus.CORRECT
  | EUsersAnswerStatus.WRONG
  | EUsersAnswerStatus.SKIPPED

/** Запись по одному закрытому вопросу: результат и начисленные очки (`points_awarded`). */
export interface IUsersAnswerStatusEntry {
  result: TUsersAnswerStatusFromApi
  /** Итоговые очки за вопрос; может быть отрицательным. */
  points: number
}

/** Матрица `{ [telegram_id]: { [index]: { result, points } } }`. */
export type IReportUsersAnswersStatus = Record<string, Record<string, IUsersAnswerStatusEntry>>

const API_ANSWER_STATUSES = new Set<string>([
  EUsersAnswerStatus.CORRECT,
  EUsersAnswerStatus.WRONG,
  EUsersAnswerStatus.SKIPPED,
])

function normalizeUsersAnswersStatus(raw: unknown): IReportUsersAnswersStatus {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {}

  const result: IReportUsersAnswersStatus = {}
  for (const [telegramId, byIndex] of Object.entries(raw as Record<string, unknown>)) {
    if (!byIndex || typeof byIndex !== "object" || Array.isArray(byIndex)) {
      result[telegramId] = {}
      continue
    }
    const row: Record<string, IUsersAnswerStatusEntry> = {}
    for (const [indexKey, value] of Object.entries(byIndex as Record<string, unknown>)) {
      // Новый формат: объект `{ result, points }`.
      if (value && typeof value === "object" && !Array.isArray(value)) {
        const obj = value as Record<string, unknown>
        const resultStatus =
          typeof obj.result === "string" && API_ANSWER_STATUSES.has(obj.result)
            ? obj.result
            : undefined
        if (!resultStatus) continue

        const points =
          typeof obj.points === "number" && Number.isFinite(obj.points) ? obj.points : 0
        row[indexKey] = { result: resultStatus as TUsersAnswerStatusFromApi, points }
      } else if (typeof value === "string" && API_ANSWER_STATUSES.has(value)) {
        // Старый формат: строка результата. Очков нет — показываем 0.
        row[indexKey] = { result: value as TUsersAnswerStatusFromApi, points: 0 }
      }
    }
    result[telegramId] = row
  }
  return result
}

/** Матрица статусов ответов всех участников по закрытым вопросам (admin/manager). */
export const getReportUsersAnswersStatus = async (reportId: string | number) => {
  return api.get(reportPath(reportId, "users-answers-status"), { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return normalizeUsersAnswersStatus(res.data)
    const body = res.data as { code?: unknown; message?: unknown } | undefined
    const message =
      typeof body?.message === "string" && body.message.trim() ? body.message : "Не удалось загрузить статусы ответов"
    const code = typeof body?.code === "string" ? body.code : undefined
    throw new ApiRequestError(message, res.status, code)
  })
}

/** Элемент списка завершённых игр — `GET /my-games` (docs/API.md). */
export interface IMyGame {
  id: number
  created_at: string
  quiz: {
    id: string
    name: string
    imageUrl: string | null
  } | null
  /** Звания вызывающего в этой игре. */
  titles?: IMatchTitle[]
}

/** Накопленное звание — `GET /my-titles` (docs/API.md). Подпись — из каталога по `id`. */
export interface IMyTitle {
  id: string
  count: number
  first_earned_at: string
  last_earned_at: string
}

/** Звания текущего пользователя. Пустой массив, если ещё ничего не получено. */
export const getMyTitles = async () => {
  return api.get("/my-titles", { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300 && Array.isArray(res.data)) return res.data as IMyTitle[]
    throw new Error("Failed to get my titles")
  })
}

/** Список до 10 последних завершённых игр текущего пользователя. */
export const getMyGames = async () => {
  return api.get("/my-games", { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return res.data as IMyGame[]
    throw new Error("Failed to get my games")
  })
}

/** Результат квиза из снимка — поле `quiz` в `GET /report/{id}/my-game-result`. */
export interface IMyGameResultQuiz {
  uuid: string
  name: string
  description: string
  image_url: string | null
}

/** Результат вопроса в `GET /report/{id}/my-game-result`. */
export interface IMyGameResultQuestion {
  index: number
  question_id: string
  title?: string
  /** Метка стихии вопроса из снимка квиза. Нет ключа — метки не было. */
  element?: "FIRE" | "WATER" | "EARTH" | "AIR" | null
  answered: boolean
  points: number
  is_right: boolean | null
  element_effects?: IElementEffect[]
  team_effects?: IElementEffect[]
}

/** Ответ `GET /report/{report_id}/my-game-result` (docs/API.md). */
export interface IMyGameResult {
  telegram_id: string
  total_points: number
  rank: number
  titles?: IMatchTitle[]
  character_award?: ICharacterAward | null
  quiz: IMyGameResultQuiz | null
  questions: IMyGameResultQuestion[]
}

/** Подробный результат завершённой игры для текущего участника. */
export const getMyGameResult = async (reportId: string | number) => {
  return api.get(reportPath(reportId, "my-game-result"), { headers: getApiHeaders() }).then((res) => {
    if (res.status >= 200 && res.status < 300) return res.data as IMyGameResult
    const body = res.data as { code?: unknown; message?: unknown } | undefined
    const message = typeof body?.message === "string" && body.message.trim() ? body.message : "Не удалось загрузить результат игры"
    const code = typeof body?.code === "string" ? body.code : undefined
    throw new ApiRequestError(message, res.status, code)
  })
}

/** Ответ `POST /report/{report_id}/share-message` — id подготовленного сообщения для `WebApp.shareMessage`. */
export interface IReportShareMessageResponse {
  id: string
  expiration_date: number
}

/**
 * Готовит на бэкенде inline-сообщение-приглашение (Bot API `savePreparedInlineMessage`).
 * `photoUrl` — публичный https JPEG для превью; без него уходит текстовое сообщение.
 */
export const postReportShareMessage = async (reportId: string | number, photoUrl?: string) => {
  return api
    .post(reportPath(reportId, "share-message"), photoUrl ? { photo_url: photoUrl } : {}, { headers: getApiHeaders() })
    .then((res) => {
      if (res.status >= 200 && res.status < 300) return res.data as IReportShareMessageResponse
      throw new Error("Failed to prepare share message")
    })
}
