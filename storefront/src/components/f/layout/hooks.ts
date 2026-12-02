"use client"

import { useEffect, useState } from "react"

// The shell's own hooks (ported from the prototype's 20-layout.js), plus two that pages may use:
// openSearch() opens the store search from anywhere, useFabLift(px) lifts the floating buttons over a page's bar.

/**
 * The navbar takes the tone of the [data-tone] element under its middle line (the last match wins, so a nested
 * element beats its section). Re-checked on scroll, resize and any change inside #main, including a data-tone
 * attribute that changes in place (the home hero sets its tone from its tab).
 */
export function useNavTone(): string {
  const [tone, setTone] = useState("milk")
  useEffect(() => {
    let raf = 0
    const sync = () => {
      raf = 0
      const bar = document.querySelector<HTMLElement>(".nv-in")
      const probe = bar ? bar.getBoundingClientRect().top + bar.offsetHeight / 2 : 44
      let next = "milk"
      document.querySelectorAll<HTMLElement>("#main [data-tone], .ft[data-tone]").forEach((el: HTMLElement) => {
        const b = el.getBoundingClientRect()
        if (b.top <= probe && b.bottom > probe) next = el.getAttribute("data-tone") || next
      })
      setTone(next)
    }
    const req = () => {
      if (!raf) raf = requestAnimationFrame(sync)
    }
    window.addEventListener("scroll", req, { passive: true })
    window.addEventListener("resize", req)
    const main = document.getElementById("main")
    const mo = main ? new MutationObserver(req) : null
    if (mo && main) mo.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-tone"] })
    req()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", req)
      window.removeEventListener("resize", req)
      mo?.disconnect()
    }
  }, [])
  return tone
}

/** True while the footer fills the bottom of the screen, so the floating buttons can step aside. */
export function useFooterCover(): boolean {
  const [cover, setCover] = useState(false)
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const ft = document.querySelector(".ft")
      if (!ft) return
      const next = ft.getBoundingClientRect().top < window.innerHeight - 12
      setCover((was: boolean) => (was === next ? was : next))
    }
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    window.addEventListener("scroll", ask, { passive: true })
    window.addEventListener("resize", ask)
    const main = document.getElementById("main")
    const ro = typeof ResizeObserver !== "undefined" && main ? new ResizeObserver(ask) : null
    if (ro && main) ro.observe(main)
    ask()
    return () => {
      window.removeEventListener("scroll", ask)
      window.removeEventListener("resize", ask)
      ro?.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])
  return cover
}

/** While the calling page is mounted, the WhatsApp button and toasts sit px higher (over a sticky bar of its own). */
export function useFabLift(px: number) {
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty("--fab-lift", `${Math.max(0, Number(px) || 0)}px`)
    return () => {
      root.style.removeProperty("--fab-lift")
    }
  }, [px])
}

const SEARCH_EVENT = "grf:search"

/** Opens the store search overlay (the shell listens). */
export function openSearch() {
  window.dispatchEvent(new Event(SEARCH_EVENT))
}

export function useOpenSearchListener(onOpen: () => void) {
  useEffect(() => {
    window.addEventListener(SEARCH_EVENT, onOpen)
    return () => window.removeEventListener(SEARCH_EVENT, onOpen)
  }, [onOpen])
}
