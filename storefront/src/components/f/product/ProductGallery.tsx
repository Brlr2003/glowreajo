"use client"

import Image from "next/image"
import { useState } from "react"
import { useTranslations } from "next-intl"
import { useSnapTrack } from "@/hooks/useSnapTrack"
import { isLocalImage } from "@/lib/productImages"
import { Icon } from "@/components/f/ui/Icon"
import { ProductZoom } from "./ProductZoom"

export interface Slide {
  src: string
  /** The transparent cutout (on its plate), else a store photo filling the frame. */
  cut: boolean
  alt: string
}

interface GalleryProps {
  slides: Slide[]
  /** The plate tint (pl1 to pl4) for the cutout. */
  tone: string
  name: string
}

/**
 * F's gallery: a scroll-snap row (swipe on phones) with the cutout first and then the store photos, arrows,
 * thumbnails and a zoom view. Every slide is in the server HTML.
 */
export function ProductGallery({ slides, tone, name }: GalleryProps) {
  const t = useTranslations("f.pd")
  const n = slides.length
  const track = useSnapTrack(n)
  const cur = track.cur
  const [zoom, setZoom] = useState(-1)
  return (
    <div className="pd-gal">
      <div className="pd-stage">
        <div className="pd-track" ref={track.ref} onScroll={track.onScroll} role="group" aria-label={t("photos")}>
          {slides.map((s: Slide, i: number) => (
            <div key={s.src} className={"pd-slide " + (s.cut ? tone : "pd-slide-ph")} aria-hidden={i === cur ? undefined : true} onClick={() => setZoom(i)}>
              <Image
                className={s.cut ? "ph" : "ph cover"}
                src={s.src}
                alt={s.alt}
                fill
                sizes="(max-width: 900px) 100vw, 620px"
                preload={i === 0}
                loading={i === 0 ? "eager" : "lazy"}
                unoptimized={isLocalImage(s.src)}
                draggable={false}
              />
            </div>
          ))}
        </div>
        <button type="button" className="ib pd-zbtn" aria-label={t("zoom")} onClick={() => setZoom(cur)}><Icon name="search" size={20} /></button>
        {n > 1 ? (
          <>
            <button type="button" className="ib pd-nav pd-prev" aria-label={t("prev")} aria-disabled={cur === 0} onClick={() => { if (cur > 0) track.go(cur - 1) }}><Icon name="back" size={20} /></button>
            <button type="button" className="ib pd-nav pd-next" aria-label={t("next")} aria-disabled={cur >= n - 1} onClick={() => { if (cur < n - 1) track.go(cur + 1) }}><Icon name="arrow" size={20} /></button>
          </>
        ) : null}
      </div>
      {n > 1 ? (
        <div className="pd-thumbs" role="group" aria-label={t("pick")}>
          {slides.map((s: Slide, i: number) => (
            <button type="button" key={s.src} className={"pd-thumb " + (s.cut ? tone : "pd-thumb-ph")} aria-pressed={i === cur} aria-label={t("photo", { i: i + 1, n })} onClick={() => track.go(i)}>
              <Image className={s.cut ? "ph" : "ph cover"} src={s.src} alt="" fill sizes="72px" unoptimized={isLocalImage(s.src)} />
            </button>
          ))}
        </div>
      ) : null}
      <p className="sr" aria-live="polite">{n > 1 ? t("photo", { i: cur + 1, n }) : ""}</p>
      {zoom >= 0 ? (
        <ProductZoom slides={slides} start={zoom} tone={tone} name={name} onClose={(i: number) => { setZoom(-1); track.go(i, true) }} />
      ) : null}
    </div>
  )
}
