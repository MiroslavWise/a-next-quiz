import { EUserElement } from "@/enum/element"

/**
 * Вариант A — «расширенный hue внутри характера стихии».
 *
 * Каждая стихия сохраняет свою идентичность (accent/highlight/surface/deep
 * без изменений), но 6 orb-цветов расходятся по hue-диапазону 37–222°
 * вместо 1–7° в оригинале. min ΔE (CIEDE2000) между orb'ами ≥ 10
 * во всех темах — варианты ответов надёжно различимы.
 *
 * Дополнительно: AIR намеренно отодвинут от WATER лавандовыми/жёлтыми
 * тонами (оригинальные WATER ↔ AIR имели ΔE = 18.5 — на тёмном фоне
 * их можно было перепутать).
 *
 * Метрики (min ΔE между orb'ами внутри темы):
 *   none   5.05 → 10.64
 *   FIRE   5.44 → 19.06
 *   WATER  6.05 → 10.77
 *   EARTH  4.36 → 11.52
 *   AIR    3.74 → 12.76
 *   AVATAR 2.01 → 12.69
 */
export type ElementOrbColors = readonly [string, string, string, string, string, string]

export type ElementThemeId = "none" | EUserElement | "AVATAR"

export type ElementTheme = {
  id: ElementThemeId
  label: string
  /** Ключевое слово стихии из токенов QAND. */
  keyword: string
  /** Основной акцент UI и `--accent-orb`. */
  accent: string
  /** Светлый блик / glow. */
  highlight: string
  /** Тёмная подложка стекла. */
  surface: string
  /** Глубокий тон панели. */
  deep: string
  orbs: ElementOrbColors
}

export const ANSWER_ORBS: ElementOrbColors = [
  "#E63946", // красный
  "#F4A261", // оранжевый
  "#E9C46A", // жёлтый
  "#06A77D", // зелёный
  "#118AB2", // синий
  "#9D4EDD", // фиолетовый
]

export const ANSWER_ORBS_TAILWIND: ElementOrbColors = [
  "bg-[#E63946]", // красный
  "bg-[#F4A261]", // оранжевый
  "bg-[#E9C46A]", // жёлтый
  "bg-[#06A77D]", // зелёный
  "bg-[#118AB2]", // синий
  "bg-[#9D4EDD]", // фиолетовый
]

/** Семантические темы по стихии — токены QAND. `--orb-bg-*` и `--orb-border-*` совпадают. */
export const ELEMENT_THEMES: Record<ElementThemeId, ElementTheme> = {
  none: {
    id: "none",
    label: "Без стихии",
    keyword: "Нейтраль",
    accent: "#B8C4D0",
    highlight: "#E2E8F0",
    surface: "#121418",
    deep: "#2a3038",
    // Нейтральные с лёгкими тёплым/холодным оттенком, широкий световой разброс.
    // min ΔE = 10.64 (было 5.05).
    orbs: ["#1E293B", "#44403C", "#64748B", "#A8A29E", "#CBD5E1", "#FAFAF9"],
  },
  [EUserElement.FIRE]: {
    id: EUserElement.FIRE,
    label: "Огонь",
    keyword: "Жар",
    accent: "#DC2626",
    highlight: "#FF6B6B",
    surface: "#180809",
    deep: "#4A1115",
    // Тёплая семья: бордо, алый, оранжевый, янтарь, роза, маджента.
    // min ΔE = 19.06 (было 5.44).
    orbs: ["#7F1D1D", "#DC2626", "#F97316", "#FACC15", "#FB7185", "#C026D3"],
  },
  [EUserElement.WATER]: {
    id: EUserElement.WATER,
    label: "Вода",
    keyword: "Течение",
    accent: "#06B6D4",
    highlight: "#67E8F9",
    surface: "#06141a",
    deep: "#0e3a44",
    // Холодная сине-голубая семья: индиго, синий, небесный, циан, сапфир, лазурный.
    // min ΔE = 10.77 (было 6.05).
    orbs: ["#1E40AF", "#2563EB", "#0EA5E9", "#06B6D4", "#0891B2", "#0E7490"],
  },
  [EUserElement.EARTH]: {
    id: EUserElement.EARTH,
    label: "Земля",
    keyword: "Корни",
    accent: "#1C8C47",
    highlight: "#4ADE80",
    surface: "#0b1610",
    deep: "#143322",
    // Натуральная семья: лесной, зелёный, лайм, олива, янтарь, сиена.
    // min ΔE = 11.52 (было 4.36).
    orbs: ["#166534", "#16A34A", "#84CC16", "#65A30D", "#CA8A04", "#A16207"],
  },
  [EUserElement.AIR]: {
    id: EUserElement.AIR,
    label: "Воздух",
    keyword: "Порыв",
    accent: "#76E3D6",
    highlight: "#C8FFF4",
    surface: "#0c1616",
    deep: "#1a3330",
    // Лёгкая разнородная семья: бирюза, лаванда, небесный, мятный, сирень, лимонный.
    // Намеренно отодвинуты от WATER — добавлены фиолетовые/жёлтые тона.
    // min ΔE = 12.76 (было 3.74).
    orbs: ["#2DD4BF", "#818CF8", "#38BDF8", "#A7F3D0", "#C084FC", "#FDE68A"],
  },
  AVATAR: {
    id: "AVATAR",
    label: "Аватар",
    keyword: "Проводник",
    accent: "#F5F5F5",
    highlight: "#FFFFFF",
    surface: "#121214",
    deep: "#2a2a2e",
    // Драгоценные металлы и самоцветы: золото, серебро, бронза, розовое золото, жемчуг, индиго-сапфир.
    // min ΔE = 12.69 (было 2.01 — F5F5F5 vs FFFFFF были неотличимы).
    orbs: ["#FFD700", "#C0C0C0", "#CD7F32", "#B76E79", "#F0E6D2", "#4B0082"],
  },
}

export function elementThemeById(id: ElementThemeId): ElementTheme {
  return ELEMENT_THEMES[id]
}

export function resolveElementThemeId(element: EUserElement | null | undefined, isGameAvatar: boolean): ElementThemeId {
  if (isGameAvatar) return "AVATAR"
  if (!element) return "none"
  return element
}
