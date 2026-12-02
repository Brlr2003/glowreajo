"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { Icon } from "./Icon"

interface CopyProps {
  text: string
  /** What shows (defaults to text). */
  display?: string
  label?: string
  done?: string
  kind?: "ink" | "line" | "cta" | "card"
  dir?: "ltr" | "rtl"
  className?: string
}

/** The text, selectable, with a copy button. Clipboard first; where it is blocked, the text gets selected. */
export function Copy({ text, display, label, done, kind = "ink", dir = "ltr", className }: CopyProps) {
  const t = useTranslations("f.ui")
  const [mode, setMode] = useState<"" | "copied" | "picked">("")
  const textRef = useRef<HTMLSpanElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  const flag = (m: "copied" | "picked") => {
    setMode(m)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setMode(""), 2600)
  }
  const pick = () => {
    const el = textRef.current
    const sel = window.getSelection()
    if (el && sel) {
      const range = document.createRange()
      range.selectNodeContents(el)
      sel.removeAllRanges()
      sel.addRange(range)
    }
    flag("picked")
  }
  const onClick = () => {
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => flag("copied"), pick)
    else pick()
  }
  const shown = mode === "copied" ? done || t("copied") : mode === "picked" ? t("picked") : label || t("copy")
  return (
    <span className={"copy-row" + (className ? " " + className : "")}>
      <span className="copy-text" dir={dir} ref={textRef}>{display || text}</span>
      <button type="button" className={"pill pill-s pill-" + kind} onClick={onClick}>
        <Icon name={mode === "copied" ? "check" : "copy"} size={18} />
        <span aria-live="polite">{shown}</span>
        <span className="sr"> {text}</span>
      </button>
    </span>
  )
}
