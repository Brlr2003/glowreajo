// Scrolling and focus for the checkout steps (the prototype's GR.route.scrollTo and focusFirstError).

export function reducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches
  } catch {
    return false
  }
}

/** Phones and tablets, where the order summary folds above the step (the 960px rule in 40-checkout.css). */
export function narrow(): boolean {
  try {
    return window.matchMedia("(max-width: 960px)").matches
  } catch {
    return false
  }
}

/** Scrolls to an element (or the element with that id) clear of the floating navbar, then focuses it. */
export function scrollToEl(target: string | HTMLElement | null, focus: boolean = true): boolean {
  const el = typeof target === "string" ? document.getElementById(target) : target
  if (!el) return false
  const bar = document.querySelector(".nv-in")
  const off = bar ? Math.max(0, bar.getBoundingClientRect().bottom) + 16 : 96
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - off)
  window.scrollTo({ top, behavior: reducedMotion() ? "auto" : "smooth" })
  if (focus) {
    if (!el.matches("a[href],button,input,select,textarea,[tabindex]")) el.setAttribute("tabindex", "-1")
    el.focus({ preventScroll: true })
  }
  return true
}

/** After a submit that found errors: focus the first invalid field inside root, once it has rendered. */
export function focusFirstError(root: HTMLElement | null): void {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const scope: ParentNode = root || document
      const el = scope.querySelector<HTMLElement>('[aria-invalid="true"]')
      if (!el) return
      el.focus({ preventScroll: true })
      el.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" })
    })
  )
}
