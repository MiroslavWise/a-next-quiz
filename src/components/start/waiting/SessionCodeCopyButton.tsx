"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Check, Loader2, Send } from "lucide-react"

import { cn } from "@/lib/utils"
import { shareInvite, type InviteShareResult } from "@/lib/telegram-share"
import {
  LOBBY_SHARE_TILE_CLASS,
  LOBBY_SHARE_TILE_ICON_CLASS,
  LOBBY_SHARE_TILE_SUBTITLE_CLASS,
  LOBBY_SHARE_TILE_TITLE_CLASS,
} from "./lobby-icon-button"

import styles from "./waiting.module.scss"

const FEEDBACK_MS = 2_000

type SessionCodeCopyButtonProps = {
  reportId: string | number
  code: string
  /** Ссылка на Mini App со startapp-кодом */
  url: string
  quizName?: string | null
  className?: string
}

const FEEDBACK_LABEL: Partial<Record<InviteShareResult, string>> = {
  sent: "Отправлено",
  copied: "Ссылка скопирована",
}

/**
 * «Позвать друзей»: нативное окно Telegram «Отправить сообщение» (shareMessage),
 * с фолбэками на t.me/share, Web Share API и копирование ссылки.
 */
function SessionCodeCopyButton({ reportId, code, url, quizName, className }: SessionCodeCopyButtonProps) {
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
    }
  }, [])

  const handleShare = useCallback(async () => {
    if (pending) return
    setPending(true)
    try {
      const text = quizName
        ? `🎄 Викторина «${quizName}» — заходи! Код игры: ${code}`
        : `🎄 Заходи в викторину! Код игры: ${code}`
      const result = await shareInvite({ reportId, url, text })
      const label = FEEDBACK_LABEL[result]
      if (label) {
        setFeedback(label)
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
        resetTimerRef.current = setTimeout(() => {
          setFeedback(null)
          resetTimerRef.current = null
        }, FEEDBACK_MS)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setPending(false)
    }
  }, [code, pending, quizName, reportId, url])

  return (
    <button
      type="button"
      onClick={handleShare}
      disabled={pending}
      aria-busy={pending}
      aria-label={`Позвать друзей в игру, код ${code}`}
      title="Позвать друзей"
      className={cn(LOBBY_SHARE_TILE_CLASS, "disabled:cursor-wait", className)}
    >
      <span className={LOBBY_SHARE_TILE_ICON_CLASS} aria-hidden>
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : feedback ? (
          <Check className="size-4" />
        ) : (
          <Send className="size-4 -translate-x-px translate-y-px" />
        )}
      </span>
      <span className="flex min-w-0 flex-col items-start">
        <span className={LOBBY_SHARE_TILE_TITLE_CLASS}>{feedback ?? "Позвать друзей"}</span>
        <span className={LOBBY_SHARE_TILE_SUBTITLE_CLASS}>
          Код{" "}
          <span
            className={cn("font-mono font-bold tracking-[0.22em] tabular-nums", styles.sessionCode)}
            data-text={code}
          >
            {code}
          </span>
        </span>
      </span>
    </button>
  )
}

SessionCodeCopyButton.displayName = "SessionCodeCopyButton"
export default SessionCodeCopyButton
