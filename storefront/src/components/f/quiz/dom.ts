import { scrollToEl } from "@/components/f/home/motion"

// Browser helpers for the quiz (call them from event handlers and effects only).

/** Copies text: the clipboard first, then the old copy command. Resolves true when it worked. */
export function copyText(text: string): Promise<boolean> {
  return new Promise((resolve: (ok: boolean) => void) => {
    const legacy = () => {
      let ok = false
      const active = document.activeElement as HTMLElement | null
      try {
        const ta = document.createElement("textarea")
        ta.value = text
        ta.setAttribute("readonly", "")
        ta.setAttribute("aria-hidden", "true")
        Object.assign(ta.style, { position: "fixed", top: "0", left: "0", opacity: "0", pointerEvents: "none" })
        document.body.appendChild(ta)
        ta.select()
        ok = !!document.execCommand?.("copy")
        document.body.removeChild(ta)
      } catch {
        ok = false
      }
      try {
        active?.focus({ preventScroll: true })
      } catch {
        // old browser
      }
      resolve(ok)
    }
    try {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(() => resolve(true), legacy)
        return
      }
    } catch {
      // clipboard blocked
    }
    legacy()
  })
}

/** Where copying is blocked: bring the share block into view and select its link so it can be copied by hand. */
export function pickShareLink(): boolean {
  const el = document.querySelector(".qz-share .copy-text")
  if (!el) return false
  scrollToEl((el.closest(".qz-share") as HTMLElement) || (el as HTMLElement), false)
  try {
    const range = document.createRange()
    range.selectNodeContents(el)
    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(range)
  } catch {
    // selection blocked
  }
  return true
}

/** After a step change: the new title gets focus; it scrolls into view only when it is out of sight. */
export function focusTitle(el: HTMLElement | null): void {
  if (!el) return
  const r = el.getBoundingClientRect()
  const bar = document.querySelector(".nv-in")
  const top = bar ? bar.getBoundingClientRect().bottom + 12 : 96
  const vh = window.innerHeight || document.documentElement.clientHeight || 0
  if (r.top < top || r.top > vh - 120) {
    scrollToEl(el)
    return
  }
  try {
    el.focus({ preventScroll: true })
  } catch {
    el.focus()
  }
}
