"use client"

import { useEffect, useState, type RefObject } from "react"
import { createPortal } from "react-dom"
import { useTranslations } from "next-intl"
import { Icon } from "@/components/f/ui/Icon"
import { Price } from "@/components/f/ui/Price"
import { useFabLift } from "@/components/f/layout/hooks"

// Height of the bar's content (matches .pd-bar-in in 40-product.css) plus a gap: the floating buttons lift by it.
const BAR_LIFT = 72 + 12

/** true while the element is on screen (margin as in IntersectionObserver). */
export function useInView(ref: RefObject<HTMLElement | null>, margin: string): boolean {
  const [inView, setInView] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver !== "function") return
    const io = new IntersectionObserver((list: IntersectionObserverEntry[]) => {
      const last = list[list.length - 1]
      if (last) setInView(last.isIntersecting)
    }, { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  return inView
}

interface BarProps {
  show: boolean
  name: string
  size: string
  price: number
  was: number | null
  added: boolean
  disabled: boolean
  soldOut: boolean
  onAdd: () => void
}

/** The phone add bar: it slides up while the main add button is off screen. Rendered into <body>. */
export function ProductBar({ show, name, size, price, was, added, disabled, soldOut, onAdd }: BarProps) {
  const t = useTranslations("f.pd")
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  // While the bar shows, the WhatsApp button and toasts sit above it.
  useFabLift(show ? BAR_LIFT : 0)
  if (!mounted) return null
  return createPortal(
    <div className={"pd-bar" + (show ? " is-on" : "")} inert={!show} aria-hidden={show ? undefined : true}>
      <div className="pd-bar-in">
        <div className="pd-bar-t">
          <p className="pd-bar-n">
            <bdi>{name}</bdi>
            {size ? <span className="pd-bar-v"> · <bdi>{size}</bdi></span> : null}
          </p>
          <Price price={price} was={was} className="pd-bar-p" />
        </div>
        <button type="button" className="pill pill-ink pd-bar-add" aria-disabled={disabled} onClick={onAdd}>
          <Icon name={added ? "check" : soldOut ? "clock" : "bag"} size={20} />
          <span>{added ? t("addedShort") : soldOut ? t("soldOut") : t("add")}</span>
        </button>
      </div>
    </div>,
    document.body
  )
}
