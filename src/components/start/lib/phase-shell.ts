import { cn } from "@/lib/utils"

/** Колонка фазы квиза — поток в общем скролле /start. */
export const PHASE_SHELL_CLASS = cn("flex w-full flex-col gap-3 overflow-x-hidden px-4 md:px-6 lg:px-10 xl:px-16")

/** Оболочка активного вопроса: игрок — одна колонка, staff — сплит с таблицей. */
export const GAME_PLAYER_SHELL_CLASS = "flex w-full"
/**
 * Staff на md+: grid «вопрос 2/3 + таблица 1/3». Колонки анимируются (`grid-template-columns`),
 * при скрытой таблице вопрос плавно растягивается на всю ширину. На мобильном — колонка + fixed-таблица.
 */
export const GAME_STAFF_SHELL_CLASS = cn(
  "start-split-scroll flex w-full min-h-0 flex-1 flex-col md:grid md:grid-rows-[minmax(0,1fr)] md:items-stretch md:overflow-hidden",
  "md:transition-[grid-template-columns] md:duration-500 md:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
)
export const GAME_STAFF_SHELL_TABLE_OPEN_CLASS = "md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
export const GAME_STAFF_SHELL_TABLE_CLOSED_CLASS = "md:grid-cols-[minmax(0,1fr)_minmax(0,0fr)]"

export const GAME_PLAYER_COLUMN_CLASS = "relative flex w-full flex-col gap-3 px-4 md:px-6 lg:px-10 xl:px-16"
export const GAME_STAFF_COLUMN_CLASS =
  "relative flex w-full min-w-0 flex-col gap-3 px-4 md:h-full md:min-h-0 md:overflow-y-auto md:overscroll-contain md:px-6 lg:px-8 xl:px-12"

/** Нижняя панель действия — как футер GAME. */
export const PHASE_FOOTER_CLASS = "bottom-next fixed inset-x-0 z-50 shrink-0 p-4 sm:p-5"

/** Основная кнопка в футере фазы. */
export const PHASE_FOOTER_PRIMARY_CLASS =
  "glass-start-btn-primary-palette flex h-fit min-h-15 w-full shrink-0 items-center justify-center rounded-xl px-4 text-sm font-bold"
