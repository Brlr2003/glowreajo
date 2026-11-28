"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { cn } from "@/lib/cn"
import { IMAGE_BLUR_PLACEHOLDER, isLocalImage } from "@/lib/productImages"

interface CardImageCarouselProps {
  images: string[]
  alt: string
  href: string
  /** Used for any slide whose image fails to load. */
  fallbackSrc: string
  sizes: string
  onIndexChange?: (index: number) => void
}

const arrowClass =
  "absolute top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-text-primary shadow-soft opacity-0 transition-opacity hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 pointer-fine:flex"

/**
 * Swipeable product photos for listing cards. Touch devices swipe with native
 * scroll-snap; mouse and trackpad users get arrow buttons. Works in RTL.
 */
export function CardImageCarousel({ images, alt, href, fallbackSrc, sizes, onIndexChange }: CardImageCarouselProps) {
  const t = useTranslations("product")
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [failed, setFailed] = useState<Set<number>>(() => new Set())
  // Slides after the first lazy-load. Once the shopper hovers or touches the card, fetch them all.
  const [warm, setWarm] = useState(false)
  const count = images.length

  useEffect(() => {
    const track = trackRef.current
    if (!track || count < 2) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        // scrollLeft runs negative in RTL, hence Math.abs
        const next = Math.round(Math.abs(track.scrollLeft) / track.clientWidth)
        setIndex(Math.min(count - 1, Math.max(0, next)))
      })
    }
    track.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      track.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [count])

  useEffect(() => {
    onIndexChange?.(index)
  }, [index, onIndexChange])

  const goTo = useCallback(
    (target: number) => {
      const track = trackRef.current
      if (!track) return
      setWarm(true)
      const slide = (target + count) % count
      const direction = getComputedStyle(track).direction === "rtl" ? -1 : 1
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      track.scrollTo({ left: direction * slide * track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" })
    },
    [count]
  )

  const markFailed = useCallback((i: number) => {
    setFailed((prev: Set<number>) => new Set(prev).add(i))
  }, [])

  return (
    <div className="absolute inset-0" onPointerEnter={() => setWarm(true)} onTouchStart={() => setWarm(true)}>
      {/* The title link below is the accessible link; this one is for taps on the photo. */}
      <Link href={href} tabIndex={-1} aria-hidden="true" draggable={false} className="block h-full">
        <div ref={trackRef} className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto">
          {images.map((src: string, i: number) => {
            const source = failed.has(i) ? fallbackSrc : src
            return (
              <div key={src} className="relative h-full w-full shrink-0 snap-start snap-always overflow-hidden">
                <Image
                  src={source}
                  alt={i === 0 ? alt : ""}
                  fill
                  sizes={sizes}
                  loading={warm ? "eager" : undefined}
                  draggable={false}
                  unoptimized={isLocalImage(source)}
                  placeholder="blur"
                  blurDataURL={IMAGE_BLUR_PLACEHOLDER}
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                  onError={() => markFailed(i)}
                />
              </div>
            )
          })}
        </div>
      </Link>

      {count > 1 && (
        <>
          <button type="button" onClick={() => goTo(index - 1)} aria-label={t("previousImage")} className={cn(arrowClass, "start-2")}>
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          </button>
          <button type="button" onClick={() => goTo(index + 1)} aria-label={t("nextImage")} className={cn(arrowClass, "end-2")}>
            <ChevronRight className="h-4 w-4 rtl:rotate-180" />
          </button>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center">
            <div className="flex items-center gap-1 rounded-full bg-white/75 px-1.5 py-1 backdrop-blur-sm">
              {images.map((src: string, i: number) => (
                <span
                  key={src}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full bg-text-primary transition-[opacity,transform] duration-300",
                    i === index ? "scale-125 opacity-80" : "opacity-25"
                  )}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
