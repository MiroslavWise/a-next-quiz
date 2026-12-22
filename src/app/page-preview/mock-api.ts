/**
 * Моки API и Socket.IO для /page-preview: экраны игры рендерятся настоящими компонентами,
 * но наружу не уходит ни один запрос — `fetch` и `WebSocket` подменяются в браузере.
 */
import { API_URL } from "@/api/instance"

export type PreviewPhase = "waiting" | "checking" | "start" | "game" | "end"
export type PreviewRole = "player" | "leader" | "observer"

export interface PreviewConfig {
  phase: PreviewPhase
  role: PreviewRole
  /** Число вариантов ответа (2…6). */
  answers: number
  image: boolean
  /** Статус активного вопроса: идёт сбор ответов или вопрос закрыт. */
  questionStatus: "GAME" | "END"
  longTitle: boolean
}

export const PREVIEW_REPORT_ID = "preview"
export const PREVIEW_ME = 1001
const LEADER_ID = 9000
const PLAYERS = [1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008]
const NAMES = ["Аня", "Борис", "Вика", "Гоша", "Даша", "Егор", "Женя", "Зоя"]
const AVATARS = ["Andrea", "Brian", "Brooklynn", "Andrea", "Brian", "Brooklynn", "Andrea", "Brian"]
const ELEMENTS = ["FIRE", "WATER", "EARTH", "AIR", "FIRE", "WATER", "EARTH", "AIR"] as const
const ANSWER_TEXTS = ["Юрий Гагарин", "Алексей Леонов", "Валентина Терешкова", "Герман Титов", "Сергей Королёв", "Константин Циолковский"]
const QUESTION_COUNT = 10
const ACTIVE_INDEX = 3
const START_ISO = new Date().toISOString()

function b64url(obj: unknown): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
    .replace(/=+$/, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
}

/** Неподписанный JWT: фронт только декодирует payload. */
export function previewToken(role: PreviewRole): string {
  const now = Math.floor(Date.now() / 1000)
  const tgId = role === "leader" ? LEADER_ID : PREVIEW_ME
  return `${b64url({ alg: "none" })}.${b64url({
    exp: now + 3600,
    iat: now,
    is_admin: role !== "player",
    is_manager: false,
    ok: true,
    telegram_id: tgId,
  })}.preview`
}

export function previewTgId(role: PreviewRole): number {
  return role === "leader" ? LEADER_ID : PREVIEW_ME
}

function user(tg: number) {
  const i = Math.max(0, PLAYERS.indexOf(tg))
  return {
    created_at: START_ISO,
    first_name: NAMES[i] ?? "Ведущий",
    last_name: "",
    photo_url: "",
    pseudo: tg === LEADER_ID ? "Ведущий" : (NAMES[i] ?? `Игрок ${tg}`),
    telegram_id: tg,
    updated_at: START_ISO,
    username: `user${tg}`,
    avatar: `/avatars/lorelei/${AVATARS[i] ?? "Andrea"}.webp`,
    bg: "#c0aede",
    element: tg === LEADER_ID ? null : ELEMENTS[i],
  }
}

function questionTitle(cfg: PreviewConfig, index: number) {
  if (cfg.longTitle) {
    return "Кто стал первым человеком, совершившим выход в открытый космос, и в каком году это произошло во время полёта корабля «Восход-2»?"
  }
  return index === ACTIVE_INDEX ? "Кто первым вышел в открытый космос?" : `Вопрос №${index + 1}`
}

function question(cfg: PreviewConfig, index: number) {
  return {
    created_at: START_ISO,
    id: `q-${index}`,
    title: questionTitle(cfg, index),
    quizId: "quiz-preview",
    points: 1000,
    time: 30,
    bonuses: index === ACTIVE_INDEX ? ["ALL_ELEMENTS_BOOST"] : null,
    element: index === ACTIVE_INDEX ? "FIRE" : null,
    imageUrl: cfg.image && index === ACTIVE_INDEX ? "/og/game-mechanics.jpg" : null,
  }
}

function answers(cfg: PreviewConfig) {
  const n = Math.min(6, Math.max(2, cfg.answers))
  return Array.from({ length: n }, (_, i) => ({
    id: `a-${i}`,
    description: ANSWER_TEXTS[i]!,
    check: i === 1,
    questionId: `q-${ACTIVE_INDEX}`,
  }))
}

function reportStatus(phase: PreviewPhase) {
  return phase.toUpperCase()
}

function points(tg: number) {
  const i = PLAYERS.indexOf(tg)
  return 4200 - i * 430
}

function userPoints() {
  return PLAYERS.map((tg, i) => ({
    telegram_id: tg,
    total_points: points(tg),
    points: points(tg),
    rank: i + 1,
    rank_delta: i === 2 ? 1 : i === 1 ? -1 : 0,
    points_delta: 900 - i * 80,
    titles: [],
  }))
}

function mySkills() {
  const skill = (id: string, title: string, status: string, mana_cost: number, extra: object = {}) => ({
    id,
    title,
    status,
    mana_cost,
    ...extra,
  })
  return {
    telegram_id: String(PREVIEW_ME),
    active_index: ACTIVE_INDEX,
    mana: 640,
    mana_max: 1350,
    skill_casts: 1,
    element_state: { fire_burning: true, earth_monolith: false, avatar_phase: null, comeback_active: false },
    element_diversity: { percent: 3, lucky_bonus: 1, element: "FIRE", counts: { FIRE: 2, WATER: 2, EARTH: 2, AIR: 2 } },
    skills: [
      skill("BOOST", "Ускорение", "used", 337, { used_at_index: 1 }),
      skill("SHIELD", "Щит", "available", 337),
      skill("THIEF", "Вор", "available", 540),
      skill("GAMBIT", "Ставка", "available", 472),
      skill("TIDE", "Прилив", "available", 472),
      skill("FOG", "Туман", "available", 540),
      skill("ELEM_FIRE", "Инферно", "available", 675, { is_elemental: true, element: "FIRE" }),
      skill("ULT_FIRE", "Феникс", "locked", 1125, { is_ultimate: true, element: "FIRE" }),
    ],
  }
}

function passedQuestions() {
  return {
    telegram_id: PREVIEW_ME,
    count: ACTIVE_INDEX,
    passed: Array.from({ length: ACTIVE_INDEX }, (_, i) => ({
      index: i,
      question_id: `q-${i}`,
      result: i === 1 ? "WRONG" : "CORRECT",
      answer_status: i === 1 ? "Не верно" : "Верно",
      is_right: i !== 1,
      points: i === 1 ? -130 : 1150,
    })),
  }
}

function answerCounts(cfg: PreviewConfig) {
  return {
    question_id: `q-${ACTIVE_INDEX}`,
    participants_total: PLAYERS.length,
    responses: answers(cfg).map((a, i) => ({
      answer_id: a.id,
      count: i === 1 ? 4 : 1,
      users: PLAYERS.slice(0, i === 1 ? 4 : 1).map((tg) => ({ telegram_id: tg, score: i === 1 ? 1200 : -50 })),
    })),
  }
}

function rank() {
  return {
    telegram_id: String(PREVIEW_ME),
    total_points: points(PREVIEW_ME),
    rank: 1,
    points_to_prev: 0,
    streak: 3,
    streak_bonus_percent: 10,
    streak_bonus_points: 115,
    streak_bonus_index: ACTIVE_INDEX,
    lucky_bonus_points: 0,
    question_points: 1365,
    element_effects: [
      { id: "fire_speed", title: "Жар", points: 150 },
      { id: "fire_spark", title: "Искра", points: 100 },
      { id: "streak", title: "Серия", points: 115 },
    ],
    element_effects_index: ACTIVE_INDEX,
  }
}

function report(cfg: PreviewConfig) {
  return {
    id: 1,
    created_at: START_ISO,
    quiz_id: "quiz-preview",
    user_id: LEADER_ID,
    status: reportStatus(cfg.phase),
    code: "482913",
    prizes: [1, 2, 3],
    element_avatar_id: cfg.phase === "waiting" || cfg.phase === "checking" ? null : 1005,
    quiz: { id: "quiz-preview", name: "Космос и звёзды", imageUrl: null, description: "Превью квиза" },
    questions: Array.from({ length: QUESTION_COUNT }, (_, i) => question(cfg, i)),
    active_index: ACTIVE_INDEX,
    users: PLAYERS,
    observers: cfg.role === "observer" ? [PREVIEW_ME] : [],
  }
}

type Handler = (cfg: PreviewConfig, url: URL) => unknown

/** Маршруты API (путь без префикса API_URL). Порядок важен: первое совпадение. */
const ROUTES: [RegExp, Handler][] = [
  [
    /^\/report\/[^/]+\/active-index$/,
    (cfg) => ({
      question: question(cfg, ACTIVE_INDEX),
      answers: answers(cfg),
      start: START_ISO,
      status: cfg.questionStatus,
      end: cfg.questionStatus === "END" ? new Date().toISOString() : null,
      active_index: ACTIVE_INDEX,
    }),
  ],
  [
    /^\/report\/[^/]+\/my-role$/,
    (cfg) => ({ report_id: 1, status: reportStatus(cfg.phase), role: cfg.role === "observer" ? "observer" : "user" }),
  ],
  [/^\/report\/[^/]+\/users$/, (cfg) => ({ users: PLAYERS, observers: cfg.role === "observer" ? [PREVIEW_ME] : [] })],
  [/^\/report\/[^/]+\/observers$/, (cfg) => (cfg.role === "observer" ? [PREVIEW_ME] : [])],
  [/^\/report\/[^/]+\/my-skills$/, () => mySkills()],
  [/^\/report\/[^/]+\/my-rank$/, () => rank()],
  [/^\/report\/[^/]+\/teams$/, () => ({ teams: [], invites: [] })],
  [/^\/report\/[^/]+\/user-points$/, () => userPoints()],
  [/^\/report\/[^/]+\/my-passed-questions$/, () => passedQuestions()],
  [/^\/report\/[^/]+\/users-answers-status$/, () => ({})],
  [/^\/report\/[^/]+\/question-answer-counts$/, (cfg) => answerCounts(cfg)],
  [
    /^\/reports\/[^/]+\/answers-correct$/,
    () => ({
      participants_total: PLAYERS.length,
      right: { count: 4, users: PLAYERS.slice(0, 4).map((tg) => ({ telegram_id: tg, score: 1200 })) },
      wrong: { count: 3, users: PLAYERS.slice(4, 7).map((tg) => ({ telegram_id: tg, score: -50 })) },
      abstained: { count: 1, users: PLAYERS.slice(7).map((tg) => ({ telegram_id: tg, score: 0 })) },
    }),
  ],
  [/^\/report\/[^/]+\/questions-outcome-stats$/, () => ({ questions: [] })],
  [
    /^\/report\/[^/]+\/checking$/,
    () => ({
      id: 1,
      status: "CHECKING",
      active: true,
      confirmed: PLAYERS.slice(0, 5),
      confirmed_count: 5,
      participants_total: PLAYERS.length,
    }),
  ],
  [
    /^\/report\/[^/]+\/prizes-users$/,
    () => [
      { telegram_id: PLAYERS[0], place: 1, points: points(PLAYERS[0]!), is_random: false },
      { telegram_id: PLAYERS[1], place: 2, points: points(PLAYERS[1]!), is_random: false },
      { telegram_id: PLAYERS[2], place: 3, points: points(PLAYERS[2]!), is_random: false },
    ],
  ],
  [/^\/report\/[^/]+\/my-score$/, () => ({ ...userPoints()[0], questions: [] })],
  [/^\/report\/[^/]+\/pair-answer$/, () => ({ partner_telegram_id: null, answer_id: null })],
  [/^\/report\/[^/]+$/, (cfg) => report(cfg)],
  [/^\/user\/(\d+)$/, (_cfg, url) => user(Number(url.pathname.split("/").pop()))],
  [/^\/characters\/me$/, () => []],
]

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
}

let installed = false
let current: PreviewConfig | null = null

/** Ставит моки один раз; дальше меняется только конфиг. */
export function installPreviewMocks(cfg: PreviewConfig) {
  current = cfg
  if (installed || typeof window === "undefined") return
  installed = true

  const apiBase = API_URL.replace(/\/$/, "")
  const realFetch = window.fetch.bind(window)
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const href = typeof input === "string" ? input : input instanceof URL ? input.href : input.url
    if (!href.startsWith(apiBase)) return realFetch(input, init)
    const url = new URL(href)
    const method = (init?.method ?? "GET").toUpperCase()
    if (method !== "GET") return json({ ok: true })
    for (const [re, handler] of ROUTES) {
      if (re.test(url.pathname)) return json(handler(current!, url))
    }
    console.warn("[preview] unmocked", method, url.pathname + url.search)
    return json({})
  }
}
