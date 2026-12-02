"use client"

import { useEffect, useRef, type RefObject } from "react"

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/**
 * While open: focus moves into ref (opts.initial selector, else the first focusable), Tab stays inside, Escape
 * closes, and focus goes back where it was afterwards.
 */
export function useDialog(open: boolean, onClose: () => void, ref: RefObject<HTMLElement | null>, opts: { initial?: string } = {}) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const raf = requestAnimationFrame(() => {
      const box = ref.current
      if (!box) return
      const first = (opts.initial && box.querySelector<HTMLElement>(opts.initial)) || box.querySelector<HTMLElement>(FOCUSABLE) || box
      if (first === box && !box.hasAttribute("tabindex")) box.setAttribute("tabindex", "-1")
      first.focus({ preventScroll: true })
    })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); closeRef.current(); return }
      if (e.key !== "Tab") return
      const box = ref.current
      if (!box) return
      const els = Array.from(box.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetWidth || el.offsetHeight || el.getClientRects().length)
      if (!els.length) { e.preventDefault(); return }
      const first = els[0]
      const last = els[els.length - 1]
      const cur = document.activeElement
      if (e.shiftKey && (cur === first || !box.contains(cur))) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && (cur === last || !box.contains(cur))) { e.preventDefault(); first.focus() }
    }
    document.addEventListener("keydown", onKey, true)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener("keydown", onKey, true)
      const now = document.activeElement
      if ((!now || now === document.body || ref.current?.contains(now)) && prev?.focus && document.contains(prev)) prev.focus({ preventScroll: true })
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
}

let lockCount = 0
/** The page behind stops scrolling while any caller is active (a shared count, so overlays never undo each other). */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    lockCount += 1
    document.documentElement.classList.add("grf-lock")
    return () => {
      lockCount = Math.max(0, lockCount - 1)
      if (!lockCount) document.documentElement.classList.remove("grf-lock")
    }
  }, [active])
}
