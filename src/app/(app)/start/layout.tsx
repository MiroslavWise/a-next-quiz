import { type PropsWithChildren } from "react"

import SnowfallCanvas from "@/components/start/seasonal/SnowfallCanvas"

/**
 * Оболочка /start: полноэкранный scroll.
 * Верхний спейсер в потоке прокрутки — отступ под кнопки Mini App на старте.
 * Снегопад — фиксированный canvas под контентом (`.start-shell-inner` имеет z-10).
 */
export default function StartLayout({ children }: PropsWithChildren) {
  return (
    <main className="start-shell">
      <SnowfallCanvas />
      <div className="start-shell-top" aria-hidden />
      <section className="start-shell-inner">{children}</section>
    </main>
  )
}
