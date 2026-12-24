import Image from "next/image"
import type { CSSProperties } from "react"

interface IProps {
  thumbUrl: string
  titleText: string
  /**
   * Сколько высоты экрана (rem) оставить под всё, кроме картинки: шапку, заголовок и ряды ответов.
   * На md+ картинка растёт до `100dvh - reserve` (см. `.question-thumb-fit` в app-base.css),
   * чтобы вопрос и до 6 ответов помещались на экран вместе с ней.
   */
  reserveRem?: number
}

function ImageThumb({ thumbUrl, titleText, reserveRem }: IProps) {
  return (
    <div
      className="question-thumb-reveal question-thumb-fit relative mx-auto aspect-video w-full max-w-[min(100%,15rem)] shrink-0 overflow-hidden rounded-lg border-2 border-black/80 bg-white/6 shadow-[4px_4px_0_0_#0a0c0b] sm:max-w-[min(100%,22rem)]"
      style={reserveRem ? ({ "--thumb-reserve": `${reserveRem}rem` } as CSSProperties) : undefined}
    >
      <Image
        fill
        src={thumbUrl}
        alt={titleText}
        loading="eager"
        sizes="(max-width: 640px) 15rem, (max-width: 768px) 22rem, (max-width: 1280px) 48rem, 64rem"
        className="object-cover"
      />
    </div>
  )
}

ImageThumb.displayName = "ImageThumb"
export default ImageThumb
