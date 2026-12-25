import { isTMA, off, on, postEvent, retrieveLaunchParams, supports } from "@tma.js/sdk"

import { SITE_ORIGIN } from "@/lib/site"
import { postReportShareMessage } from "@/api/reports"

/**
 * Картинка для превью приглашения: обложка квиза, перекодированная в JPEG (Bot API принимает в photo_url
 * только JPEG), или заглушка — см. src/app/share-image/[reportId]/route.ts.
 * Берём origin, с которого открыт Mini App: Telegram скачает картинку оттуда же.
 */
export function inviteSharePhotoUrl(reportId: string | number): string {
  const origin =
    typeof window !== "undefined" && window.location.protocol === "https:" ? window.location.origin : SITE_ORIGIN
  return `${origin}/share-image/${encodeURIComponent(String(reportId))}`
}

/** Сколько ждём ответа Telegram после открытия окна «Отправить сообщение». */
const PREPARED_MESSAGE_TIMEOUT_MS = 10 * 60_000

export type InviteShareResult = "sent" | "cancelled" | "opened" | "copied"

type ShareInviteParams = {
  reportId: string | number
  /** Ссылка на Mini App со startapp-кодом */
  url: string
  /** Текст для фолбэков (t.me/share, navigator.share) */
  text: string
}

function canSendPreparedMessage(): boolean {
  try {
    if (!isTMA()) return false
    const { tgWebAppVersion } = retrieveLaunchParams()
    return !!tgWebAppVersion && supports("web_app_send_prepared_message", tgWebAppVersion)
  } catch {
    return false
  }
}

/** Открывает нативное окно Telegram (Bot API 8.0 shareMessage) и ждёт результата. */
function sendPreparedMessage(id: string): Promise<"sent" | "cancelled"> {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer)
      off("prepared_message_sent", handleSent)
      off("prepared_message_failed", handleFailed)
    }
    const handleSent = () => {
      cleanup()
      resolve("sent")
    }
    const handleFailed = ({ error }: { error: string }) => {
      cleanup()
      if (error === "USER_DECLINED") resolve("cancelled")
      else reject(new Error(`prepared_message_failed: ${error}`))
    }
    // Окно могли закрыть без события (старые клиенты) — не держим подписки вечно.
    const timer = setTimeout(() => {
      cleanup()
      resolve("cancelled")
    }, PREPARED_MESSAGE_TIMEOUT_MS)

    on("prepared_message_sent", handleSent)
    on("prepared_message_failed", handleFailed)
    postEvent("web_app_send_prepared_message", { id })
  })
}

/** Фолбэк внутри Telegram: стандартный выбор чата через t.me/share/url. */
function openTelegramShareLink(url: string, text: string): boolean {
  try {
    if (!isTMA()) return false
    const query = new URLSearchParams({ url, text }).toString()
    postEvent("web_app_open_tg_link", { path_full: `/share/url?${query}` })
    return true
  } catch {
    return false
  }
}

/**
 * Приглашение в игру «как в нативных мини-аппах»:
 * 1. Telegram ≥ 8.0 — бэкенд готовит inline-сообщение, открывается окно «Отправить сообщение»;
 * 2. старый Telegram или ошибка бэкенда — выбор чата через t.me/share/url;
 * 3. вне Telegram — Web Share API, затем копирование ссылки.
 */
export async function shareInvite({ reportId, url, text }: ShareInviteParams): Promise<InviteShareResult> {
  if (canSendPreparedMessage()) {
    try {
      const { id } = await postReportShareMessage(reportId, inviteSharePhotoUrl(reportId))
      return await sendPreparedMessage(id)
    } catch (error) {
      console.warn("shareMessage failed, falling back to t.me/share", error)
    }
  }

  if (openTelegramShareLink(url, text)) return "opened"

  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ url, text })
      return "sent"
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled"
    }
  }

  await navigator.clipboard.writeText(url)
  return "copied"
}
