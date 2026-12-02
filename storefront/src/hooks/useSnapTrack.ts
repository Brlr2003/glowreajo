"use client"

import { useEffect, useRef, useState } from "react"

// n full-width slides in a scroll-snap row, so a finger swipes between them. Put ref and onScroll on the row;
// go(i) moves to a slide. scrollLeft runs negative in right-to-left rows, hence Math.abs.
export function useSnapTrack(n: number) {
  const [cur, setCur] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const raf = useRef(0)
  const late = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hold = useRef(0)

  useEffect(() => () => {
    cancelAnimationFrame(raf.current)
    if (late.current) clearTimeout(late.current)
  }, [])

  const sync = () => {
    raf.current = 0
    const wait = hold.current - Date.now()
    if (wait > 0) {
      if (late.current) clearTimeout(late.current)
      late.current = setTimeout(sync, wait + 30)
      return
    }
    const el = ref.current
    if (!el || !el.clientWidth) return
    setCur(Math.max(0, Math.min(n - 1, Math.round(Math.abs(el.scrollLeft) / el.clientWidth))))
  }

  const onScroll = () => {
    if (!raf.current) raf.current = requestAnimationFrame(sync)
  }

  const go = (i: number, instant?: boolean) => {
    const k = Math.max(0, Math.min(n - 1, i))
    setCur(k)
    const el = ref.current
    if (!el) return
    const rtl = window.getComputedStyle(el).direction === "rtl"
    const left = (rtl ? -1 : 1) * k * el.clientWidth
    const smooth = !instant && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    hold.current = smooth ? Date.now() + 600 : 0
    el.scrollTo({ left, behavior: smooth ? "smooth" : "auto" })
  }

  return { ref, cur, onScroll, go }
}
