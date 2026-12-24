"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

/** Одна снежинка: мягкая точка или кристалл с 6 лучами. */
type Flake = {
  x: number
  y: number
  radius: number
  speed: number
  swayAmp: number
  swayFreq: number
  phase: number
  rotation: number
  spin: number
  opacity: number
  sprite: number
}

/** Плотность: одна снежинка на N px² экрана, с ограничениями сверху/снизу. */
const AREA_PER_FLAKE = 9_000
const MIN_FLAKES = 24
const MAX_FLAKES = 110
const SPRITE_SIZE = 64
const CRYSTAL_SHARE = 0.35

function drawCrystal(ctx: CanvasRenderingContext2D, size: number, variant: number) {
  const c = size / 2
  const arm = size * 0.42
  ctx.translate(c, c)
  ctx.strokeStyle = "#ffffff"
  ctx.lineCap = "round"
  ctx.lineWidth = size * 0.055
  ctx.shadowColor = "rgba(200, 230, 255, 0.9)"
  ctx.shadowBlur = size * 0.08
  for (let i = 0; i < 6; i++) {
    ctx.save()
    ctx.rotate((Math.PI / 3) * i)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -arm)
    // Веточки: у разных вариантов разное положение и длина
    const branches = variant === 0 ? [0.45, 0.7] : variant === 1 ? [0.55] : [0.35, 0.6, 0.8]
    for (const at of branches) {
      const len = arm * (variant === 1 ? 0.32 : 0.22) * (1.1 - at * 0.5)
      ctx.moveTo(0, -arm * at)
      ctx.lineTo(-len, -arm * at - len)
      ctx.moveTo(0, -arm * at)
      ctx.lineTo(len, -arm * at - len)
    }
    ctx.stroke()
    ctx.restore()
  }
  ctx.beginPath()
  ctx.fillStyle = "#ffffff"
  ctx.arc(0, 0, size * 0.06, 0, Math.PI * 2)
  ctx.fill()
}

function drawSoftDot(ctx: CanvasRenderingContext2D, size: number) {
  const c = size / 2
  const g = ctx.createRadialGradient(c, c, 0, c, c, c)
  g.addColorStop(0, "rgba(255,255,255,1)")
  g.addColorStop(0.45, "rgba(255,255,255,0.75)")
  g.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(c, c, c, 0, Math.PI * 2)
  ctx.fill()
}

/** Пререндер спрайтов в offscreen-канвасы: в кадре только drawImage. sprite 0 — точка, 1..3 — кристаллы. */
function createSprites(): HTMLCanvasElement[] {
  return [0, 1, 2, 3].map((i) => {
    const canvas = document.createElement("canvas")
    canvas.width = SPRITE_SIZE
    canvas.height = SPRITE_SIZE
    const ctx = canvas.getContext("2d")
    if (ctx) {
      if (i === 0) drawSoftDot(ctx, SPRITE_SIZE)
      else drawCrystal(ctx, SPRITE_SIZE, i - 1)
    }
    return canvas
  })
}

function createFlake(width: number, height: number, spawnAbove: boolean): Flake {
  const crystal = Math.random() < CRYSTAL_SHARE
  // Ближе = крупнее, быстрее и ярче — ощущение глубины
  const depth = Math.random()
  const radius = crystal ? 5 + depth * 7 : 1.2 + depth * 2.8
  return {
    x: Math.random() * width,
    y: spawnAbove ? -radius * 2 - Math.random() * height * 0.2 : Math.random() * height,
    radius,
    speed: 18 + depth * 42,
    swayAmp: 8 + Math.random() * 22,
    swayFreq: 0.3 + Math.random() * 0.6,
    phase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.8,
    opacity: crystal ? 0.45 + depth * 0.45 : 0.35 + depth * 0.5,
    sprite: crystal ? 1 + Math.floor(Math.random() * 3) : 0,
  }
}

type SnowfallCanvasProps = {
  className?: string
}

/**
 * Снегопад на canvas: фиксированный слой под контентом, без перехвата кликов.
 * Пауза при скрытой вкладке; при prefers-reduced-motion — статичный кадр.
 */
function SnowfallCanvas({ className }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sprites = createSprites()
    let flakes: Flake[] = []
    let width = 0
    let height = 0
    let frame = 0
    let last = 0
    let elapsed = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const target = Math.max(MIN_FLAKES, Math.min(MAX_FLAKES, Math.round((width * height) / AREA_PER_FLAKE)))
      if (flakes.length > target) flakes = flakes.slice(0, target)
      while (flakes.length < target) flakes.push(createFlake(width, height, false))
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      for (const f of flakes) {
        const size = f.radius * 2
        const x = f.x + Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp
        ctx.globalAlpha = f.opacity
        if (f.sprite === 0) {
          ctx.drawImage(sprites[0], x - f.radius, f.y - f.radius, size, size)
        } else {
          ctx.save()
          ctx.translate(x, f.y)
          ctx.rotate(f.rotation)
          ctx.drawImage(sprites[f.sprite], -f.radius, -f.radius, size, size)
          ctx.restore()
        }
      }
      ctx.globalAlpha = 1
    }

    const step = (now: number) => {
      // Ограничиваем dt, чтобы после паузы снег не «телепортировался»
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0
      last = now
      elapsed += dt
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]
        f.y += f.speed * dt
        f.rotation += f.spin * dt
        if (f.y - f.radius * 2 > height) flakes[i] = createFlake(width, height, true)
      }
      draw()
      frame = requestAnimationFrame(step)
    }

    const start = () => {
      cancelAnimationFrame(frame)
      last = 0
      if (reducedMotion.matches) draw()
      else frame = requestAnimationFrame(step)
    }

    const handleVisibility = () => {
      if (document.hidden) cancelAnimationFrame(frame)
      else start()
    }

    resize()
    start()
    window.addEventListener("resize", resize)
    document.addEventListener("visibilitychange", handleVisibility)
    reducedMotion.addEventListener("change", start)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("resize", resize)
      document.removeEventListener("visibilitychange", handleVisibility)
      reducedMotion.removeEventListener("change", start)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn("pointer-events-none fixed inset-0 z-[1]", className)}
    />
  )
}

SnowfallCanvas.displayName = "SnowfallCanvas"
export default SnowfallCanvas
