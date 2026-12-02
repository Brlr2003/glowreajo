"use client"

import type { ChangeEvent, ClipboardEvent, FocusEvent, KeyboardEvent, RefObject } from "react"
import { useTranslations } from "next-intl"
import { westDigits } from "./digits"

export const OTP_LEN = 6
export const blankCode = (): string[] => Array.from({ length: OTP_LEN }, () => "")

type Boxes = RefObject<(HTMLInputElement | null)[]>

/** Focus box i (clamped) and select its digit, so typing replaces it. */
export function focusBox(boxes: Boxes, i: number): void {
  const el = boxes.current?.[Math.max(0, Math.min(OTP_LEN - 1, i))]
  if (!el) return
  el.focus()
  el.select()
}

interface OtpBoxesProps {
  digits: string[]
  /** While the code is sent or checked the boxes are read only. */
  busy: boolean
  invalid: boolean
  labelledBy: string
  describedBy?: string
  boxes: Boxes
  onChange: (next: string[]) => void
}

/**
 * Six boxes: typing moves on, Backspace moves back, arrows move, a pasted or auto-filled code fills every box, and
 * Arabic digits count. The parent checks the code once the sixth digit is in.
 */
export function OtpBoxes({ digits, busy, invalid, labelledBy, describedBy, boxes, onChange }: OtpBoxesProps) {
  const t = useTranslations("f.co")

  const commit = (next: string[], focusAt: number | null) => {
    onChange(next)
    if (focusAt != null) focusBox(boxes, focusAt)
  }

  const fillFrom = (i: number, ds: string) => {
    const next = digits.slice()
    let k = 0
    while (k < ds.length && i + k < OTP_LEN) {
      next[i + k] = ds.charAt(k)
      k += 1
    }
    commit(next, Math.min(OTP_LEN - 1, i + k))
  }

  const onInput = (i: number) => (e: ChangeEvent<HTMLInputElement>) => {
    if (busy) return
    const el = e.currentTarget
    let ds = westDigits(el.value).replace(/\D/g, "")
    if (ds.length === 2 && digits[i]) {
      // Typed into a box that already held a digit: keep the new one.
      const pos = typeof el.selectionStart === "number" ? el.selectionStart : 2
      ds = pos <= 1 ? ds.charAt(0) : ds.charAt(1)
    }
    if (!ds) {
      const next = digits.slice()
      next[i] = ""
      commit(next, null)
      return
    }
    fillFrom(i, ds)
  }

  const onKeyDown = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0 && !busy) {
      e.preventDefault()
      const next = digits.slice()
      next[i - 1] = ""
      commit(next, i - 1)
    } else if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault()
      focusBox(boxes, i - 1)
    } else if (e.key === "ArrowRight" && i < OTP_LEN - 1) {
      e.preventDefault()
      focusBox(boxes, i + 1)
    }
  }

  const onPaste = (i: number) => (e: ClipboardEvent<HTMLInputElement>) => {
    const ds = westDigits(e.clipboardData?.getData("text")).replace(/\D/g, "")
    e.preventDefault()
    if (!ds || busy) return
    if (ds.length >= OTP_LEN) fillFrom(0, ds.slice(0, OTP_LEN))
    else fillFrom(i, ds)
  }

  const selectAll = (e: FocusEvent<HTMLInputElement>) => e.currentTarget.select()

  return (
    <div className="co-otp" dir="ltr" role="group" aria-labelledby={labelledBy} aria-describedby={describedBy}>
      {digits.map((d: string, i: number) => (
        <input
          key={"d" + i}
          ref={(el: HTMLInputElement | null) => {
            const arr = boxes.current
            if (arr) arr[i] = el
          }}
          className="co-otp-box"
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          spellCheck={false}
          value={d}
          aria-label={t("digit", { i: i + 1 })}
          aria-invalid={invalid}
          readOnly={busy}
          onChange={onInput(i)}
          onKeyDown={onKeyDown(i)}
          onPaste={onPaste(i)}
          onFocus={selectAll}
        />
      ))}
    </div>
  )
}
