import Image from "next/image"

interface IProps {
  thumbUrl: string
  titleText: string
}

function ImageThumb({ thumbUrl, titleText }: IProps) {
  return (
    <div className="question-thumb-reveal relative mx-auto aspect-video w-full max-w-[min(100%,15rem)] shrink-0 overflow-hidden rounded-lg border-2 border-black/80 bg-white/6 shadow-[4px_4px_0_0_#0a0c0b] sm:max-w-[min(100%,22rem)] md:max-w-[min(100%,34rem)] lg:max-w-[min(100%,40rem)] xl:max-w-[min(100%,52rem)]">
      <Image
        fill
        src={thumbUrl}
        alt={titleText}
        sizes="(max-width: 640px) 15rem, (max-width: 768px) 22rem, (max-width: 1024px) 34rem, (max-width: 1280px) 40rem, 52rem"
        className="object-cover"
      />
    </div>
  )
}

ImageThumb.displayName = "ImageThumb"
export default ImageThumb
