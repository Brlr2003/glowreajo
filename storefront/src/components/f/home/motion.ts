import { useCallback, useEffect, useRef, type FocusEvent } from "react"

// Direction F's motion helpers for the home page (browser only, import from client components): the rotation
// clock, the hold under the pointer or keyboard focus, keeping a sideways rail's active item in view, and the
// scroll to a section clear of the floating navbar.

const TICK = 200

export function reducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches
  } catch {
    return false
  }
}

interface CycleFns {
  canRun: () => boolean
  onStep: () => void
  onWake?: () => void
}

/**
 * F's clock: counts time in 200ms ticks only while the rotation may move (canRun() true, tab visible) and calls
 * onStep every ms. Back from a hidden tab the count restarts and onWake runs. With reduced motion nothing rotates.
 * Returns a function that restarts the count.
 */
export function useCycle(ms: number, canRun: () => boolean, onStep: () => void, onWake?: () => void): () => void {
  const acc = useRef(0)
  const fns = useRef<CycleFns>({ canRun, onStep, onWake })
  useEffect(() => {
    fns.current = { canRun, onStep, onWake }
  })
  useEffect(() => {
    if (reducedMotion()) return undefined
    const id = setInterval(() => {
      if (document.hidden || !fns.current.canRun()) return
      acc.current += TICK
      if (acc.current >= ms) {
        acc.current = 0
        fns.current.onStep()
      }
    }, TICK)
    const onVis = () => {
      if (document.hidden) return
      acc.current = 0
      fns.current.onWake?.()
    }
    document.addEventListener("visibilitychange", onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [ms])
  return useCallback(() => {
    acc.current = 0
  }, [])
}

export interface HoldHandlers {
  onPointerEnter: () => void
  onPointerLeave: () => void
  onFocus: () => void
  onBlur: (e: FocusEvent<HTMLElement>) => void
}

/** Pointer over or keyboard focus inside an element holds its rotation. Returns [isHeld, handlers]. */
export function useHold(onChange: ((held: boolean) => void) | null): [() => boolean, HoldHandlers] {
  const st = useRef({ p: false, f: false })
  const cb = useRef(onChange)
  useEffect(() => {
    cb.current = onChange
  })
  const emit = () => cb.current?.(st.current.p || st.current.f)
  const handlers: HoldHandlers = {
    onPointerEnter: () => { st.current.p = true; emit() },
    onPointerLeave: () => { st.current.p = false; emit() },
    onFocus: () => { st.current.f = true; emit() },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (e.relatedTarget && e.currentTarget.contains(e.relatedTarget as Node)) return
      st.current.f = false
      emit()
    },
  }
  return [() => st.current.p || st.current.f, handlers]
}

/** On phones the tab and step rails scroll sideways: bring the active item into view, moving the rail only. */
export function keepInView(rail: HTMLElement | null, sel: string): void {
  if (!rail || rail.scrollWidth <= rail.clientWidth + 2) return
  const item = rail.querySelector(sel)
  if (!item) return
  const r = rail.getBoundingClientRect()
  const b = item.getBoundingClientRect()
  let dx = 0
  if (b.left < r.left + 16) dx = b.left - r.left - 16
  else if (b.right > r.right - 16) dx = b.right - r.right + 16
  if (!dx) return
  try {
    rail.scrollBy({ left: dx, behavior: reducedMotion() ? "auto" : "smooth" })
  } catch {
    rail.scrollLeft += dx
  }
}

/** Smooth scroll (instant with reduced motion) to an element, clear of the floating navbar; focuses it. */
export function scrollToEl(target: string | HTMLElement | null, focus = true): boolean {
  const el = typeof target === "string" ? document.getElementById(target) : target
  if (!el) return false
  const bar = document.querySelector(".nv-in")
  const off = bar ? Math.max(0, bar.getBoundingClientRect().bottom) + 16 : 96
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - off)
  try {
    window.scrollTo({ top, behavior: reducedMotion() ? "auto" : "smooth" })
  } catch {
    window.scrollTo(0, top)
  }
  if (focus) {
    if (!el.matches("a[href],button,input,select,textarea,[tabindex]")) el.setAttribute("tabindex", "-1")
    try {
      el.focus({ preventScroll: true })
    } catch {
      el.focus()
    }
  }
  return true
}

