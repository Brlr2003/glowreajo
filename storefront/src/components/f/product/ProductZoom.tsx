"use client"

import Image from "next/image"
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react"
import { createPortal } from "react-dom"
import { useLocale, useTranslations } from "next-intl"
import { useDialog, useScrollLock } from "@/hooks/useDialog"
import { isLocalImage } from "@/lib/productImages"
import { Icon } from "@/components/f/ui/Icon"
import type { Slide } from "./ProductGallery"

interface ZoomProps {
  slides: Slide[]
  start: number
  tone: string
  name: string
  /** Called with the photo the view ended on, so the gallery shows the same one. */
  onClose: (i: number) => void
}

/**
 * The photos large on a floating card. A tap (or the zoom button) doubles the size and the photo scrolls under the
 * finger; arrows, arrow keys and a sideways swipe move between photos; Escape closes and focus goes back.
 */
export function ProductZoom({ slides, start, tone, name, onClose }: ZoomProps) {
  const t = useTranslations("f")
  const rtl = useLocale() === "ar"
  const n = slides.length
  const [i, setI] = useState(Math.max(0, Math.min(n - 1, start)))
  const [z, setZ] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const down = useRef<{ x: number; y: number } | null>(null)
  const skip = useRef(false)
  const skipT = useRef<ReturnType<typeof setTimeout> | null>(null)
  const close = () => onClose(i)
  useDialog(true, close, ref, { initial: ".pd-zx" })
  useScrollLock(true)
  useEffect(() => () => { if (skipT.current) clearTimeout(skipT.current) }, [])
  const s = slides[i] || slides[0]

  const go = (k: number) => { setZ(false); setI(((k % n) + n) % n) }
  const zoomAt = (x: number, y: number) => {
    const el = stage.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = r.width ? (x - r.left) / r.width : 0.5
    const py = r.height ? (y - r.top) / r.height : 0.5
    setZ(true)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const box = stage.current
      if (!box) return
      box.scrollLeft = px * box.scrollWidth - box.clientWidth / 2
      box.scrollTop = py * box.scrollHeight - box.clientHeight / 2
    }))
  }
  const zoomCenter = () => {
    const r = stage.current?.getBoundingClientRect()
    if (r) zoomAt(r.left + r.width / 2, r.top + r.height / 2)
  }
  const onStageClick = (e: MouseEvent<HTMLDivElement>) => {
    if (skip.current) { skip.current = false; return }
    if (z) setZ(false)
    else zoomAt(e.clientX, e.clientY)
  }
  const onDown = (e: PointerEvent<HTMLDivElement>) => { down.current = { x: e.clientX, y: e.clientY } }
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = down.current
    down.current = null
    if (!d || z || n < 2) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    skip.current = true
    if (skipT.current) clearTimeout(skipT.current)
    skipT.current = setTimeout(() => { skip.current = false }, 400)
    const forward = rtl ? dx > 0 : dx < 0
    go(forward ? i + 1 : i - 1)
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (z || n < 2 || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return
    e.preventDefault()
    const forward = (e.key === "ArrowRight") !== rtl
    go(forward ? i + 1 : i - 1)
  }

  return createPortal(
    <div className="ovl pd-zoom">
      <div className="scrim" aria-hidden="true" onClick={close} />
      <div className="pd-zbox" role="dialog" aria-modal="true" aria-label={t("pd.zoomTitle", { name })} ref={ref} onKeyDown={onKey}>
        <div className="pd-ztop">
          <p className="pd-zn" aria-live="polite">{n > 1 ? t("pd.photo", { i: i + 1, n }) : name}</p>
          <button type="button" className="pill pill-line pill-s pd-ztg" aria-pressed={z} onClick={() => { if (z) setZ(false); else zoomCenter() }}>
            <Icon name={z ? "minus" : "plus"} size={18} />
            {z ? t("pd.zoomOut") : t("pd.zoomIn")}
          </button>
          <button type="button" className="ib pd-zx" aria-label={t("ui.close")} onClick={close}><Icon name="close" /></button>
        </div>
        <div
          className={"pd-zstage " + (s.cut ? tone : "pd-zstage-ph") + (z ? " is-z" : "")}
          ref={stage}
          tabIndex={z ? 0 : undefined}
          onClick={onStageClick}
          onPointerDown={onDown}
          onPointerUp={onUp}
        >
          <Image
            className={"pd-zimg" + (s.cut ? " is-cut" : "")}
            src={s.src}
            alt={s.alt}
            width={1200}
            height={1200}
            sizes="(max-width: 1100px) 200vw, 1920px"
            unoptimized={isLocalImage(s.src)}
            draggable={false}
          />
        </div>
        <div className="pd-zbar">
          {n > 1 ? <button type="button" className="ib pd-znav" aria-label={t("pd.prev")} onClick={() => go(i - 1)}><Icon name="back" /></button> : null}
          <p className="pd-zhint">{t("pd.zoomHint")}</p>
          {n > 1 ? <button type="button" className="ib pd-znav" aria-label={t("pd.next")} onClick={() => go(i + 1)}><Icon name="arrow" /></button> : null}
        </div>
      </div>
    </div>,
    document.body
  )
}
