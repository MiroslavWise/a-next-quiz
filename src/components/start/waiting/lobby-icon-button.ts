import { cn } from "@/lib/utils"

export const LOBBY_ICON_BUTTON_CLASS = cn(
  "inline-flex aspect-square shrink-0 items-center justify-center rounded-md border-2 border-black/70 bg-(--accent-orb)/15 px-2 py-1.5 shadow-[2px_2px_0_0_#0a0c0b]",
  "text-white/90",
  "transition-[transform,box-shadow] hover:translate-x-px hover:translate-y-px hover:shadow-[1px_1px_0_0_#0a0c0b]",
  "focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-(--accent-orb)/70",
)

export const LOBBY_ICON_BUTTON_ICON_CLASS = "size-3.5 shrink-0 text-white/55"

/** Общая «плитка» для приглашения в лобби: «Позвать друзей» и «QR-код» выглядят одинаково. */
export const LOBBY_SHARE_TILE_CLASS = cn(
  "group inline-flex h-12 min-w-0 items-center gap-2.5 rounded-xl border-2 border-black/70 bg-(--accent-orb)/15 py-1.5 pr-3 pl-1.5 text-left shadow-[3px_3px_0_0_#0a0c0b]",
  "text-white/90",
  "transition-[transform,box-shadow] hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0_0_#0a0c0b]",
  "active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_0_#0a0c0b]",
  "focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-(--accent-orb)/70",
)

export const LOBBY_SHARE_TILE_ICON_CLASS =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-black/70 bg-(--accent-orb) text-black shadow-[2px_2px_0_0_#0a0c0b]"

export const LOBBY_SHARE_TILE_TITLE_CLASS = "truncate text-[0.8rem] leading-tight font-bold tracking-tight text-white"

export const LOBBY_SHARE_TILE_SUBTITLE_CLASS = "truncate text-[0.65rem] leading-tight text-white/55"
