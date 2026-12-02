"use client"

import { useEffect, useState } from "react"

/** true while the media query matches. false on the server and in the first render, so hydration matches. */
export function useMedia(query: string): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const m = window.matchMedia ? window.matchMedia(query) : null
    if (!m) return
    const sync = () => setOn(m.matches)
    sync()
    m.addEventListener("change", sync)
    return () => m.removeEventListener("change", sync)
  }, [query])
  return on
}

/** Runs fn after the next paint (focus moves once React has drawn the change). */
export function later(fn: () => void): void {
  requestAnimationFrame(() => requestAnimationFrame(fn))
}

export function focusEl(el: Element | null | undefined): void {
  if (!el || !(el instanceof HTMLElement)) return
  el.focus({ preventScroll: true })
}
