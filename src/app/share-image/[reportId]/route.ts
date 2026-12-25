import sharp from "sharp"

import { API_URL } from "@/api/instance"

/**
 * GET /share-image/{reportId} — картинка для приглашения в Telegram (photo_url в savePreparedInlineMessage).
 * Bot API принимает только JPEG, а обложки квизов хранятся в webp/avif — перекодируем через sharp.
 * Нет обложки или она не загрузилась — отдаём заглушку /og/quiz-invite.jpg.
 */

const FALLBACK_PATH = "/og/quiz-invite.jpg"
const FETCH_TIMEOUT_MS = 8_000
const MAX_SOURCE_BYTES = 15 * 1024 * 1024
const MAX_SIDE = 1280
const REPORT_ID_RE = /^[\w-]{1,64}$/

const CACHE_COVER = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800"
const CACHE_FALLBACK = "public, max-age=300, s-maxage=3600"

async function fetchWithTimeout(url: string, init?: RequestInit) {
  return fetch(url, { ...init, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), cache: "no-store" })
}

/** Ссылка на обложку из публичного GET /report/{id} (quiz.imageUrl собирает бэкенд). */
async function quizCoverUrl(reportId: string): Promise<string | null> {
  const base = API_URL.replace(/\/$/, "")
  const res = await fetchWithTimeout(`${base}/report/${encodeURIComponent(reportId)}`)
  if (!res.ok) return null
  const data = (await res.json()) as { quiz?: { imageUrl?: string | null; image_url?: string | null } | null }
  const raw = data?.quiz?.imageUrl ?? data?.quiz?.image_url ?? null
  if (!raw) return null
  try {
    const url = new URL(raw)
    return url.protocol === "https:" ? url.toString() : null
  } catch {
    return null
  }
}

async function coverToJpeg(coverUrl: string): Promise<Buffer | null> {
  const res = await fetchWithTimeout(coverUrl)
  if (!res.ok) return null
  const declared = Number(res.headers.get("content-length") ?? 0)
  if (declared > MAX_SOURCE_BYTES) return null
  const source = Buffer.from(await res.arrayBuffer())
  if (source.byteLength === 0 || source.byteLength > MAX_SOURCE_BYTES) return null

  return sharp(source, { failOn: "none" })
    .rotate()
    .resize(MAX_SIDE, MAX_SIDE, { fit: "inside", withoutEnlargement: true })
    // У JPEG нет прозрачности — подложка в тон приложения
    .flatten({ background: "#0b1220" })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer()
}

function jpegResponse(body: Buffer | ArrayBuffer, cacheControl: string) {
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff",
    },
  })
}

export async function GET(request: Request, ctx: RouteContext<"/share-image/[reportId]">) {
  const { reportId } = await ctx.params

  if (REPORT_ID_RE.test(reportId)) {
    try {
      const coverUrl = await quizCoverUrl(reportId)
      const jpeg = coverUrl ? await coverToJpeg(coverUrl) : null
      if (jpeg) return jpegResponse(jpeg, CACHE_COVER)
    } catch (error) {
      console.warn(`share-image ${reportId}: cover unavailable`, error)
    }
  }

  // Заглушка — статикой с того же origin (public/ в серверной функции на Vercel может отсутствовать).
  const fallback = await fetchWithTimeout(new URL(FALLBACK_PATH, request.url).toString())
  if (!fallback.ok) return new Response("not found", { status: 404 })
  return jpegResponse(await fallback.arrayBuffer(), CACHE_FALLBACK)
}
