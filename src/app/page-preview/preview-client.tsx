"use client"

// Первым: подменить WebSocket до загрузки socket.io-client.
import "./ws-stub"

import { useQueryClient } from "@tanstack/react-query"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

import StartQuizClient from "@/app/(app)/start/[quizId]/start-quiz-client"
import { AuthStatus } from "@/enum/auth"
import { useAuth } from "@/stores/auth"
import { cn } from "@/lib/utils"
import ToastHost from "@/components/ui/toast-host"
import SnowfallCanvas from "@/components/start/seasonal/SnowfallCanvas"
import { useSyncElementTheme } from "@/hooks/use-sync-element-theme"

import {
  installPreviewMocks,
  PREVIEW_REPORT_ID,
  previewTgId,
  previewToken,
  type PreviewConfig,
  type PreviewPhase,
  type PreviewRole,
} from "./mock-api"

const PHASES: PreviewPhase[] = ["waiting", "checking", "start", "game", "end"]
const ROLES: PreviewRole[] = ["player", "leader", "observer"]

function readConfig(sp: URLSearchParams): PreviewConfig {
  const phase = (PHASES as string[]).includes(sp.get("phase") ?? "") ? (sp.get("phase") as PreviewPhase) : "game"
  const role = (ROLES as string[]).includes(sp.get("role") ?? "") ? (sp.get("role") as PreviewRole) : "player"
  return {
    phase,
    role,
    answers: Math.min(6, Math.max(2, Number(sp.get("answers") ?? 4) || 4)),
    image: sp.get("image") === "1",
    questionStatus: sp.get("qstatus") === "END" ? "END" : "GAME",
    longTitle: sp.get("long") === "1",
  }
}

/** Превью экранов игры на моках: /page-preview?phase=game&role=leader&answers=6&image=1&qstatus=END&long=1&ui=0 */
export default function PreviewClient() {
  useSyncElementTheme()
  const sp = useSearchParams()
  const router = useRouter()
  const queryClient = useQueryClient()
  const cfg = useMemo(() => readConfig(new URLSearchParams(sp.toString())), [sp])
  const showUi = sp.get("ui") !== "0"
  const [ready, setReady] = useState(false)
  const configKey = JSON.stringify(cfg)

  useEffect(() => {
    installPreviewMocks(cfg)
    const tg = previewTgId(cfg.role)
    useAuth.setState({
      token: previewToken(cfg.role),
      status: AuthStatus.AUTHENTICATED,
      user: {
        created_at: "",
        first_name: "Аня",
        last_name: "",
        photo_url: "",
        pseudo: cfg.role === "leader" ? "Ведущий" : "Аня",
        telegram_id: tg,
        updated_at: "",
        username: "preview",
        avatar: "/avatars/lorelei/Andrea.webp",
        bg: "#c0aede",
        element: cfg.role === "leader" ? null : ("FIRE" as never),
      },
    })
    queryClient.clear()
    setReady(true)
    // configKey — сериализованный cfg: перезапуск при смене параметров.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configKey, queryClient])

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(sp.toString())
    next.set(key, value)
    router.replace(`/page-preview?${next.toString()}` as never)
  }

  return (
    <div className="flex min-h-dvh w-full flex-col">
      {showUi ? (
        <nav className="sticky top-0 z-[100] flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-black/85 px-3 py-2 text-xs text-white backdrop-blur">
          <Group label="Фаза" values={PHASES} value={cfg.phase} onPick={(v) => setParam("phase", v)} />
          <Group label="Роль" values={ROLES} value={cfg.role} onPick={(v) => setParam("role", v)} />
          <Group label="Вопрос" values={["GAME", "END"]} value={cfg.questionStatus} onPick={(v) => setParam("qstatus", v)} />
          <Group label="Ответов" values={["2", "3", "4", "5", "6"]} value={String(cfg.answers)} onPick={(v) => setParam("answers", v)} />
          <Group label="Картинка" values={["0", "1"]} value={cfg.image ? "1" : "0"} onPick={(v) => setParam("image", v)} />
          <Group label="Длинный" values={["0", "1"]} value={cfg.longTitle ? "1" : "0"} onPick={(v) => setParam("long", v)} />
        </nav>
      ) : null}
      {ready ? (
        // Та же оболочка, что у /start (src/app/(app)/start/layout.tsx).
        <main className="start-shell">
          <SnowfallCanvas />
          <div className="start-shell-top" aria-hidden />
          <section className="start-shell-inner">
            <StartQuizClient key={configKey} quizId={PREVIEW_REPORT_ID} />
          </section>
        </main>
      ) : null}
      <ToastHost />
    </div>
  )
}

function Group({ label, values, value, onPick }: { label: string; values: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <span className="flex items-center gap-1">
      <span className="text-white/50">{label}:</span>
      {values.map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => onPick(v)}
          className={cn("rounded px-1.5 py-0.5", v === value ? "bg-white text-black" : "bg-white/10 hover:bg-white/20")}
        >
          {v}
        </button>
      ))}
    </span>
  )
}
